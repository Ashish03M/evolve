"""Tests for the deterministic nutrition engine."""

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


# ---------------------------------------------------------------------------
# BMR / TDEE
# ---------------------------------------------------------------------------

def test_bmr_male():
    bmr = calculate_bmr("male", 70, 175, 25)
    # Mifflin-St Jeor: 10*70 + 6.25*175 - 5*25 + 5 = 700 + 1093.75 - 125 + 5 = 1673.75
    assert bmr == 1673.75


def test_bmr_female():
    bmr = calculate_bmr("female", 60, 165, 25)
    # 10*60 + 6.25*165 - 5*25 - 161 = 600 + 1031.25 - 125 - 161 = 1345.25
    assert bmr == 1345.25


def test_tdee_multipliers():
    bmr = 1500
    assert calculate_tdee(bmr, "sedentary") == round(bmr * 1.2)
    assert calculate_tdee(bmr, "moderate") == round(bmr * 1.55)
    assert calculate_tdee(bmr, "very_active") == round(bmr * 1.9)


# ---------------------------------------------------------------------------
# Macro Targets
# ---------------------------------------------------------------------------

def test_macro_targets_build_muscle():
    targets = calculate_macro_targets("male", 70, 175, 25, "moderate", "build_muscle")
    assert targets["calories"] > 0
    assert targets["protein"] > 0
    assert targets["carbs"] > 0
    assert targets["fat"] > 0
    # Surplus for building muscle (10% over TDEE)
    bmr = calculate_bmr("male", 70, 175, 25)
    tdee = calculate_tdee(bmr, "moderate")
    assert targets["calories"] > tdee


def test_macro_targets_lose_fat():
    targets = calculate_macro_targets("male", 70, 175, 25, "moderate", "lose_fat")
    bmr = calculate_bmr("male", 70, 175, 25)
    tdee = calculate_tdee(bmr, "moderate")
    assert targets["calories"] < tdee


def test_macro_targets_maintain():
    targets = calculate_macro_targets("male", 70, 175, 25, "moderate", "maintain")
    bmr = calculate_bmr("male", 70, 175, 25)
    tdee = calculate_tdee(bmr, "moderate")
    assert targets["calories"] == tdee


# ---------------------------------------------------------------------------
# BMI
# ---------------------------------------------------------------------------

def test_bmi_normal():
    result = calculate_bmi(70, 175)
    assert result["bmi"] == round(70 / (1.75 ** 2), 1)
    assert result["category"] == "normal"


def test_bmi_underweight():
    result = calculate_bmi(45, 175)
    assert result["category"] == "underweight"


def test_bmi_obese():
    result = calculate_bmi(110, 170)
    assert result["category"] == "obese"


# ---------------------------------------------------------------------------
# Food Search
# ---------------------------------------------------------------------------

def test_search_paneer():
    results = search_food("paneer")
    assert len(results) > 0
    assert any("paneer" in r["name"].lower() for r in results)


def test_search_dal():
    results = search_food("dal")
    assert len(results) > 0


def test_search_veg_filter():
    results = search_food("", diet_preference="veg", limit=50)
    # All results should be veg-compatible
    assert len(results) > 0
    for r in results:
        assert r["diet_type"] in ("veg", "vegan")


def test_search_nonexistent():
    results = search_food("xyznonexistent")
    assert len(results) == 0


def test_search_hindi_name():
    results = search_food("चावल")  # Hindi for rice
    assert isinstance(results, list)


# ---------------------------------------------------------------------------
# Food by ID
# ---------------------------------------------------------------------------

def test_get_food_by_id():
    # ID 1 = Roti
    item = get_food_by_id(1)
    assert item is not None
    assert item["id"] == 1
    assert "roti" in item["name"].lower()


def test_get_food_invalid_id():
    item = get_food_by_id(99999)
    assert item is None


# ---------------------------------------------------------------------------
# Food Log Macros
# ---------------------------------------------------------------------------

def test_food_log_macros():
    macros = calculate_food_log_macros(40, 2.0)  # 2 boiled eggs
    assert macros is not None
    assert macros["calories"] > 0
    assert macros["servings"] == 2.0


def test_food_log_invalid_id():
    macros = calculate_food_log_macros(99999, 1.0)
    assert macros is None


# ---------------------------------------------------------------------------
# Daily Macro Summary
# ---------------------------------------------------------------------------

def test_daily_summary():
    food_logs = [
        {"calories": 400, "protein": 20, "carbs": 50, "fat": 15},
        {"calories": 300, "protein": 25, "carbs": 30, "fat": 10},
    ]
    targets = {"calories": 2000, "protein": 120, "carbs": 250, "fat": 65}
    summary = summarize_daily_macros(food_logs, targets)
    assert summary["consumed"]["calories"] == 700
    assert summary["consumed"]["protein"] == 45
    assert summary["remaining"]["calories"] == 1300
    assert "percentage" in summary


# ---------------------------------------------------------------------------
# Macro Percentage
# ---------------------------------------------------------------------------

def test_macro_percentage():
    result = get_macro_percentage(80, 100)
    assert result == 80


def test_macro_percentage_over():
    result = get_macro_percentage(150, 100)
    assert result == 100  # capped


def test_macro_percentage_zero_target():
    result = get_macro_percentage(50, 0)
    assert result == 0
