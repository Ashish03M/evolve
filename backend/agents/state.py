from typing import Annotated, Any, Optional, TypedDict

from langgraph.graph.message import add_messages


class FitterState(TypedDict):
    """Shared state across all agents in the Fitter Agents graph."""

    # Conversation messages (LangGraph managed)
    messages: Annotated[list, add_messages]

    # Which agent is currently active
    current_agent: str  # "supervisor" | "workout" | "nutrition" | "recovery"

    # User context (loaded at session start)
    user_id: Optional[str]
    user_profile: Optional[dict]

    # Agent routing
    next_agent: Optional[str]  # set by supervisor to route

    # Scratchpad for inter-agent context sharing
    agent_scratchpad: dict
