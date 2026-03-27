"""REST API endpoints for the deterministic nutrition engine.

These endpoints bypass the LLM and return engine results directly.
Used by the frontend food logger, calorie tracker, and macro dashboard.
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.auth.router import get_current_user
from backend.db.models import User
from backend.engine.nutrition import (
    calculate_bmi,
    calculate_food_log_macros,
    calculate_macro_targets,
    get_food_by_id,
    get_macro_percentage,
    search_food,
    summarize_daily_macros,
)

router = APIRouter(prefix="/nutrition", tags=["nutrition"])


# --- Request Models ---

class MacroTargetsRequest(BaseModel):
    gender: str
    weight_kg: float
    height_cm: float
    age: int
    activity_level: str = "moderate"
    goal: str = "maintain"


class BMIRequest(BaseModel):
    weight_kg: float
    height_cm: float


class FoodMacrosRequest(BaseModel):
    food_id: int
    servings: float = 1.0


class DailySummaryRequest(BaseModel):
    food_logs: list[dict]
    targets: dict  # {calories, protein, carbs, fat}


# --- Endpoints ---

@router.get("/food/search")
async def api_search_food(
    q: str,
    diet: str | None = None,
    category: str | None = None,
    limit: int = 10,
    _user: User = Depends(get_current_user),
):
    """Search Indian food database."""
    return search_food(q, diet_preference=diet, category=category, limit=limit)


@router.get("/food/{food_id}")
async def api_get_food(
    food_id: int,
    _user: User = Depends(get_current_user),
):
    """Get nutrition info for a food item."""
    item = get_food_by_id(food_id)
    if not item:
        raise HTTPException(status_code=404, detail="Food not found")
    return item


@router.post("/macro-targets")
async def api_macro_targets(
    body: MacroTargetsRequest,
    _user: User = Depends(get_current_user),
):
    """Calculate daily macro targets."""
    return calculate_macro_targets(
        body.gender, body.weight_kg, body.height_cm,
        body.age, body.activity_level, body.goal,
    )


@router.post("/bmi")
async def api_bmi(
    body: BMIRequest,
    _user: User = Depends(get_current_user),
):
    """Calculate BMI with WHO category."""
    return calculate_bmi(body.weight_kg, body.height_cm)


@router.post("/food-macros")
async def api_food_macros(
    body: FoodMacrosRequest,
    _user: User = Depends(get_current_user),
):
    """Calculate macros for a food item with custom servings."""
    result = calculate_food_log_macros(body.food_id, body.servings)
    if result is None:
        raise HTTPException(status_code=404, detail="Food not found")
    return result


@router.post("/daily-summary")
async def api_daily_summary(
    body: DailySummaryRequest,
    _user: User = Depends(get_current_user),
):
    """Summarize daily macro intake vs targets."""
    return summarize_daily_macros(body.food_logs, body.targets)
