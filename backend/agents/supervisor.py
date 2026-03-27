import json

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langchain_groq import ChatGroq
from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, START, StateGraph

from backend.agents.nutrition_agent import nutrition_node
from backend.agents.prompts import SUPERVISOR_SYSTEM_PROMPT
from backend.agents.recovery_agent import recovery_node
from backend.agents.state import FitterState
from backend.agents.workout_agent import workout_node
from backend.config import get_settings


async def supervisor_node(state: FitterState) -> dict:
    """Supervisor agent: classifies intent and routes to specialist or responds directly."""
    settings = get_settings()
    llm = ChatGroq(
        api_key=settings.groq_api_key,
        model=settings.groq_model,
        temperature=0,
    )

    # Build profile context
    profile_context = ""
    if state.get("user_profile"):
        p = state["user_profile"]
        profile_context = (
            f"\n\nUser Profile: name={p.get('name')}, goal={p.get('goal')}, "
            f"diet={p.get('diet_preference')}, age={p.get('age')}, "
            f"weight={p.get('weight_kg')}kg, height={p.get('height_cm')}cm"
        )

    system_prompt = SUPERVISOR_SYSTEM_PROMPT + profile_context

    messages = [SystemMessage(content=system_prompt)] + state["messages"]

    response = await llm.ainvoke(messages)

    # Parse the supervisor's routing decision
    route, direct_response, context = _parse_supervisor_response(response.content)

    if route == "RESPOND":
        # Supervisor handles directly
        return {
            "messages": [AIMessage(content=direct_response)],
            "current_agent": "supervisor",
            "next_agent": None,
        }

    # Route to specialist
    scratchpad = state.get("agent_scratchpad", {})
    if context:
        scratchpad["supervisor_context"] = context

    return {
        "current_agent": "supervisor",
        "next_agent": route,
        "agent_scratchpad": scratchpad,
    }


def _parse_supervisor_response(content: str) -> tuple[str, str, str]:
    """Parse supervisor JSON response into (route, response, context).

    Returns ("RESPOND", content, "") as fallback if parsing fails.
    """
    # Try to extract JSON from the response
    try:
        # Handle markdown code blocks
        cleaned = content.strip()
        if "```json" in cleaned:
            cleaned = cleaned.split("```json")[1].split("```")[0].strip()
        elif "```" in cleaned:
            cleaned = cleaned.split("```")[1].split("```")[0].strip()

        data = json.loads(cleaned)
        route = data.get("route", "RESPOND")
        response = data.get("response", "")
        context = data.get("context", "")

        if route not in ("workout", "nutrition", "recovery", "RESPOND"):
            route = "RESPOND"
            response = response or content

        return route, response, context
    except (json.JSONDecodeError, IndexError, KeyError):
        # Fallback: treat as direct response
        return "RESPOND", content, ""


def route_after_supervisor(state: FitterState) -> str:
    """Conditional edge: decide where to go after supervisor."""
    next_agent = state.get("next_agent")
    if next_agent in ("workout", "nutrition", "recovery"):
        return next_agent
    return END


def build_graph() -> StateGraph:
    """Build the Fitter Agents LangGraph StateGraph."""
    graph = StateGraph(FitterState)

    # Add nodes
    graph.add_node("supervisor", supervisor_node)
    graph.add_node("workout", workout_node)
    graph.add_node("nutrition", nutrition_node)
    graph.add_node("recovery", recovery_node)

    # Entry point
    graph.add_edge(START, "supervisor")

    # Supervisor routes conditionally
    graph.add_conditional_edges(
        "supervisor",
        route_after_supervisor,
        {
            "workout": "workout",
            "nutrition": "nutrition",
            "recovery": "recovery",
            END: END,
        },
    )

    # Specialists return to END (supervisor already processed, specialist gives final answer)
    graph.add_edge("workout", END)
    graph.add_edge("nutrition", END)
    graph.add_edge("recovery", END)

    return graph


# Compiled graph with memory checkpointer
memory = MemorySaver()
fitter_graph = build_graph().compile(checkpointer=memory)
