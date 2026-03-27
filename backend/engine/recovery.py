"""Deterministic recovery engine.

Multi-factor fatigue assessment, rest recommendations, training load monitoring.
No LLM or API required.
"""

from __future__ import annotations

from datetime import datetime, timedelta


# ---------------------------------------------------------------------------
# Fatigue Assessment (Multi-Factor)
# ---------------------------------------------------------------------------

def assess_fatigue(
    sleep_hours: float,
    sessions_last_7_days: int = 0,
    soreness_areas: list[str] | None = None,
    consecutive_training_days: int = 0,
) -> dict:
    """Multi-factor fatigue assessment.

    Returns fatigue_level, score (0-100), and contributing factors.
    """
    score = 0  # Higher = more fatigued (0-100)
    factors = []

    # Factor 1: Sleep (biggest weight — 40 points max)
    if sleep_hours < 4:
        score += 40
        factors.append(f"Very poor sleep ({sleep_hours}h) — severely impacting recovery")
    elif sleep_hours < 5:
        score += 30
        factors.append(f"Poor sleep ({sleep_hours}h) — significant fatigue")
    elif sleep_hours < 6:
        score += 20
        factors.append(f"Below average sleep ({sleep_hours}h) — moderate fatigue")
    elif sleep_hours < 7:
        score += 10
        factors.append(f"Adequate sleep ({sleep_hours}h) — mild fatigue")
    else:
        factors.append(f"Good sleep ({sleep_hours}h) — well rested")

    # Factor 2: Training frequency (30 points max)
    if sessions_last_7_days >= 6:
        score += 30
        factors.append(f"Very high training frequency ({sessions_last_7_days} sessions/week)")
    elif sessions_last_7_days >= 5:
        score += 20
        factors.append(f"High training frequency ({sessions_last_7_days} sessions/week)")
    elif sessions_last_7_days >= 4:
        score += 10
        factors.append(f"Moderate training frequency ({sessions_last_7_days} sessions/week)")

    # Factor 3: Consecutive days (20 points max)
    if consecutive_training_days >= 4:
        score += 20
        factors.append(f"{consecutive_training_days} consecutive training days — need rest")
    elif consecutive_training_days >= 3:
        score += 10
        factors.append(f"{consecutive_training_days} consecutive training days")

    # Factor 4: Soreness (10 points max)
    if soreness_areas:
        n = len(soreness_areas)
        if n >= 3:
            score += 10
            factors.append(f"Multiple sore areas: {', '.join(soreness_areas)}")
        elif n >= 1:
            score += 5
            factors.append(f"Sore areas: {', '.join(soreness_areas)}")

    # Classify
    if score >= 60:
        level = "high"
    elif score >= 35:
        level = "moderate"
    elif score >= 15:
        level = "mild"
    else:
        level = "low"

    return {
        "fatigue_level": level,
        "fatigue_score": min(score, 100),
        "factors": factors,
    }


# ---------------------------------------------------------------------------
# Rest vs Train Recommendation
# ---------------------------------------------------------------------------

def recommend_rest_or_train(
    fatigue: dict,
    planned_muscle_groups: list[str] | None = None,
    soreness_areas: list[str] | None = None,
) -> dict:
    """Decide: train as planned, modify, or rest.

    Returns: decision, reasoning, and alternative if applicable.
    """
    level = fatigue["fatigue_level"]
    score = fatigue["fatigue_score"]

    # Check if planned muscles overlap with sore areas
    sore_overlap = False
    if planned_muscle_groups and soreness_areas:
        planned_lower = {g.lower() for g in planned_muscle_groups}
        sore_lower = {s.lower() for s in soreness_areas}
        sore_overlap = bool(planned_lower & sore_lower)

    if level == "high":
        return {
            "decision": "rest",
            "reasoning": "Fatigue score is very high. A rest day will benefit you more than training today.",
            "alternative": "Light walk, stretching, or yoga (20-30 minutes max)",
            "fatigue_score": score,
        }
    elif level == "moderate" and sore_overlap:
        return {
            "decision": "modify",
            "reasoning": f"You're moderately fatigued and the planned muscles ({', '.join(planned_muscle_groups or [])}) overlap with sore areas.",
            "alternative": "Train different muscle groups, or do a lighter session (reduce volume by 25%)",
            "fatigue_score": score,
        }
    elif level == "moderate":
        return {
            "decision": "modify",
            "reasoning": "Moderate fatigue detected. You can train but should reduce intensity.",
            "alternative": "Proceed with 25% volume reduction. Focus on form over weight.",
            "fatigue_score": score,
        }
    elif level == "mild":
        return {
            "decision": "train",
            "reasoning": "Mild fatigue — you're fine to train. Listen to your body during the session.",
            "alternative": None,
            "fatigue_score": score,
        }
    else:
        return {
            "decision": "train",
            "reasoning": "You're well recovered. Go for a full session!",
            "alternative": None,
            "fatigue_score": score,
        }


# ---------------------------------------------------------------------------
# Training Load Monitoring
# ---------------------------------------------------------------------------

def check_training_load(
    this_week_volume: float,
    last_week_volume: float,
) -> dict:
    """Check if weekly training volume increase is safe.

    Flag if increase > 10% (injury risk threshold).
    """
    if last_week_volume <= 0:
        return {
            "status": "first_week",
            "message": "First week of tracking. Keep building gradually.",
            "change_pct": 0,
        }

    change_pct = round(((this_week_volume - last_week_volume) / last_week_volume) * 100, 1)

    if change_pct > 15:
        return {
            "status": "danger",
            "message": f"Volume increased {change_pct}% — significantly above safe threshold (10%). High injury risk. Consider reducing.",
            "change_pct": change_pct,
        }
    elif change_pct > 10:
        return {
            "status": "warning",
            "message": f"Volume increased {change_pct}% — slightly above the 10% safe threshold. Monitor for signs of overtraining.",
            "change_pct": change_pct,
        }
    elif change_pct < -15:
        return {
            "status": "deload",
            "message": f"Volume decreased {abs(change_pct)}%. If intentional (deload week), this is fine.",
            "change_pct": change_pct,
        }
    else:
        return {
            "status": "ok",
            "message": f"Volume change: {change_pct:+.1f}%. Within safe range.",
            "change_pct": change_pct,
        }


# ---------------------------------------------------------------------------
# Mobility Routines (Template-Based)
# ---------------------------------------------------------------------------

MOBILITY_ROUTINES = {
    "upper_body": [
        {"name": "Shoulder Circles", "duration_sec": 30, "reps": None},
        {"name": "Arm Cross Stretch", "duration_sec": 30, "reps": None},
        {"name": "Doorway Chest Stretch", "duration_sec": 30, "reps": None},
        {"name": "Cat-Cow Stretch", "duration_sec": 0, "reps": 10},
        {"name": "Thoracic Spine Rotation", "duration_sec": 0, "reps": 10},
    ],
    "lower_body": [
        {"name": "Hip Circles", "duration_sec": 30, "reps": None},
        {"name": "Pigeon Stretch", "duration_sec": 45, "reps": None},
        {"name": "Hamstring Stretch", "duration_sec": 30, "reps": None},
        {"name": "Quad Stretch", "duration_sec": 30, "reps": None},
        {"name": "Calf Stretch", "duration_sec": 30, "reps": None},
        {"name": "Ankle Circles", "duration_sec": 20, "reps": None},
    ],
    "full_body": [
        {"name": "Neck Rolls", "duration_sec": 20, "reps": None},
        {"name": "Shoulder Circles", "duration_sec": 30, "reps": None},
        {"name": "Cat-Cow Stretch", "duration_sec": 0, "reps": 10},
        {"name": "World's Greatest Stretch", "duration_sec": 0, "reps": 5},
        {"name": "Hip Circles", "duration_sec": 30, "reps": None},
        {"name": "Hamstring Stretch", "duration_sec": 30, "reps": None},
        {"name": "Deep Squat Hold", "duration_sec": 30, "reps": None},
        {"name": "Child's Pose", "duration_sec": 30, "reps": None},
    ],
}


def get_mobility_routine(target: str = "full_body") -> dict:
    """Get a mobility/stretching routine by target area."""
    target_key = target.lower().replace(" ", "_")
    if target_key not in MOBILITY_ROUTINES:
        target_key = "full_body"

    routine = MOBILITY_ROUTINES[target_key]
    total_sec = sum(
        m["duration_sec"] if m["duration_sec"] else (m["reps"] or 0) * 3
        for m in routine
    )

    return {
        "target": target_key,
        "exercises": routine,
        "estimated_duration_min": max(1, round(total_sec / 60)),
    }
