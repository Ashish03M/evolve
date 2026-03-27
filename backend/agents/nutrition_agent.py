"""Nutrition specialist agent — LLM shell over deterministic engine."""

import json

from langchain_core.messages import SystemMessage, ToolMessage
from langchain_groq import ChatGroq

from backend.agents.prompts import NUTRITION_AGENT_PROMPT
from backend.agents.state import FitterState
from backend.config import get_settings
from backend.tools.nutrition_tools import NUTRITION_TOOLS


async def nutrition_node(state: FitterState) -> dict:
    """Nutrition specialist: uses deterministic engine tools, LLM formats the response."""
    settings = get_settings()
    llm = ChatGroq(
        api_key=settings.groq_api_key,
        model=settings.groq_model,
        temperature=0.3,
    )
    llm_with_tools = llm.bind_tools(NUTRITION_TOOLS)

    # Build context
    context_parts = []
    scratchpad = state.get("agent_scratchpad", {})
    if scratchpad.get("workout_plan"):
        context_parts.append(f"Today's workout: {scratchpad['workout_plan']}")
    if state.get("user_profile"):
        profile = state["user_profile"]
        context_parts.append(
            f"User profile: goal={profile.get('goal')}, "
            f"diet={profile.get('diet_preference')}, "
            f"target_calories={profile.get('target_calories')}, "
            f"target_protein={profile.get('target_protein')}"
        )

    context_msg = "\n".join(context_parts)
    system = NUTRITION_AGENT_PROMPT
    if context_msg:
        system += f"\n\n## Current Context:\n{context_msg}"

    messages = [SystemMessage(content=system)] + state["messages"]

    # Tool-calling loop
    tool_map = {t.name: t for t in NUTRITION_TOOLS}
    for _ in range(5):
        response = await llm_with_tools.ainvoke(messages)
        messages.append(response)

        if not response.tool_calls:
            break

        for tc in response.tool_calls:
            tool_fn = tool_map.get(tc["name"])
            if tool_fn:
                result = await tool_fn.ainvoke(tc["args"])
                messages.append(ToolMessage(content=json.dumps(result, default=str), tool_call_id=tc["id"]))
            else:
                messages.append(ToolMessage(content=f"Unknown tool: {tc['name']}", tool_call_id=tc["id"]))

    return {
        "messages": [response],
        "current_agent": "supervisor",
    }
