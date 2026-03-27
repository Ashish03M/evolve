import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.auth.router import get_current_user
from backend.db.database import get_db
from backend.db.models import User, UserProfile

router = APIRouter(prefix="/profile", tags=["profile"])


class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    goal: Optional[str] = None
    activity_level: Optional[str] = None
    diet_preference: Optional[str] = None
    target_calories: Optional[int] = None
    target_protein: Optional[int] = None
    target_carbs: Optional[int] = None
    target_fat: Optional[int] = None


class OnboardingRequest(BaseModel):
    goal: str  # lose_fat, build_muscle, stay_fit
    age: int
    gender: str
    height_cm: float
    weight_kg: float
    activity_level: str = "moderate"
    diet_preference: str = "veg"
    name: str = ""


class ProfileResponse(BaseModel):
    name: str | None
    age: int | None
    gender: str | None
    height_cm: float | None
    weight_kg: float | None
    goal: str | None
    activity_level: str | None
    diet_preference: str | None
    target_calories: int | None
    target_protein: int | None
    target_carbs: int | None
    target_fat: int | None
    onboarding_complete: bool

    model_config = {"from_attributes": True}


def _calculate_targets(
    gender: str, age: int, weight_kg: float, height_cm: float, activity_level: str, goal: str
) -> dict:
    """Calculate calorie and macro targets using Mifflin-St Jeor."""
    # BMR
    if gender.lower() in ("male", "m"):
        bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age + 5
    else:
        bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age - 161

    # Activity multiplier
    multipliers = {
        "sedentary": 1.2,
        "light": 1.375,
        "moderate": 1.55,
        "active": 1.725,
        "very_active": 1.9,
    }
    tdee = bmr * multipliers.get(activity_level, 1.55)

    # Goal adjustment
    if goal == "lose_fat":
        calories = int(tdee - 500)
    elif goal == "build_muscle":
        calories = int(tdee + 300)
    else:
        calories = int(tdee)

    # Macro split
    protein = int(weight_kg * 1.8)  # 1.8g per kg
    fat = int(calories * 0.25 / 9)  # 25% from fat
    carbs = int((calories - protein * 4 - fat * 9) / 4)

    return {
        "target_calories": calories,
        "target_protein": protein,
        "target_carbs": carbs,
        "target_fat": fat,
    }


@router.post("/onboard", response_model=ProfileResponse)
async def onboard(
    body: OnboardingRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Quick onboarding: goal + basic stats → immediate personalized targets."""
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == user.id))
    profile = result.scalar_one_or_none()
    if not profile:
        profile = UserProfile(user_id=user.id)
        db.add(profile)

    # Set basic info
    profile.name = body.name
    profile.age = body.age
    profile.gender = body.gender
    profile.height_cm = body.height_cm
    profile.weight_kg = body.weight_kg
    profile.goal = body.goal
    profile.activity_level = body.activity_level
    profile.diet_preference = body.diet_preference

    # Calculate targets
    targets = _calculate_targets(
        body.gender, body.age, body.weight_kg, body.height_cm, body.activity_level, body.goal
    )
    profile.target_calories = targets["target_calories"]
    profile.target_protein = targets["target_protein"]
    profile.target_carbs = targets["target_carbs"]
    profile.target_fat = targets["target_fat"]
    profile.onboarding_complete = True

    await db.commit()
    await db.refresh(profile)
    return profile


@router.get("/", response_model=ProfileResponse)
async def get_profile(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == user.id))
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")
    return profile


@router.put("/", response_model=ProfileResponse)
async def update_profile(
    body: ProfileUpdate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == user.id))
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")

    update_data = body.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(profile, field, value)

    # Recalculate targets if relevant fields changed
    recalc_fields = {"weight_kg", "height_cm", "age", "gender", "activity_level", "goal"}
    if recalc_fields & set(update_data.keys()) and profile.onboarding_complete:
        targets = _calculate_targets(
            profile.gender, profile.age, profile.weight_kg,
            profile.height_cm, profile.activity_level, profile.goal,
        )
        profile.target_calories = targets["target_calories"]
        profile.target_protein = targets["target_protein"]
        profile.target_carbs = targets["target_carbs"]
        profile.target_fat = targets["target_fat"]

    await db.commit()
    await db.refresh(profile)
    return profile
