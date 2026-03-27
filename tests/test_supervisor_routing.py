"""Test that the supervisor correctly parses routing decisions."""
from backend.agents.supervisor import _parse_supervisor_response


def test_route_to_workout():
    content = '{"route": "workout", "response": "", "context": "user wants chest exercises"}'
    route, response, context = _parse_supervisor_response(content)
    assert route == "workout"
    assert context == "user wants chest exercises"


def test_route_to_nutrition():
    content = '{"route": "nutrition", "response": "", "context": "asking about protein in dal"}'
    route, response, context = _parse_supervisor_response(content)
    assert route == "nutrition"


def test_route_to_recovery():
    content = '{"route": "recovery", "response": "", "context": "slept 4 hours"}'
    route, response, context = _parse_supervisor_response(content)
    assert route == "recovery"


def test_direct_response():
    content = '{"route": "RESPOND", "response": "Hello! How can I help you today?", "context": ""}'
    route, response, context = _parse_supervisor_response(content)
    assert route == "RESPOND"
    assert "Hello" in response


def test_markdown_json_block():
    content = '```json\n{"route": "workout", "response": "", "context": "leg day"}\n```'
    route, response, context = _parse_supervisor_response(content)
    assert route == "workout"
    assert context == "leg day"


def test_invalid_json_fallback():
    content = "I'm not sure what you mean, could you clarify?"
    route, response, context = _parse_supervisor_response(content)
    assert route == "RESPOND"
    assert "clarify" in response


def test_invalid_route_fallback():
    content = '{"route": "invalid_agent", "response": "Some response", "context": ""}'
    route, response, context = _parse_supervisor_response(content)
    assert route == "RESPOND"


def test_macro_calculation():
    """Test that Mifflin-St Jeor calculation works correctly."""
    from backend.api.profile import _calculate_targets

    # 25-year-old male, 75kg, 175cm, moderate activity, build muscle
    targets = _calculate_targets("male", 25, 75.0, 175.0, "moderate", "build_muscle")

    assert targets["target_calories"] > 0
    assert targets["target_protein"] == int(75 * 1.8)  # 135g
    assert targets["target_carbs"] > 0
    assert targets["target_fat"] > 0

    # Lose fat should have fewer calories than build muscle
    cut_targets = _calculate_targets("male", 25, 75.0, 175.0, "moderate", "lose_fat")
    assert cut_targets["target_calories"] < targets["target_calories"]


def test_female_macro_calculation():
    """Test female BMR uses correct formula."""
    from backend.api.profile import _calculate_targets

    targets = _calculate_targets("female", 28, 60.0, 162.0, "moderate", "stay_fit")
    assert targets["target_calories"] > 0
    assert targets["target_protein"] == int(60 * 1.8)  # 108g
