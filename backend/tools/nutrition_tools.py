"""LangChain tool wrappers for the deterministic nutrition engine."""

from langchain_core.tools import tool

from backend.engine.nutrition import (
    calculate_bmi,
    calculate_bmr,
    calculate_food_log_macros,
    calculate_macro_targets,
    calculate_tdee,
    get_food_by_id,
    get_macro_percentage,
    search_food,
    summarize_daily_macros,
)


@tool
def search_indian_food(query: str, diet: str | None = None, limit: int = 5) -> list[dict]:
    """Search the Indian food database (IFCT-sourced, 96+ items).

    Args:
        query: Search term (e.g., "paneer", "dal", "chicken curry")
        diet: Filter by diet - "veg", "non_veg", "eggetarian", "vegan". None = all.
        limit: Max results to return (default 5)
    """
    return search_food(query, diet_preference=diet, limit=limit)


@tool
def get_food_nutrition(food_id: int) -> dict | None:
    """Get detailed nutrition info for a food item by ID.

    Args:
        food_id: The food item ID (integer)
    """
    return get_food_by_id(food_id)


@tool
def calculate_user_macro_targets(
    gender: str,
    weight_kg: float,
    height_cm: float,
    age: int,
    activity_level: str = "moderate",
    goal: str = "maintain",
) -> dict:
    """Calculate daily macro targets using Mifflin-St Jeor equation.

    Args:
        gender: "male" or "female"
        weight_kg: Body weight in kg
        height_cm: Height in cm
        age: Age in years
        activity_level: "sedentary", "light", "moderate", "active", "very_active"
        goal: "lose_fat", "build_muscle", or "maintain"
    """
    return calculate_macro_targets(gender, weight_kg, height_cm, age, activity_level, goal)


@tool
def calculate_user_bmi(weight_kg: float, height_cm: float) -> dict:
    """Calculate BMI with WHO category.

    Args:
        weight_kg: Body weight in kg
        height_cm: Height in cm
    """
    return calculate_bmi(weight_kg, height_cm)


@tool
def get_daily_macro_summary(food_logs: list[dict], targets: dict) -> dict:
    """Summarize daily food intake vs targets.

    Args:
        food_logs: List of {calories, protein, carbs, fat} for each logged food
        targets: {calories, protein, carbs, fat} daily targets
    """
    return summarize_daily_macros(food_logs, targets)


@tool
def calculate_food_macros(food_id: int, servings: float = 1.0) -> dict | None:
    """Calculate macros for a food item with custom serving count.

    Args:
        food_id: The food item ID (integer)
        servings: Number of servings (default 1.0)
    """
    return calculate_food_log_macros(food_id, servings)


@tool
def get_macro_pct(consumed: float, target: float) -> int:
    """Get percentage of a macro target consumed.

    Args:
        consumed: Amount consumed
        target: Target amount
    """
    return get_macro_percentage(consumed, target)


# All nutrition tools for binding to LLM
NUTRITION_TOOLS = [
    search_indian_food,
    get_food_nutrition,
    calculate_user_macro_targets,
    calculate_user_bmi,
    get_daily_macro_summary,
    calculate_food_macros,
    get_macro_pct,
]
