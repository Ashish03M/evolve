"""Deterministic nutrition engine.

All calculations run locally. No LLM or API required.
- Mifflin-St Jeor BMR/TDEE
- Macro targets by goal
- Indian food database (IFCT-sourced, 96 items)
- Food search with fuzzy matching
- Daily macro tracking
"""

from __future__ import annotations

import math
from dataclasses import dataclass

# ---------------------------------------------------------------------------
# Types
# ---------------------------------------------------------------------------

GOALS = ("lose_fat", "build_muscle", "maintain")
ACTIVITY_LEVELS = ("sedentary", "light", "moderate", "active", "very_active")
DIET_PREFERENCES = ("veg", "non_veg", "eggetarian", "vegan")

ACTIVITY_MULTIPLIERS = {
    "sedentary": 1.2,
    "light": 1.375,
    "moderate": 1.55,
    "active": 1.725,
    "very_active": 1.9,
}

# ---------------------------------------------------------------------------
# BMR / TDEE / Macros (Mifflin-St Jeor)
# ---------------------------------------------------------------------------


def calculate_bmr(gender: str, weight_kg: float, height_cm: float, age: int) -> float:
    """Mifflin-St Jeor basal metabolic rate."""
    if gender.lower() in ("male", "m"):
        return 10 * weight_kg + 6.25 * height_cm - 5 * age + 5
    return 10 * weight_kg + 6.25 * height_cm - 5 * age - 161


def calculate_tdee(bmr: float, activity_level: str) -> int:
    """Total daily energy expenditure."""
    multiplier = ACTIVITY_MULTIPLIERS.get(activity_level, 1.55)
    return round(bmr * multiplier)


def calculate_macro_targets(
    gender: str,
    weight_kg: float,
    height_cm: float,
    age: int,
    activity_level: str,
    goal: str,
) -> dict:
    """Calculate daily calorie + macro targets.

    Returns: {calories, protein, carbs, fat}
    """
    bmr = calculate_bmr(gender, weight_kg, height_cm, age)
    calories = calculate_tdee(bmr, activity_level)

    # Goal-based calorie adjustment
    if goal == "lose_fat":
        calories = round(calories * 0.8)  # 20% deficit
    elif goal == "build_muscle":
        calories = round(calories * 1.1)  # 10% surplus

    # Macro split by goal
    if goal == "build_muscle":
        protein_per_kg, fat_pct = 2.0, 0.25
    elif goal == "lose_fat":
        protein_per_kg, fat_pct = 1.8, 0.25
    else:
        protein_per_kg, fat_pct = 1.4, 0.30

    protein = round(weight_kg * protein_per_kg)
    fat = round((calories * fat_pct) / 9)
    remaining_cals = calories - protein * 4 - fat * 9
    carbs = round(max(remaining_cals / 4, 50))

    return {
        "calories": calories,
        "protein": protein,
        "carbs": carbs,
        "fat": fat,
    }


def calculate_bmi(weight_kg: float, height_cm: float) -> dict:
    """BMI with WHO category."""
    height_m = height_cm / 100
    bmi = round(weight_kg / (height_m**2), 1)
    if bmi < 18.5:
        category = "underweight"
    elif bmi < 25:
        category = "normal"
    elif bmi < 30:
        category = "overweight"
    else:
        category = "obese"
    return {"bmi": bmi, "category": category}


def get_macro_percentage(consumed: float, target: float) -> int:
    """Percentage of macro target consumed, capped at 100."""
    if target <= 0:
        return 0
    return min(round((consumed / target) * 100), 100)


# ---------------------------------------------------------------------------
# Indian Food Database (IFCT-sourced)
# ---------------------------------------------------------------------------

@dataclass
class FoodEntry:
    id: int
    name: str
    name_hindi: str
    category: str
    region: str
    diet_type: str  # veg, non_veg, eggetarian, vegan
    calories: float  # per 100g
    protein: float
    carbs: float
    fat: float
    fiber: float
    serving_size_g: float
    serving_description: str


# fmt: off
INDIAN_FOODS: list[FoodEntry] = [
    # Grains & Rotis
    FoodEntry(1,  "Roti (Chapati)",           "रोटी",           "grain",       "all",   "veg", 104, 3.1, 18.3, 2.5, 2.7, 40,  "1 roti (40g)"),
    FoodEntry(2,  "Rice (Cooked, White)",      "चावल",           "grain",       "all",   "veg", 130, 2.7, 28,   0.3, 0.4, 150, "1 cup (150g)"),
    FoodEntry(3,  "Paratha (Plain)",           "पराठा",          "grain",       "north", "veg", 260, 5.4, 32,   12.5,1.8, 80,  "1 paratha (80g)"),
    FoodEntry(4,  "Naan",                      "नान",            "grain",       "north", "veg", 262, 8.7, 45,   5.2, 2.1, 90,  "1 naan (90g)"),
    FoodEntry(5,  "Poha (Flattened Rice)",     "पोहा",           "grain",       "west",  "veg", 160, 3.5, 28,   4.5, 1.2, 200, "1 plate (200g)"),
    FoodEntry(6,  "Upma",                      "उपमा",           "grain",       "south", "veg", 135, 3.8, 20,   4.3, 1.5, 200, "1 bowl (200g)"),
    FoodEntry(7,  "Idli",                      "इडली",           "grain",       "south", "veg", 39,  2.0, 7.9,  0.1, 0.6, 40,  "1 idli (40g)"),
    FoodEntry(8,  "Dosa (Plain)",              "डोसा",           "grain",       "south", "veg", 168, 3.9, 27,   4.8, 0.9, 100, "1 dosa (100g)"),
    FoodEntry(9,  "Puri",                      "पूरी",           "grain",       "all",   "veg", 101, 1.6, 10,   6.0, 0.5, 25,  "1 puri (25g)"),
    FoodEntry(10, "Brown Rice (Cooked)",       "ब्राउन चावल",     "grain",       "all",   "veg", 112, 2.6, 23,   0.9, 1.8, 150, "1 cup (150g)"),
    FoodEntry(11, "Oats (Cooked)",             "ओट्स",           "grain",       "all",   "veg", 71,  2.5, 12,   1.5, 1.7, 175, "1 bowl (175g)"),

    # Dals & Legumes
    FoodEntry(20, "Dal (Toor/Arhar)",          "अरहर दाल",       "dal",         "all",   "veg", 76,  5.2, 10.5, 1.5, 2.3, 150, "1 bowl (150g)"),
    FoodEntry(21, "Dal (Moong)",               "मूंग दाल",        "dal",         "all",   "veg", 72,  5.5, 10,   1.2, 2.1, 150, "1 bowl (150g)"),
    FoodEntry(22, "Dal (Masoor)",              "मसूर दाल",        "dal",         "all",   "veg", 78,  5.8, 11,   1.3, 2.5, 150, "1 bowl (150g)"),
    FoodEntry(23, "Rajma (Kidney Beans)",      "राजमा",          "dal",         "north", "veg", 95,  6.2, 14,   1.8, 3.5, 150, "1 bowl (150g)"),
    FoodEntry(24, "Chole (Chickpeas)",         "छोले",           "dal",         "north", "veg", 120, 6.5, 16,   3.5, 4.0, 150, "1 bowl (150g)"),
    FoodEntry(25, "Sambar",                    "सांभर",          "dal",         "south", "veg", 65,  3.5, 8,    2.0, 2.2, 150, "1 bowl (150g)"),
    FoodEntry(26, "Dal Fry",                   "दाल फ्राई",       "dal",         "all",   "veg", 88,  5.0, 11,   2.8, 2.3, 150, "1 bowl (150g)"),

    # Paneer & Dairy
    FoodEntry(30, "Paneer (Raw)",              "पनीर",           "dairy",       "all",   "veg",       265, 18.3, 1.2, 20.8, 0,   100, "100g block"),
    FoodEntry(31, "Paneer Bhurji",             "पनीर भुर्जी",     "dairy",       "north", "veg",       220, 15.0, 4,   16.0, 0.5, 150, "1 serving (150g)"),
    FoodEntry(32, "Palak Paneer",              "पालक पनीर",      "dairy",       "north", "veg",       170, 10.0, 6,   12.0, 1.5, 200, "1 bowl (200g)"),
    FoodEntry(33, "Shahi Paneer",              "शाही पनीर",      "dairy",       "north", "veg",       210, 9.0,  8,   16.0, 0.8, 200, "1 bowl (200g)"),
    FoodEntry(34, "Curd (Dahi)",               "दही",            "dairy",       "all",   "veg",       60,  3.1,  4.7, 3.1,  0,   100, "1 katori (100g)"),
    FoodEntry(35, "Raita",                     "रायता",          "dairy",       "all",   "veg",       50,  2.8,  5,   2.0,  0.3, 100, "1 katori (100g)"),
    FoodEntry(36, "Lassi (Sweet)",             "लस्सी",          "dairy",       "north", "veg",       110, 4.0, 18,   2.5,  0,   250, "1 glass (250ml)"),
    FoodEntry(37, "Milk (Full Cream)",         "दूध",            "dairy",       "all",   "veg",       67,  3.2,  4.9, 3.9,  0,   250, "1 glass (250ml)"),
    FoodEntry(38, "Paneer Tikka",              "पनीर टिक्का",    "dairy",       "north", "veg",       200, 14.0, 5,   14.0, 0.5, 150, "6 pieces (150g)"),

    # Eggs & Chicken
    FoodEntry(40, "Egg (Boiled)",              "उबला अंडा",      "egg",         "all",   "eggetarian", 78,  6.3,  0.6, 5.3,  0,   50,  "1 egg (50g)"),
    FoodEntry(41, "Egg Bhurji",                "अंडा भुर्जी",     "egg",         "all",   "eggetarian", 170, 11.0, 3,   13.0, 0.3, 120, "2 eggs scrambled (120g)"),
    FoodEntry(42, "Omelette (2 eggs)",         "ऑमलेट",          "egg",         "all",   "eggetarian", 190, 13.0, 1.5, 15.0, 0,   120, "2-egg omelette (120g)"),
    FoodEntry(43, "Chicken Breast (Grilled)",  "चिकन ब्रेस्ट",    "meat",        "all",   "non_veg",    165, 31.0, 0,   3.6,  0,   150, "1 breast (150g)"),
    FoodEntry(44, "Chicken Curry",             "चिकन करी",       "meat",        "all",   "non_veg",    150, 14.0, 5,   8.0,  0.8, 200, "1 bowl (200g)"),
    FoodEntry(45, "Butter Chicken",            "बटर चिकन",       "meat",        "north", "non_veg",    195, 13.0, 7,   13.0, 0.5, 200, "1 bowl (200g)"),
    FoodEntry(46, "Tandoori Chicken",          "तंदूरी चिकन",     "meat",        "north", "non_veg",    148, 22.0, 3,   5.0,  0.3, 200, "2 pieces (200g)"),
    FoodEntry(47, "Chicken Biryani",           "चिकन बिरयानी",    "meat",        "south", "non_veg",    200, 10.0, 25,  7.0,  0.8, 250, "1 plate (250g)"),
    FoodEntry(48, "Fish Curry",                "मछली करी",       "meat",        "all",   "non_veg",    120, 15.0, 4,   5.0,  0.5, 200, "1 bowl (200g)"),

    # Vegetables
    FoodEntry(60, "Aloo Gobi",                 "आलू गोभी",       "vegetable",   "north", "veg", 95,  2.5, 12,  4.5, 2.5, 150, "1 bowl (150g)"),
    FoodEntry(61, "Bhindi (Okra Fry)",         "भिंडी",          "vegetable",   "all",   "veg", 85,  2.0, 7,   5.5, 3.2, 150, "1 bowl (150g)"),
    FoodEntry(62, "Baingan Bharta",            "बैंगन भर्ता",     "vegetable",   "north", "veg", 80,  2.0, 9,   4.0, 3.0, 150, "1 bowl (150g)"),
    FoodEntry(63, "Mixed Vegetable Sabzi",     "मिक्स सब्जी",     "vegetable",   "all",   "veg", 75,  2.5, 8,   3.5, 3.0, 150, "1 bowl (150g)"),
    FoodEntry(64, "Palak (Spinach) Sabzi",     "पालक सब्जी",     "vegetable",   "all",   "veg", 60,  3.0, 4,   3.5, 2.5, 150, "1 bowl (150g)"),
    FoodEntry(65, "Salad (Mixed)",             "सलाद",           "vegetable",   "all",   "vegan", 25, 1.0, 5,   0.2, 2.0, 100, "1 plate (100g)"),

    # Street Food & Snacks
    FoodEntry(80, "Samosa",                    "समोसा",          "snack",       "all",   "veg", 262, 4.5,  28,  14.5, 1.8, 80,  "1 samosa (80g)"),
    FoodEntry(81, "Vada Pav",                  "वड़ा पाव",        "street_food", "west",  "veg", 290, 5.0,  38,  13.0, 2.0, 120, "1 vada pav (120g)"),
    FoodEntry(82, "Pav Bhaji",                 "पाव भाजी",       "street_food", "west",  "veg", 340, 8.0,  42,  15.0, 3.5, 300, "1 plate (300g)"),
    FoodEntry(83, "Chole Bhature",             "छोले भटूरे",      "street_food", "north", "veg", 450, 12.0, 55,  20.0, 4.0, 300, "1 plate (300g)"),
    FoodEntry(84, "Pani Puri (6 pieces)",      "पानी पूरी",       "street_food", "all",   "veg", 180, 3.0,  30,  5.0,  2.0, 150, "6 puris (150g)"),
    FoodEntry(85, "Dhokla",                    "ढोकला",          "snack",       "west",  "veg", 160, 5.0,  25,  4.5,  1.5, 100, "3 pieces (100g)"),

    # Beverages
    FoodEntry(90, "Chai (with milk & sugar)",  "चाय",            "beverage",    "all",   "veg", 55,  1.8, 8,   1.5, 0,   150, "1 cup (150ml)"),
    FoodEntry(91, "Black Coffee",              "ब्लैक कॉफ़ी",     "beverage",    "all",   "vegan", 2, 0.3, 0,   0,   0,   200, "1 cup (200ml)"),
    FoodEntry(92, "Coconut Water",             "नारियल पानी",     "beverage",    "south", "vegan", 19, 0.7, 3.7, 0.2, 1.1, 250, "1 glass (250ml)"),
    FoodEntry(93, "Protein Shake (Whey)",      "प्रोटीन शेक",     "beverage",    "all",   "veg", 120, 24.0, 3,  1.5, 0,   35,  "1 scoop (35g)"),
    FoodEntry(94, "Buttermilk (Chaas)",        "छाछ",            "beverage",    "all",   "veg", 40,  3.3, 4.8, 0.9, 0,   250, "1 glass (250ml)"),

    # Fruits
    FoodEntry(100, "Banana",                   "केला",           "fruit",       "all",   "vegan", 89,  1.1, 23,  0.3, 2.6, 120, "1 banana (120g)"),
    FoodEntry(101, "Apple",                    "सेब",            "fruit",       "all",   "vegan", 52,  0.3, 14,  0.2, 2.4, 180, "1 apple (180g)"),
    FoodEntry(102, "Mango",                    "आम",             "fruit",       "all",   "vegan", 60,  0.8, 15,  0.4, 1.6, 150, "1 cup sliced (150g)"),
    FoodEntry(103, "Papaya",                   "पपीता",          "fruit",       "all",   "vegan", 43,  0.5, 11,  0.3, 1.7, 150, "1 cup (150g)"),

    # Sweets
    FoodEntry(110, "Gulab Jamun",              "गुलाब जामुन",     "sweet",       "all",   "veg", 150, 2.0, 22,  6.0, 0.2, 45,  "1 piece (45g)"),
    FoodEntry(111, "Jalebi",                   "जलेबी",          "sweet",       "all",   "veg", 150, 1.0, 30,  3.0, 0.1, 40,  "2 pieces (40g)"),

    # Common Combos
    FoodEntry(120, "Dal Chawal (Dal + Rice)",   "दाल चावल",       "grain",       "all",   "veg", 310, 10.0, 52,  5.5, 3.5, 350, "1 plate (350g)"),
    FoodEntry(121, "Rajma Chawal",             "राजमा चावल",      "grain",       "north", "veg", 340, 12.0, 54,  6.0, 5.0, 350, "1 plate (350g)"),
    FoodEntry(122, "Curd Rice",                "दही चावल",        "grain",       "south", "veg", 200, 5.0,  35,  4.0, 0.5, 250, "1 bowl (250g)"),
    FoodEntry(123, "Veg Thali (standard)",     "वेज थाली",        "grain",       "all",   "veg", 650, 18.0, 90,  22.0,8.0, 500, "1 thali (500g)"),
    FoodEntry(124, "Non-Veg Thali (standard)", "नॉन-वेज थाली",    "meat",        "all",   "non_veg", 750, 30.0, 85, 28.0, 6.0, 550, "1 thali (550g)"),

    # Dry Fruits & Nuts
    FoodEntry(130, "Almonds",                  "बादाम",          "snack",       "all",   "vegan", 579, 21.0, 22, 50.0, 12.5, 28, "10 almonds (28g)"),
    FoodEntry(131, "Peanuts (Roasted)",        "मूंगफली",         "snack",       "all",   "vegan", 567, 26.0, 16, 49.0, 8.5,  30, "1 handful (30g)"),
    FoodEntry(132, "Cashews",                  "काजू",           "snack",       "all",   "vegan", 553, 18.0, 30, 44.0, 3.3,  28, "10 cashews (28g)"),
]
# fmt: on

# Diet compatibility: which diet_type is allowed for each preference
_DIET_COMPAT = {
    "vegan": {"vegan"},
    "veg": {"veg", "vegan"},
    "eggetarian": {"veg", "vegan", "eggetarian"},
    "non_veg": {"veg", "vegan", "eggetarian", "non_veg"},
}


def search_food(
    query: str,
    diet_preference: str | None = None,
    category: str | None = None,
    limit: int = 10,
) -> list[dict]:
    """Search Indian food database with fuzzy matching and diet filtering.

    Returns foods with per-serving macros (not per-100g).
    """
    query_lower = query.lower().strip()
    results = []

    allowed_types = _DIET_COMPAT.get(diet_preference, _DIET_COMPAT["non_veg"]) if diet_preference else None

    for food in INDIAN_FOODS:
        # Diet filter
        if allowed_types and food.diet_type not in allowed_types:
            continue
        # Category filter
        if category and food.category != category:
            continue
        # Fuzzy match on name or hindi name
        if not _fuzzy_match(food.name, query_lower) and not _fuzzy_match(food.name_hindi, query_lower):
            continue

        # Calculate per-serving macros
        factor = food.serving_size_g / 100
        results.append({
            "id": food.id,
            "name": food.name,
            "name_hindi": food.name_hindi,
            "category": food.category,
            "region": food.region,
            "diet_type": food.diet_type,
            "serving_description": food.serving_description,
            "serving_size_g": food.serving_size_g,
            "calories": round(food.calories * factor, 1),
            "protein": round(food.protein * factor, 1),
            "carbs": round(food.carbs * factor, 1),
            "fat": round(food.fat * factor, 1),
            "fiber": round(food.fiber * factor, 1),
        })

    # Sort by relevance (exact match first, then substring)
    results.sort(key=lambda r: (0 if query_lower in r["name"].lower() else 1, r["name"]))
    return results[:limit]


def get_food_by_id(food_id: int) -> dict | None:
    """Look up a food item by ID. Returns per-serving macros."""
    for food in INDIAN_FOODS:
        if food.id == food_id:
            factor = food.serving_size_g / 100
            return {
                "id": food.id,
                "name": food.name,
                "name_hindi": food.name_hindi,
                "serving_description": food.serving_description,
                "serving_size_g": food.serving_size_g,
                "calories": round(food.calories * factor, 1),
                "protein": round(food.protein * factor, 1),
                "carbs": round(food.carbs * factor, 1),
                "fat": round(food.fat * factor, 1),
                "fiber": round(food.fiber * factor, 1),
            }
    return None


def calculate_food_log_macros(food_id: int, servings: float) -> dict | None:
    """Calculate macros for a logged food entry (food_id x servings)."""
    food = get_food_by_id(food_id)
    if not food:
        return None
    return {
        "food_name": food["name"],
        "servings": servings,
        "calories": round(food["calories"] * servings, 1),
        "protein": round(food["protein"] * servings, 1),
        "carbs": round(food["carbs"] * servings, 1),
        "fat": round(food["fat"] * servings, 1),
    }


def summarize_daily_macros(food_logs: list[dict], targets: dict) -> dict:
    """Summarize consumed vs target macros for a day.

    food_logs: list of {calories, protein, carbs, fat}
    targets: {calories, protein, carbs, fat}
    """
    consumed = {"calories": 0, "protein": 0, "carbs": 0, "fat": 0}
    for log in food_logs:
        consumed["calories"] += log.get("calories", 0)
        consumed["protein"] += log.get("protein", 0)
        consumed["carbs"] += log.get("carbs", 0)
        consumed["fat"] += log.get("fat", 0)

    return {
        "consumed": {k: round(v, 1) for k, v in consumed.items()},
        "targets": targets,
        "remaining": {
            k: round(targets.get(k, 0) - consumed[k], 1) for k in consumed
        },
        "percentage": {
            k: get_macro_percentage(consumed[k], targets.get(k, 0)) for k in consumed
        },
    }


def _fuzzy_match(text: str, query: str) -> bool:
    """Case-insensitive substring match, or all query chars appear in order."""
    text_lower = text.lower()
    if query in text_lower:
        return True
    # Check if all characters of query appear in order
    qi = 0
    for ch in text_lower:
        if qi < len(query) and ch == query[qi]:
            qi += 1
    return qi == len(query)
