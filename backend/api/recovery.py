"""REST API endpoints for the deterministic recovery engine.

These endpoints bypass the LLM and return engine results directly.
Used by the frontend recovery dashboard and fatigue tracker.
"""

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from backend.auth.router import get_current_user
from backend.db.models import User
from backend.engine.recovery import (
    assess_fatigue,
    check_training_load,
    get_mobility_routine,
    recommend_rest_or_train,
)

router = APIRouter(prefix="/recovery", tags=["recovery"])


# --- Request Models ---

class FatigueRequest(BaseModel):
    sleep_hours: float
    sessions_last_7_days: int = 0
    soreness_areas: list[str] | None = None
    consecutive_training_days: int = 0


class RestOrTrainRequest(BaseModel):
    fatigue: dict
    planned_muscle_groups: list[str] | None = None
    soreness_areas: list[str] | None = None


class TrainingLoadRequest(BaseModel):
    this_week_volume: float
    last_week_volume: float


# --- Endpoints ---

@router.post("/assess-fatigue")
async def api_assess_fatigue(
    body: FatigueRequest,
    _user: User = Depends(get_current_user),
):
    """Multi-factor fatigue assessment."""
    return assess_fatigue(
        body.sleep_hours, body.sessions_last_7_days,
        body.soreness_areas, body.consecutive_training_days,
    )


@router.post("/rest-or-train")
async def api_rest_or_train(
    body: RestOrTrainRequest,
    _user: User = Depends(get_current_user),
):
    """Decide: train, modify, or rest."""
    return recommend_rest_or_train(
        body.fatigue, body.planned_muscle_groups, body.soreness_areas,
    )


@router.post("/training-load")
async def api_training_load(
    body: TrainingLoadRequest,
    _user: User = Depends(get_current_user),
):
    """Check if weekly volume increase is safe."""
    return check_training_load(body.this_week_volume, body.last_week_volume)


@router.get("/mobility/{target}")
async def api_mobility_routine(
    target: str = "full_body",
    _user: User = Depends(get_current_user),
):
    """Get a mobility/stretching routine."""
    return get_mobility_routine(target)
