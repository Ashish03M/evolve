"""LangChain tool wrappers for the deterministic workout engine."""

from langchain_core.tools import tool

from backend.engine.workout import (
    EXERCISES,
    MUSCLE_GROUPS,
    SPLIT_TEMPLATES,
    adjust_for_fatigue,
    calculate_muscle_freshness,
    calculate_weekly_volume,
    detect_pr,
    generate_workout,
    get_split_plan,
    suggest_progressive_overload,
    suggest_todays_muscles,
)


@tool
def generate_workout_plan(
    muscle_groups: list[str],
    goal: str = "build_muscle",
    equipment: list[str] | None = None,
    exercises_per_group: int = 3,
) -> dict:
    """Generate a workout plan for given muscle groups.

    Args:
        muscle_groups: List of muscle groups to train (e.g., ["chest", "shoulders", "arms"])
        goal: Training goal - "build_muscle", "lose_fat", or "maintain"
        equipment: Available equipment filter (e.g., ["barbell", "dumbbell"]). None = all equipment.
        exercises_per_group: Number of exercises per muscle group (default 3)
    """
    return generate_workout(muscle_groups, goal, equipment, exercises_per_group)


@tool
def get_training_split(
    split_type: str = "push_pull_legs",
    goal: str = "build_muscle",
    equipment: list[str] | None = None,
) -> dict:
    """Generate a full multi-day training split.

    Args:
        split_type: "push_pull_legs", "upper_lower", or "full_body"
        goal: Training goal - "build_muscle", "lose_fat", or "maintain"
        equipment: Available equipment filter. None = all.
    """
    return get_split_plan(split_type, goal, equipment)


@tool
def adjust_workout_for_fatigue(plan: dict, fatigue_level: str) -> dict:
    """Adjust a workout plan based on fatigue level.

    Args:
        plan: A workout plan dict (from generate_workout_plan)
        fatigue_level: "high", "moderate", "mild", or "low"
    """
    return adjust_for_fatigue(plan, fatigue_level)


@tool
def get_muscle_freshness(workout_history: list[dict]) -> dict:
    """Calculate freshness score (0-100) for each muscle group based on recent training.

    Args:
        workout_history: List of {muscle_group: str, completed_at: datetime}
    """
    return calculate_muscle_freshness(workout_history)


@tool
def suggest_muscles_to_train(freshness: dict, split_type: str = "push_pull_legs") -> dict:
    """Suggest which muscles to train today based on freshness scores.

    Args:
        freshness: Freshness scores per muscle group (from get_muscle_freshness)
        split_type: "push_pull_legs", "upper_lower", or "full_body"
    """
    return suggest_todays_muscles(freshness, split_type)


@tool
def check_personal_record(exercise_id: int, weight_kg: float, reps: int, history: list[dict]) -> dict:
    """Check if a set is a personal record.

    Args:
        exercise_id: The exercise ID
        weight_kg: Weight used
        reps: Reps completed
        history: List of previous sets {exercise_id, weight_kg, reps}
    """
    return detect_pr(exercise_id, weight_kg, reps, history)


@tool
def get_progressive_overload_suggestion(exercise_id: int, recent_sets: list[dict]) -> dict:
    """Suggest next weight/reps based on recent performance.

    Args:
        exercise_id: The exercise ID
        recent_sets: Recent sets for this exercise {weight_kg, reps}
    """
    return suggest_progressive_overload(exercise_id, recent_sets)


@tool
def get_weekly_training_volume(workout_sessions: list[dict]) -> dict:
    """Calculate weekly training volume per muscle group.

    Args:
        workout_sessions: List of {muscle_group, sets: [{weight_kg, reps}]}
    """
    return calculate_weekly_volume(workout_sessions)


@tool
def list_available_exercises(muscle_group: str | None = None) -> list[dict]:
    """List available exercises, optionally filtered by muscle group.

    Args:
        muscle_group: Filter by group (e.g., "Chest", "Back"). None = all exercises.
    """
    exercises = EXERCISES
    if muscle_group:
        mg = muscle_group.title()
        exercises = [e for e in exercises if e.muscle_group == mg]
    return [{"id": e.id, "name": e.name, "muscle_group": e.muscle_group, "equipment": e.equipment} for e in exercises]


# All workout tools for binding to LLM
WORKOUT_TOOLS = [
    generate_workout_plan,
    get_training_split,
    adjust_workout_for_fatigue,
    get_muscle_freshness,
    suggest_muscles_to_train,
    check_personal_record,
    get_progressive_overload_suggestion,
    get_weekly_training_volume,
    list_available_exercises,
]
