"""Tests for the deterministic recovery engine."""

from backend.engine.recovery import (
    assess_fatigue,
    check_training_load,
    get_mobility_routine,
    recommend_rest_or_train,
)


# ---------------------------------------------------------------------------
# Fatigue Assessment
# ---------------------------------------------------------------------------

def test_fatigue_high():
    result = assess_fatigue(sleep_hours=3, sessions_last_7_days=6, consecutive_training_days=5)
    assert result["fatigue_level"] == "high"
    assert result["fatigue_score"] >= 60


def test_fatigue_low():
    result = assess_fatigue(sleep_hours=8, sessions_last_7_days=2, consecutive_training_days=0)
    assert result["fatigue_level"] == "low"
    assert result["fatigue_score"] < 15


def test_fatigue_moderate():
    result = assess_fatigue(sleep_hours=5, sessions_last_7_days=4, consecutive_training_days=2)
    assert result["fatigue_level"] in ("moderate", "mild")


def test_fatigue_with_soreness():
    result = assess_fatigue(sleep_hours=6, soreness_areas=["legs", "back", "shoulders"])
    assert result["fatigue_score"] >= 10  # soreness adds points
    assert any("sore" in f.lower() for f in result["factors"])


def test_fatigue_score_capped():
    result = assess_fatigue(sleep_hours=2, sessions_last_7_days=7, consecutive_training_days=7,
                            soreness_areas=["a", "b", "c", "d"])
    assert result["fatigue_score"] <= 100


# ---------------------------------------------------------------------------
# Rest or Train
# ---------------------------------------------------------------------------

def test_rest_when_high_fatigue():
    fatigue = {"fatigue_level": "high", "fatigue_score": 70}
    result = recommend_rest_or_train(fatigue)
    assert result["decision"] == "rest"


def test_train_when_low_fatigue():
    fatigue = {"fatigue_level": "low", "fatigue_score": 5}
    result = recommend_rest_or_train(fatigue)
    assert result["decision"] == "train"


def test_modify_when_moderate_with_overlap():
    fatigue = {"fatigue_level": "moderate", "fatigue_score": 40}
    result = recommend_rest_or_train(
        fatigue,
        planned_muscle_groups=["legs"],
        soreness_areas=["Legs"],
    )
    assert result["decision"] == "modify"
    assert "overlap" in result["reasoning"].lower()


def test_modify_when_moderate_no_overlap():
    fatigue = {"fatigue_level": "moderate", "fatigue_score": 40}
    result = recommend_rest_or_train(
        fatigue,
        planned_muscle_groups=["chest"],
        soreness_areas=["legs"],
    )
    assert result["decision"] == "modify"


def test_train_when_mild():
    fatigue = {"fatigue_level": "mild", "fatigue_score": 20}
    result = recommend_rest_or_train(fatigue)
    assert result["decision"] == "train"


# ---------------------------------------------------------------------------
# Training Load
# ---------------------------------------------------------------------------

def test_load_ok():
    result = check_training_load(10500, 10000)
    assert result["status"] == "ok"
    assert result["change_pct"] == 5.0


def test_load_warning():
    result = check_training_load(11200, 10000)
    assert result["status"] == "warning"


def test_load_danger():
    result = check_training_load(12000, 10000)
    assert result["status"] == "danger"


def test_load_deload():
    result = check_training_load(8000, 10000)
    assert result["status"] == "deload"


def test_load_first_week():
    result = check_training_load(5000, 0)
    assert result["status"] == "first_week"


# ---------------------------------------------------------------------------
# Mobility Routines
# ---------------------------------------------------------------------------

def test_full_body_routine():
    routine = get_mobility_routine("full_body")
    assert routine["target"] == "full_body"
    assert len(routine["exercises"]) > 0
    assert routine["estimated_duration_min"] >= 1


def test_upper_body_routine():
    routine = get_mobility_routine("upper_body")
    assert routine["target"] == "upper_body"


def test_lower_body_routine():
    routine = get_mobility_routine("lower body")  # space instead of underscore
    assert routine["target"] == "lower_body"


def test_invalid_target_defaults_full_body():
    routine = get_mobility_routine("arms")
    assert routine["target"] == "full_body"
