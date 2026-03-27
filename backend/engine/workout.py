"""Deterministic workout engine.

All workout generation, progressive overload, and fatigue adjustment
runs locally. No LLM or API required.

- Rule-based workout plan generation (by muscle group, goal, equipment)
- Progressive overload tracking (volume-based)
- Fatigue-adjusted plans
- Muscle freshness scoring
- PR detection
"""

from __future__ import annotations

import copy
import math
from dataclasses import dataclass
from datetime import datetime, timedelta


# ---------------------------------------------------------------------------
# Exercise Database (57 exercises from fitbasics)
# ---------------------------------------------------------------------------

@dataclass
class ExerciseInfo:
    id: int
    name: str
    muscle_group: str  # Chest, Back, Shoulders, Legs, Arms, Core
    equipment: str     # Barbell, Dumbbell, Bodyweight, Cable, Machine


EXERCISES: list[ExerciseInfo] = [
    # Chest
    ExerciseInfo(1,  "Bench Press",             "Chest",     "Barbell"),
    ExerciseInfo(2,  "Incline Bench Press",     "Chest",     "Barbell"),
    ExerciseInfo(3,  "Dumbbell Fly",            "Chest",     "Dumbbell"),
    ExerciseInfo(4,  "Push Ups",                "Chest",     "Bodyweight"),
    ExerciseInfo(5,  "Cable Crossover",         "Chest",     "Cable"),
    ExerciseInfo(6,  "Dumbbell Bench Press",    "Chest",     "Dumbbell"),
    # Back
    ExerciseInfo(10, "Deadlift",                "Back",      "Barbell"),
    ExerciseInfo(11, "Barbell Row",             "Back",      "Barbell"),
    ExerciseInfo(12, "Pull Ups",                "Back",      "Bodyweight"),
    ExerciseInfo(13, "Lat Pulldown",            "Back",      "Cable"),
    ExerciseInfo(14, "Seated Cable Row",        "Back",      "Cable"),
    ExerciseInfo(15, "Dumbbell Row",            "Back",      "Dumbbell"),
    ExerciseInfo(16, "T-Bar Row",               "Back",      "Barbell"),
    # Shoulders
    ExerciseInfo(20, "Overhead Press",          "Shoulders", "Barbell"),
    ExerciseInfo(21, "Lateral Raise",           "Shoulders", "Dumbbell"),
    ExerciseInfo(22, "Front Raise",             "Shoulders", "Dumbbell"),
    ExerciseInfo(23, "Face Pull",               "Shoulders", "Cable"),
    ExerciseInfo(24, "Arnold Press",            "Shoulders", "Dumbbell"),
    ExerciseInfo(25, "Shrugs",                  "Shoulders", "Dumbbell"),
    # Legs
    ExerciseInfo(30, "Squat",                   "Legs",      "Barbell"),
    ExerciseInfo(31, "Leg Press",               "Legs",      "Machine"),
    ExerciseInfo(32, "Romanian Deadlift",       "Legs",      "Barbell"),
    ExerciseInfo(33, "Leg Curl",                "Legs",      "Machine"),
    ExerciseInfo(34, "Leg Extension",           "Legs",      "Machine"),
    ExerciseInfo(35, "Lunges",                  "Legs",      "Dumbbell"),
    ExerciseInfo(36, "Calf Raise",              "Legs",      "Machine"),
    ExerciseInfo(37, "Hip Thrust",              "Legs",      "Barbell"),
    ExerciseInfo(38, "Bulgarian Split Squat",   "Legs",      "Dumbbell"),
    # Arms
    ExerciseInfo(40, "Bicep Curl",              "Arms",      "Dumbbell"),
    ExerciseInfo(41, "Hammer Curl",             "Arms",      "Dumbbell"),
    ExerciseInfo(42, "Barbell Curl",            "Arms",      "Barbell"),
    ExerciseInfo(43, "Tricep Pushdown",         "Arms",      "Cable"),
    ExerciseInfo(44, "Skull Crusher",           "Arms",      "Barbell"),
    ExerciseInfo(45, "Overhead Tricep Extension","Arms",      "Dumbbell"),
    ExerciseInfo(46, "Preacher Curl",           "Arms",      "Barbell"),
    ExerciseInfo(47, "Dips",                    "Arms",      "Bodyweight"),
    # Core
    ExerciseInfo(50, "Plank",                   "Core",      "Bodyweight"),
    ExerciseInfo(51, "Crunches",                "Core",      "Bodyweight"),
    ExerciseInfo(52, "Hanging Leg Raise",       "Core",      "Bodyweight"),
    ExerciseInfo(53, "Cable Crunch",            "Core",      "Cable"),
    ExerciseInfo(54, "Russian Twist",           "Core",      "Bodyweight"),
    ExerciseInfo(55, "Ab Wheel Rollout",        "Core",      "Bodyweight"),
]

MUSCLE_GROUPS = sorted(set(e.muscle_group for e in EXERCISES))

# Exercise lookup
_EXERCISES_BY_GROUP: dict[str, list[ExerciseInfo]] = {}
for _e in EXERCISES:
    _EXERCISES_BY_GROUP.setdefault(_e.muscle_group, []).append(_e)

_EXERCISES_BY_ID = {e.id: e for e in EXERCISES}


# ---------------------------------------------------------------------------
# Workout Plan Templates (rep schemes by goal)
# ---------------------------------------------------------------------------

# goal → (sets, reps, rest_seconds)
_GOAL_SCHEMES = {
    "build_muscle": {"sets": 4, "reps": "8-12",  "rest_sec": 90},
    "lose_fat":     {"sets": 3, "reps": "12-15", "rest_sec": 60},
    "maintain":     {"sets": 3, "reps": "10-12", "rest_sec": 75},
}

# Split templates: which muscle groups per day
SPLIT_TEMPLATES = {
    "push_pull_legs": {
        "Push": ["Chest", "Shoulders", "Arms"],  # triceps part of arms
        "Pull": ["Back", "Arms"],  # biceps part of arms
        "Legs": ["Legs", "Core"],
    },
    "upper_lower": {
        "Upper": ["Chest", "Back", "Shoulders", "Arms"],
        "Lower": ["Legs", "Core"],
    },
    "full_body": {
        "Full Body": ["Chest", "Back", "Shoulders", "Legs", "Arms", "Core"],
    },
}


# ---------------------------------------------------------------------------
# Workout Generation (Deterministic)
# ---------------------------------------------------------------------------

def generate_workout(
    muscle_groups: list[str],
    goal: str = "build_muscle",
    equipment: list[str] | None = None,
    exercises_per_group: int = 3,
) -> dict:
    """Generate a workout plan for given muscle groups.

    Returns a structured plan with exercises, sets, reps, and rest.
    All logic is deterministic — no LLM needed.
    """
    scheme = _GOAL_SCHEMES.get(goal, _GOAL_SCHEMES["build_muscle"])
    plan_exercises = []

    for group in muscle_groups:
        group_title = group.title()
        available = _EXERCISES_BY_GROUP.get(group_title, [])

        # Filter by equipment if specified
        if equipment:
            equip_set = {e.lower() for e in equipment}
            filtered = [e for e in available if e.equipment.lower() in equip_set]
            # Fallback to all if filter too restrictive
            if len(filtered) < 2:
                filtered = available
        else:
            filtered = available

        # Select exercises (pick top N, prioritize compound movements)
        selected = filtered[:exercises_per_group]

        for ex in selected:
            plan_exercises.append({
                "exercise_id": ex.id,
                "exercise_name": ex.name,
                "muscle_group": ex.muscle_group,
                "equipment": ex.equipment,
                "sets": scheme["sets"],
                "reps": scheme["reps"],
                "rest_sec": scheme["rest_sec"],
            })

    name_parts = [g.title() for g in muscle_groups]
    return {
        "name": " + ".join(name_parts) + " Day",
        "goal": goal,
        "exercises": plan_exercises,
        "total_exercises": len(plan_exercises),
        "estimated_duration_min": len(plan_exercises) * 5 + 5,  # ~5 min per exercise + warmup
    }


def get_split_plan(
    split_type: str = "push_pull_legs",
    goal: str = "build_muscle",
    equipment: list[str] | None = None,
) -> dict:
    """Generate a full training split (multi-day plan)."""
    template = SPLIT_TEMPLATES.get(split_type, SPLIT_TEMPLATES["push_pull_legs"])
    days = {}
    for day_name, groups in template.items():
        days[day_name] = generate_workout(
            muscle_groups=[g.lower() for g in groups],
            goal=goal,
            equipment=equipment,
            exercises_per_group=2 if len(groups) > 3 else 3,
        )
    return {"split_type": split_type, "days": days}


# ---------------------------------------------------------------------------
# Fatigue-Based Adjustment
# ---------------------------------------------------------------------------

def adjust_for_fatigue(plan: dict, fatigue_level: str) -> dict:
    """Adjust a workout plan based on fatigue level.

    fatigue_level: "high", "moderate", "mild", "low"
    """
    adjusted = copy.deepcopy(plan)

    reductions = {
        "high": 0.5,      # 50% sets, recommend rest
        "moderate": 0.75,  # 25% reduction
        "mild": 0.9,       # slight reduction
        "low": 1.0,        # full workout
    }
    factor = reductions.get(fatigue_level, 1.0)

    for ex in adjusted["exercises"]:
        ex["sets"] = max(1, round(ex["sets"] * factor))

    if fatigue_level == "high":
        adjusted["note"] = "High fatigue detected. Consider a rest day or this significantly reduced session."
    elif fatigue_level == "moderate":
        adjusted["note"] = "Moderate fatigue. Volume reduced by 25%. Focus on form over intensity."
    elif fatigue_level == "mild":
        adjusted["note"] = "Mild fatigue. Slightly reduced volume. You should be fine to train."
    else:
        adjusted["note"] = "Well rested. Full workout — push hard!"

    return adjusted


# ---------------------------------------------------------------------------
# Muscle Freshness (Fitbod-style)
# ---------------------------------------------------------------------------

def calculate_muscle_freshness(
    workout_history: list[dict],
    now: datetime | None = None,
) -> dict[str, float]:
    """Calculate freshness score (0-100) for each muscle group.

    Based on time since last trained. Full recovery assumed at 72 hours.

    workout_history: list of {muscle_group: str, completed_at: datetime}
    Returns: {"Chest": 85.0, "Back": 100.0, ...}
    """
    if now is None:
        now = datetime.utcnow()

    freshness = {}
    recovery_hours = 72  # Full recovery time

    # Find last workout per muscle group
    last_trained: dict[str, datetime] = {}
    for session in workout_history:
        group = session.get("muscle_group", "")
        completed = session.get("completed_at")
        if completed and (group not in last_trained or completed > last_trained[group]):
            last_trained[group] = completed

    for group in MUSCLE_GROUPS:
        if group not in last_trained:
            freshness[group] = 100.0
        else:
            hours_since = (now - last_trained[group]).total_seconds() / 3600
            freshness[group] = min(100.0, round((hours_since / recovery_hours) * 100, 1))

    return freshness


def suggest_todays_muscles(freshness: dict[str, float], split_type: str = "push_pull_legs") -> dict:
    """Suggest which muscles to train today based on freshness scores.

    Picks the split day whose muscle groups have the highest average freshness.
    """
    template = SPLIT_TEMPLATES.get(split_type, SPLIT_TEMPLATES["push_pull_legs"])

    best_day = None
    best_score = -1

    for day_name, groups in template.items():
        avg_freshness = sum(freshness.get(g, 100) for g in groups) / len(groups)
        if avg_freshness > best_score:
            best_score = avg_freshness
            best_day = day_name

    return {
        "recommended_day": best_day,
        "muscle_groups": template.get(best_day, []),
        "freshness_score": round(best_score, 1),
    }


# ---------------------------------------------------------------------------
# Progressive Overload
# ---------------------------------------------------------------------------

def detect_pr(
    exercise_id: int,
    weight_kg: float,
    reps: int,
    history: list[dict],
) -> dict:
    """Detect if a set is a personal record.

    Uses volume (weight x reps) for comparison.
    history: list of {exercise_id, weight_kg, reps}
    """
    current_volume = weight_kg * reps

    prev_best = 0
    for entry in history:
        if entry.get("exercise_id") == exercise_id:
            vol = entry.get("weight_kg", 0) * entry.get("reps", 0)
            if vol > prev_best:
                prev_best = vol

    is_pr = current_volume > prev_best and prev_best > 0
    return {
        "is_pr": is_pr,
        "current_volume": current_volume,
        "previous_best_volume": prev_best,
        "improvement_pct": round(((current_volume - prev_best) / prev_best) * 100, 1) if prev_best > 0 else 0,
    }


def suggest_progressive_overload(
    exercise_id: int,
    recent_sets: list[dict],
) -> dict:
    """Suggest next weight/reps based on recent performance.

    Rule: If user completed all prescribed reps for 2+ sessions,
    increase weight by 2.5kg (upper) or 5kg (lower body).
    """
    exercise = _EXERCISES_BY_ID.get(exercise_id)
    if not exercise:
        return {"suggestion": "unknown exercise"}

    if not recent_sets:
        return {"suggestion": "no history yet — start with a comfortable weight"}

    # Get last weight used
    last_weight = recent_sets[-1].get("weight_kg", 0)
    last_reps = recent_sets[-1].get("reps", 0)

    # Check if user completed target reps in last 2 sessions
    completed_target = sum(1 for s in recent_sets[-3:] if s.get("reps", 0) >= 8)

    # Lower body gets bigger jumps
    is_lower = exercise.muscle_group in ("Legs",)
    increment = 5.0 if is_lower else 2.5

    if completed_target >= 2 and last_weight > 0:
        return {
            "suggestion": "increase_weight",
            "current_weight": last_weight,
            "recommended_weight": last_weight + increment,
            "reason": f"You've hit your rep targets consistently. Time to go up by {increment}kg.",
        }
    elif last_reps < 6 and last_weight > 0:
        return {
            "suggestion": "decrease_weight",
            "current_weight": last_weight,
            "recommended_weight": max(0, last_weight - increment),
            "reason": "Struggling with reps. Drop weight slightly and build back up.",
        }
    else:
        return {
            "suggestion": "maintain",
            "current_weight": last_weight,
            "recommended_weight": last_weight,
            "reason": "Keep at current weight and focus on completing all reps with good form.",
        }


def calculate_weekly_volume(workout_sessions: list[dict]) -> dict:
    """Calculate weekly training volume per muscle group.

    workout_sessions: list of {muscle_group, sets: [{weight_kg, reps}]}
    Returns volume (sets x reps x weight) per muscle group.
    """
    volume: dict[str, float] = {}
    total_sets = 0

    for session in workout_sessions:
        group = session.get("muscle_group", "Unknown")
        for s in session.get("sets", []):
            vol = s.get("weight_kg", 0) * s.get("reps", 0)
            volume[group] = volume.get(group, 0) + vol
            total_sets += 1

    return {"volume_by_group": volume, "total_sets": total_sets}
