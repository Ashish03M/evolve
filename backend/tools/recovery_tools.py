"""LangChain tool wrappers for the deterministic recovery engine."""

from langchain_core.tools import tool

from backend.engine.recovery import (
    assess_fatigue,
    check_training_load,
    get_mobility_routine,
    recommend_rest_or_train,
)


@tool
def assess_user_fatigue(
    sleep_hours: float,
    sessions_last_7_days: int = 0,
    soreness_areas: list[str] | None = None,
    consecutive_training_days: int = 0,
) -> dict:
    """Multi-factor fatigue assessment.

    Args:
        sleep_hours: Hours of sleep last night
        sessions_last_7_days: Number of training sessions in the past 7 days
        soreness_areas: List of sore body areas (e.g., ["legs", "shoulders"])
        consecutive_training_days: Number of days trained in a row without rest
    """
    return assess_fatigue(sleep_hours, sessions_last_7_days, soreness_areas, consecutive_training_days)


@tool
def recommend_train_or_rest(
    fatigue: dict,
    planned_muscle_groups: list[str] | None = None,
    soreness_areas: list[str] | None = None,
) -> dict:
    """Decide whether to train as planned, modify, or rest based on fatigue.

    Args:
        fatigue: Fatigue assessment dict (from assess_user_fatigue)
        planned_muscle_groups: Muscle groups planned for today
        soreness_areas: Currently sore areas
    """
    return recommend_rest_or_train(fatigue, planned_muscle_groups, soreness_areas)


@tool
def check_weekly_training_load(
    this_week_volume: float,
    last_week_volume: float,
) -> dict:
    """Check if weekly training volume increase is safe (flags >10% increase).

    Args:
        this_week_volume: Total training volume this week
        last_week_volume: Total training volume last week
    """
    return check_training_load(this_week_volume, last_week_volume)


@tool
def get_stretch_routine(target: str = "full_body") -> dict:
    """Get a mobility/stretching routine.

    Args:
        target: Target area - "upper_body", "lower_body", or "full_body"
    """
    return get_mobility_routine(target)


# All recovery tools for binding to LLM
RECOVERY_TOOLS = [
    assess_user_fatigue,
    recommend_train_or_rest,
    check_weekly_training_load,
    get_stretch_routine,
]
