import json
import uuid

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from langchain_core.messages import HumanMessage
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.agents.supervisor import fitter_graph
from backend.auth.jwt import verify_access_token
from backend.db.database import async_session
from backend.db.models import User, UserProfile

router = APIRouter(tags=["chat"])


async def _load_user_profile(user_id: uuid.UUID) -> dict | None:
    """Load user profile from DB for agent context."""
    async with async_session() as db:
        result = await db.execute(
            select(UserProfile).where(UserProfile.user_id == user_id)
        )
        profile = result.scalar_one_or_none()
        if profile and profile.onboarding_complete:
            return {
                "name": profile.name,
                "age": profile.age,
                "gender": profile.gender,
                "height_cm": profile.height_cm,
                "weight_kg": profile.weight_kg,
                "goal": profile.goal,
                "activity_level": profile.activity_level,
                "diet_preference": profile.diet_preference,
                "target_calories": profile.target_calories,
                "target_protein": profile.target_protein,
                "target_carbs": profile.target_carbs,
                "target_fat": profile.target_fat,
            }
    return None


@router.websocket("/ws/chat")
async def chat_websocket(websocket: WebSocket):
    """WebSocket endpoint for streaming agent chat.

    Client sends: {"token": "jwt_token", "message": "user message"}
    Server sends: {"type": "token", "content": "...", "agent": "..."}
                  {"type": "done", "agent": "..."}
                  {"type": "error", "content": "..."}
    """
    await websocket.accept()

    user_id: uuid.UUID | None = None
    thread_id: str | None = None

    try:
        while True:
            data = await websocket.receive_json()

            # Authenticate on first message or if token provided
            if "token" in data:
                uid = verify_access_token(data["token"])
                if uid is None:
                    await websocket.send_json({"type": "error", "content": "Invalid token"})
                    continue
                user_id = uid
                thread_id = f"user-{user_id}"

            if user_id is None:
                await websocket.send_json({"type": "error", "content": "Not authenticated. Send token first."})
                continue

            message = data.get("message", "").strip()
            if not message:
                continue

            # Load user profile for agent context
            profile = await _load_user_profile(user_id)

            # Run the agent graph
            config = {"configurable": {"thread_id": thread_id}}
            input_state = {
                "messages": [HumanMessage(content=message)],
                "current_agent": "supervisor",
                "user_id": str(user_id),
                "user_profile": profile,
                "next_agent": None,
                "agent_scratchpad": {},
            }

            # Stream graph events
            async for event in fitter_graph.astream_events(input_state, config=config, version="v2"):
                kind = event.get("event")

                if kind == "on_chat_model_stream":
                    chunk = event["data"].get("chunk")
                    if chunk and chunk.content:
                        # Determine which agent is streaming
                        node = event.get("metadata", {}).get("langgraph_node", "supervisor")
                        await websocket.send_json({
                            "type": "token",
                            "content": chunk.content,
                            "agent": node,
                        })

            # Signal completion
            await websocket.send_json({"type": "done"})

    except WebSocketDisconnect:
        pass
    except Exception as e:
        try:
            await websocket.send_json({"type": "error", "content": str(e)})
        except Exception:
            pass
