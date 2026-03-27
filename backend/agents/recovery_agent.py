"""Recovery specialist agent — LLM shell over deterministic engine."""

import json

from langchain_core.messages import SystemMessage, ToolMessage
from langchain_groq import ChatGroq

from backend.agents.prompts import RECOVERY_AGENT_PROMPT
from backend.agents.state import FitterState
from backend.config import get_settings
from backend.tools.recovery_tools import RECOVERY_TOOLS


async def recovery_node(state: FitterState) -> dict:
    """Recovery specialist: uses deterministic engine tools, LLM formats the response."""
    settings = get_settings()
    llm = ChatGroq(
        api_key=settings.groq_api_key,
        model=settings.groq_model,
        temperature=0.3,
    )
    llm_with_tools = llm.bind_tools(RECOVERY_TOOLS)

    # Build context
    context_parts = []
    if state.get("user_profile"):
        profile = state["user_profile"]
        context_parts.append(f"User profile: goal={profile.get('goal')}")

    context_msg = "\n".join(context_parts)
    system = RECOVERY_AGENT_PROMPT
    if context_msg:
        system += f"\n\n## Current Context:\n{context_msg}"

    messages = [SystemMessage(content=system)] + state["messages"]

    # Tool-calling loop
    tool_map = {t.name: t for t in RECOVERY_TOOLS}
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

    # Store recovery assessment in scratchpad for other agents
    return {
        "messages": [response],
        "current_agent": "supervisor",
        "agent_scratchpad": {
            **state.get("agent_scratchpad", {}),
            "recovery_assessment": response.content[:500] if hasattr(response, 'content') else "",
        },
    }
