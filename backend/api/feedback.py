import uuid
from typing import Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from backend.auth.router import get_current_user
from backend.db.database import get_db
from backend.db.models import AgentFeedback, User

router = APIRouter(prefix="/feedback", tags=["feedback"])


class FeedbackCreate(BaseModel):
    agent_name: str  # supervisor, workout, nutrition, recovery
    message_id: Optional[str] = None
    rating: int  # 1 = thumbs down, 2 = thumbs up
    correction: Optional[str] = None
    override_action: Optional[str] = None


class FeedbackResponse(BaseModel):
    id: uuid.UUID
    agent_name: str
    rating: int
    correction: str | None
    override_action: str | None

    model_config = {"from_attributes": True}


@router.post("/", response_model=FeedbackResponse, status_code=201)
async def submit_feedback(
    body: FeedbackCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Submit thumbs up/down + optional correction for an agent response."""
    feedback = AgentFeedback(
        user_id=user.id,
        agent_name=body.agent_name,
        message_id=body.message_id,
        rating=body.rating,
        correction=body.correction,
        override_action=body.override_action,
    )
    db.add(feedback)
    await db.commit()
    await db.refresh(feedback)
    return feedback
