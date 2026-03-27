"""REST API endpoints for the deterministic gamification engine.

Used by the frontend dashboard for XP, levels, streaks, badges, and challenges.
"""

from datetime import datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from backend.auth.router import get_current_user
from backend.db.models import User
from backend.engine.gamification import (
    award_xp,
    calculate_level,
    calculate_streak,
    check_badges,
    check_streak_milestone,
    get_all_badges,
    get_gamification_summary,
    get_weekly_challenges,
    update_challenge_progress,
)

router = APIRouter(prefix="/gamification", tags=["gamification"])


# --- Request Models ---

class XPAwardRequest(BaseModel):
    action: str
    multiplier: float = 1.0


class StreakRequest(BaseModel):
    activity_dates: list[datetime]


class BadgeCheckRequest(BaseModel):
    user_stats: dict


class ChallengeProgressRequest(BaseModel):
    challenge: dict
    current_progress: int


class SummaryRequest(BaseModel):
    total_xp: int
    activity_dates: list[datetime]
    earned_badge_ids: list[str]
    week_number: int = 0


# --- Endpoints ---

@router.post("/award-xp")
async def api_award_xp(
    body: XPAwardRequest,
    _user: User = Depends(get_current_user),
):
    """Calculate XP for an action."""
    return award_xp(body.action, body.multiplier)


@router.post("/level")
async def api_calculate_level(
    total_xp: int,
    _user: User = Depends(get_current_user),
):
    """Get level info from total XP."""
    return calculate_level(total_xp)


@router.post("/streak")
async def api_calculate_streak(
    body: StreakRequest,
    _user: User = Depends(get_current_user),
):
    """Calculate current and longest streak."""
    return calculate_streak(body.activity_dates)


@router.post("/check-badges")
async def api_check_badges(
    body: BadgeCheckRequest,
    _user: User = Depends(get_current_user),
):
    """Check which new badges have been earned."""
    return check_badges(body.user_stats)


@router.get("/badges")
async def api_get_all_badges(
    earned: str | None = None,
    _user: User = Depends(get_current_user),
):
    """Get all badges with earned/locked status.

    Pass earned as comma-separated badge IDs (e.g., "first_workout,streak_7").
    """
    earned_ids = earned.split(",") if earned else []
    return get_all_badges(earned_ids)


@router.get("/weekly-challenges")
async def api_weekly_challenges(
    week_number: int = 0,
    count: int = 3,
    _user: User = Depends(get_current_user),
):
    """Get this week's challenges."""
    return get_weekly_challenges(week_number, count)


@router.post("/summary")
async def api_gamification_summary(
    body: SummaryRequest,
    _user: User = Depends(get_current_user),
):
    """Get complete gamification summary for dashboard."""
    return get_gamification_summary(
        body.total_xp, body.activity_dates,
        body.earned_badge_ids, body.week_number,
    )
