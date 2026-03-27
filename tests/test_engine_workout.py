"""Tests for the deterministic workout engine."""

from datetime import datetime, timedelta

from backend.engine.workout import (
    EXERCISES,
    MUSCLE_GROUPS,
    adjust_for_fatigue,
    calculate_muscle_freshness,
    calculate_weekly_volume,
    detect_pr,
    generate_workout,
    get_split_plan,
    suggest_progressive_overload,
    suggest_todays_muscles,
)


# ---------------------------------------------------------------------------
# Exercise Database
# ---------------------------------------------------------------------------

def test_exercises_not_empty():
    assert len(EXERCISES) >= 30


def test_muscle_groups():
    assert "Chest" in MUSCLE_GROUPS
    assert "Back" in MUSCLE_GROUPS
    assert "Legs" in MUSCLE_GROUPS
    assert len(MUSCLE_GROUPS) == 6


# ---------------------------------------------------------------------------
# Workout Generation
# ---------------------------------------------------------------------------

def test_generate_chest_workout():
    plan = generate_workout(["chest"], goal="build_muscle")
    assert plan["name"] == "Chest Day"
    assert plan["goal"] == "build_muscle"
    assert len(plan["exercises"]) == 3  # default exercises_per_group
    for ex in plan["exercises"]:
        assert ex["muscle_group"] == "Chest"
        assert ex["sets"] == 4  # build_muscle scheme
        assert ex["reps"] == "8-12"


def test_generate_multi_group():
    plan = generate_workout(["chest", "shoulders"], goal="lose_fat")
    assert "Chest" in plan["name"] and "Shoulders" in plan["name"]
    assert plan["goal"] == "lose_fat"
    for ex in plan["exercises"]:
        assert ex["sets"] == 3  # lose_fat scheme
        assert ex["reps"] == "12-15"


def test_generate_with_equipment_filter():
    plan = generate_workout(["chest"], equipment=["dumbbell"])
    # Should have dumbbell exercises (or fallback if too few)
    assert len(plan["exercises"]) > 0


def test_generate_unknown_group_returns_empty():
    plan = generate_workout(["nonexistent"])
    assert plan["exercises"] == []


def test_estimated_duration():
    plan = generate_workout(["chest", "back"], exercises_per_group=3)
    expected = len(plan["exercises"]) * 5 + 5
    assert plan["estimated_duration_min"] == expected


# ---------------------------------------------------------------------------
# Split Plans
# ---------------------------------------------------------------------------

def test_ppl_split():
    split = get_split_plan("push_pull_legs", "build_muscle")
    assert split["split_type"] == "push_pull_legs"
    assert "Push" in split["days"]
    assert "Pull" in split["days"]
    assert "Legs" in split["days"]


def test_upper_lower_split():
    split = get_split_plan("upper_lower")
    assert "Upper" in split["days"]
    assert "Lower" in split["days"]


def test_invalid_split_defaults_to_ppl():
    split = get_split_plan("nonexistent")
    assert "Push" in split["days"]


# ---------------------------------------------------------------------------
# Fatigue Adjustment
# ---------------------------------------------------------------------------

def test_adjust_high_fatigue():
    plan = generate_workout(["chest"])
    adjusted = adjust_for_fatigue(plan, "high")
    for orig, adj in zip(plan["exercises"], adjusted["exercises"]):
        assert adj["sets"] <= orig["sets"]
    assert "High fatigue" in adjusted["note"]


def test_adjust_low_fatigue_no_change():
    plan = generate_workout(["chest"])
    adjusted = adjust_for_fatigue(plan, "low")
    for orig, adj in zip(plan["exercises"], adjusted["exercises"]):
        assert adj["sets"] == orig["sets"]


def test_adjust_moderate_fatigue():
    plan = generate_workout(["chest"])
    adjusted = adjust_for_fatigue(plan, "moderate")
    assert "Moderate fatigue" in adjusted["note"]


# ---------------------------------------------------------------------------
# Muscle Freshness
# ---------------------------------------------------------------------------

def test_freshness_no_history():
    freshness = calculate_muscle_freshness([])
    for group in MUSCLE_GROUPS:
        assert freshness[group] == 100.0


def test_freshness_recently_trained():
    now = datetime.utcnow()
    history = [{"muscle_group": "Chest", "completed_at": now - timedelta(hours=12)}]
    freshness = calculate_muscle_freshness(history, now=now)
    assert freshness["Chest"] < 50  # 12h out of 72h = ~17%
    assert freshness["Back"] == 100.0  # not trained


def test_freshness_fully_recovered():
    now = datetime.utcnow()
    history = [{"muscle_group": "Chest", "completed_at": now - timedelta(hours=80)}]
    freshness = calculate_muscle_freshness(history, now=now)
    assert freshness["Chest"] == 100.0


# ---------------------------------------------------------------------------
# Suggest Today's Muscles
# ---------------------------------------------------------------------------

def test_suggest_picks_freshest():
    freshness = {"Chest": 30, "Shoulders": 30, "Arms": 30, "Back": 90, "Legs": 95, "Core": 95}
    suggestion = suggest_todays_muscles(freshness, "push_pull_legs")
    # Legs + Core are freshest, so should suggest Legs day
    assert suggestion["recommended_day"] == "Legs"


# ---------------------------------------------------------------------------
# PR Detection
# ---------------------------------------------------------------------------

def test_detect_pr_yes():
    history = [
        {"exercise_id": 1, "weight_kg": 60, "reps": 8},
        {"exercise_id": 1, "weight_kg": 65, "reps": 8},
    ]
    result = detect_pr(1, 70, 8, history)
    assert result["is_pr"] is True
    assert result["improvement_pct"] > 0


def test_detect_pr_no():
    history = [{"exercise_id": 1, "weight_kg": 80, "reps": 10}]
    result = detect_pr(1, 60, 8, history)
    assert result["is_pr"] is False


def test_detect_pr_no_history():
    result = detect_pr(1, 60, 8, [])
    assert result["is_pr"] is False


# ---------------------------------------------------------------------------
# Progressive Overload
# ---------------------------------------------------------------------------

def test_overload_increase():
    recent_sets = [
        {"weight_kg": 60, "reps": 10},
        {"weight_kg": 60, "reps": 10},
        {"weight_kg": 60, "reps": 10},
    ]
    result = suggest_progressive_overload(1, recent_sets)  # Bench Press (upper)
    assert result["suggestion"] == "increase_weight"
    assert result["recommended_weight"] == 62.5  # +2.5kg for upper


def test_overload_decrease():
    recent_sets = [{"weight_kg": 80, "reps": 4}]
    result = suggest_progressive_overload(1, recent_sets)
    assert result["suggestion"] == "decrease_weight"


def test_overload_maintain():
    recent_sets = [{"weight_kg": 60, "reps": 7}]
    result = suggest_progressive_overload(1, recent_sets)
    assert result["suggestion"] == "maintain"


def test_overload_legs_bigger_increment():
    recent_sets = [
        {"weight_kg": 100, "reps": 10},
        {"weight_kg": 100, "reps": 10},
        {"weight_kg": 100, "reps": 10},
    ]
    result = suggest_progressive_overload(30, recent_sets)  # Squat (legs)
    assert result["suggestion"] == "increase_weight"
    assert result["recommended_weight"] == 105  # +5kg for legs


def test_overload_unknown_exercise():
    result = suggest_progressive_overload(999, [])
    assert result["suggestion"] == "unknown exercise"


# ---------------------------------------------------------------------------
# Weekly Volume
# ---------------------------------------------------------------------------

def test_weekly_volume():
    sessions = [
        {"muscle_group": "Chest", "sets": [{"weight_kg": 60, "reps": 10}, {"weight_kg": 60, "reps": 10}]},
        {"muscle_group": "Back", "sets": [{"weight_kg": 80, "reps": 8}]},
    ]
    vol = calculate_weekly_volume(sessions)
    assert vol["volume_by_group"]["Chest"] == 1200  # 60*10 + 60*10
    assert vol["volume_by_group"]["Back"] == 640
    assert vol["total_sets"] == 3
