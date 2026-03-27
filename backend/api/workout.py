"""REST API endpoints for the deterministic workout engine.

These endpoints bypass the LLM and return engine results directly.
Used by the frontend dashboard, workout logger, and tracker components.
"""

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from backend.auth.router import get_current_user
from backend.db.models import User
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

router = APIRouter(prefix="/workout", tags=["workout"])


# --- Request Models ---

class GenerateWorkoutRequest(BaseModel):
    muscle_groups: list[str]
    goal: str = "build_muscle"
    equipment: list[str] | None = None
    exercises_per_group: int = 3


class SplitPlanRequest(BaseModel):
    split_type: str = "push_pull_legs"
    goal: str = "build_muscle"
    equipment: list[str] | None = None


class FatigueAdjustRequest(BaseModel):
    plan: dict
    fatigue_level: str


class FreshnessRequest(BaseModel):
    workout_history: list[dict]


class SuggestMusclesRequest(BaseModel):
    freshness: dict[str, float]
    split_type: str = "push_pull_legs"


class PRCheckRequest(BaseModel):
    exercise_id: int
    weight_kg: float
    reps: int
    history: list[dict]


class OverloadRequest(BaseModel):
    exercise_id: int
    recent_sets: list[dict]


class WeeklyVolumeRequest(BaseModel):
    workout_sessions: list[dict]


# --- Endpoints ---

@router.get("/exercises")
async def list_exercises(
    muscle_group: str | None = None,
    equipment: str | None = None,
    _user: User = Depends(get_current_user),
):
    """List available exercises with optional filters."""
    results = EXERCISES
    if muscle_group:
        mg = muscle_group.title()
        results = [e for e in results if e.muscle_group == mg]
    if equipment:
        eq = equipment.title()
        results = [e for e in results if e.equipment == eq]
    return [
        {"id": e.id, "name": e.name, "muscle_group": e.muscle_group, "equipment": e.equipment}
        for e in results
    ]


@router.get("/muscle-groups")
async def list_muscle_groups(_user: User = Depends(get_current_user)):
    """List all muscle groups."""
    return {"muscle_groups": MUSCLE_GROUPS}


@router.get("/split-templates")
async def list_split_templates(_user: User = Depends(get_current_user)):
    """List available split templates."""
    return {"templates": {k: list(v.keys()) for k, v in SPLIT_TEMPLATES.items()}}


@router.post("/generate")
async def api_generate_workout(
    body: GenerateWorkoutRequest,
    _user: User = Depends(get_current_user),
):
    """Generate a workout plan."""
    return generate_workout(body.muscle_groups, body.goal, body.equipment, body.exercises_per_group)


@router.post("/split-plan")
async def api_split_plan(
    body: SplitPlanRequest,
    _user: User = Depends(get_current_user),
):
    """Generate a full training split."""
    return get_split_plan(body.split_type, body.goal, body.equipment)


@router.post("/adjust-fatigue")
async def api_adjust_fatigue(
    body: FatigueAdjustRequest,
    _user: User = Depends(get_current_user),
):
    """Adjust a workout plan for fatigue."""
    return adjust_for_fatigue(body.plan, body.fatigue_level)


@router.post("/muscle-freshness")
async def api_muscle_freshness(
    body: FreshnessRequest,
    _user: User = Depends(get_current_user),
):
    """Calculate muscle freshness scores."""
    return calculate_muscle_freshness(body.workout_history)


@router.post("/suggest-muscles")
async def api_suggest_muscles(
    body: SuggestMusclesRequest,
    _user: User = Depends(get_current_user),
):
    """Suggest which muscles to train today."""
    return suggest_todays_muscles(body.freshness, body.split_type)


@router.post("/check-pr")
async def api_check_pr(
    body: PRCheckRequest,
    _user: User = Depends(get_current_user),
):
    """Check if a set is a personal record."""
    return detect_pr(body.exercise_id, body.weight_kg, body.reps, body.history)


@router.post("/progressive-overload")
async def api_progressive_overload(
    body: OverloadRequest,
    _user: User = Depends(get_current_user),
):
    """Get progressive overload suggestion."""
    return suggest_progressive_overload(body.exercise_id, body.recent_sets)


@router.post("/weekly-volume")
async def api_weekly_volume(
    body: WeeklyVolumeRequest,
    _user: User = Depends(get_current_user),
):
    """Calculate weekly training volume."""
    return calculate_weekly_volume(body.workout_sessions)
