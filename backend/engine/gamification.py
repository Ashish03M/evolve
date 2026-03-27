"""Deterministic gamification engine.

Streaks, XP, levels, badges, and challenges.
No LLM or API required.
"""

from __future__ import annotations

from datetime import datetime, timedelta


# ---------------------------------------------------------------------------
# XP System
# ---------------------------------------------------------------------------

# XP awards for different actions
XP_AWARDS = {
    "log_workout": 50,
    "log_food": 10,
    "log_sleep": 15,
    "hit_calorie_target": 30,
    "hit_protein_target": 25,
    "hit_all_macros": 40,
    "complete_challenge": 100,
    "personal_record": 75,
    "streak_milestone_7": 150,
    "streak_milestone_30": 500,
    "streak_milestone_100": 2000,
    "first_workout": 100,
    "first_food_log": 50,
    "onboarding_complete": 200,
}


# ---------------------------------------------------------------------------
# Levels
# ---------------------------------------------------------------------------

LEVELS = [
    {"level": 1, "name": "Beginner", "min_xp": 0},
    {"level": 2, "name": "Novice", "min_xp": 500},
    {"level": 3, "name": "Regular", "min_xp": 1500},
    {"level": 4, "name": "Intermediate", "min_xp": 3500},
    {"level": 5, "name": "Committed", "min_xp": 7000},
    {"level": 6, "name": "Advanced", "min_xp": 12000},
    {"level": 7, "name": "Dedicated", "min_xp": 20000},
    {"level": 8, "name": "Expert", "min_xp": 32000},
    {"level": 9, "name": "Elite", "min_xp": 50000},
    {"level": 10, "name": "Legend", "min_xp": 80000},
]


def calculate_level(total_xp: int) -> dict:
    """Determine user level from total XP.

    Returns level info + progress to next level.
    """
    current = LEVELS[0]
    for lvl in LEVELS:
        if total_xp >= lvl["min_xp"]:
            current = lvl
        else:
            break

    # Find next level
    idx = current["level"] - 1
    if idx + 1 < len(LEVELS):
        next_lvl = LEVELS[idx + 1]
        xp_in_level = total_xp - current["min_xp"]
        xp_needed = next_lvl["min_xp"] - current["min_xp"]
        progress_pct = round((xp_in_level / xp_needed) * 100, 1) if xp_needed > 0 else 100
    else:
        next_lvl = None
        progress_pct = 100.0

    return {
        "level": current["level"],
        "name": current["name"],
        "total_xp": total_xp,
        "xp_to_next": (next_lvl["min_xp"] - total_xp) if next_lvl else 0,
        "progress_pct": min(progress_pct, 100.0),
        "next_level_name": next_lvl["name"] if next_lvl else None,
    }


def award_xp(action: str, multiplier: float = 1.0) -> dict:
    """Calculate XP for an action.

    multiplier: streak bonus (e.g., 1.5x for 7-day streak).
    """
    base_xp = XP_AWARDS.get(action, 0)
    total = round(base_xp * multiplier)
    return {
        "action": action,
        "base_xp": base_xp,
        "multiplier": multiplier,
        "xp_earned": total,
    }


# ---------------------------------------------------------------------------
# Streaks
# ---------------------------------------------------------------------------

def calculate_streak(activity_dates: list[datetime]) -> dict:
    """Calculate current streak and longest streak from a list of activity dates.

    activity_dates: list of datetimes when user was active (one per day max).
    Returns current_streak, longest_streak, streak_tier, xp_multiplier.
    """
    if not activity_dates:
        return {
            "current_streak": 0,
            "longest_streak": 0,
            "streak_tier": "none",
            "xp_multiplier": 1.0,
        }

    # Normalize to dates and deduplicate
    dates = sorted(set(d.date() if isinstance(d, datetime) else d for d in activity_dates))

    # Calculate current streak (counting back from most recent)
    today = datetime.utcnow().date()
    current = 0

    # Check if the most recent activity is today or yesterday
    if dates[-1] >= today - timedelta(days=1):
        current = 1
        for i in range(len(dates) - 2, -1, -1):
            if dates[i] >= dates[i + 1] - timedelta(days=1):
                current += 1
            else:
                break
    # else: streak is broken (last activity was 2+ days ago)

    # Calculate longest streak
    longest = 1 if dates else 0
    run = 1
    for i in range(1, len(dates)):
        if dates[i] == dates[i - 1] + timedelta(days=1):
            run += 1
            longest = max(longest, run)
        else:
            run = 1

    # Streak tiers with XP multipliers
    if current >= 100:
        tier, mult = "legendary", 2.0
    elif current >= 30:
        tier, mult = "gold", 1.5
    elif current >= 14:
        tier, mult = "silver", 1.3
    elif current >= 7:
        tier, mult = "bronze", 1.2
    elif current >= 3:
        tier, mult = "starter", 1.1
    else:
        tier, mult = "none", 1.0

    return {
        "current_streak": current,
        "longest_streak": longest,
        "streak_tier": tier,
        "xp_multiplier": mult,
    }


def check_streak_milestone(current_streak: int) -> dict | None:
    """Check if current streak hits a milestone worth bonus XP."""
    milestones = {
        7: ("streak_milestone_7", "1 Week Streak!"),
        30: ("streak_milestone_30", "30-Day Streak!"),
        100: ("streak_milestone_100", "100-Day Streak! Legendary!"),
    }
    if current_streak in milestones:
        action, label = milestones[current_streak]
        return {"milestone": current_streak, "label": label, "xp_action": action}
    return None


# ---------------------------------------------------------------------------
# Badges / Achievements
# ---------------------------------------------------------------------------

BADGES = [
    # Getting Started
    {"id": "first_workout", "name": "First Rep", "description": "Log your first workout", "category": "milestone", "icon": "dumbbell"},
    {"id": "first_food_log", "name": "First Bite", "description": "Log your first meal", "category": "milestone", "icon": "utensils"},
    {"id": "onboarding_done", "name": "Ready to Go", "description": "Complete onboarding", "category": "milestone", "icon": "rocket"},

    # Consistency
    {"id": "streak_3", "name": "Getting Started", "description": "3-day activity streak", "category": "streak", "icon": "fire"},
    {"id": "streak_7", "name": "Week Warrior", "description": "7-day activity streak", "category": "streak", "icon": "fire"},
    {"id": "streak_14", "name": "Two-Week Titan", "description": "14-day activity streak", "category": "streak", "icon": "fire"},
    {"id": "streak_30", "name": "Monthly Machine", "description": "30-day activity streak", "category": "streak", "icon": "fire"},
    {"id": "streak_100", "name": "Centurion", "description": "100-day activity streak", "category": "streak", "icon": "trophy"},

    # Workout Volume
    {"id": "workouts_10", "name": "Gym Regular", "description": "Complete 10 workouts", "category": "volume", "icon": "medal"},
    {"id": "workouts_50", "name": "Iron Addict", "description": "Complete 50 workouts", "category": "volume", "icon": "medal"},
    {"id": "workouts_100", "name": "Century Club", "description": "Complete 100 workouts", "category": "volume", "icon": "crown"},

    # PRs
    {"id": "first_pr", "name": "Record Breaker", "description": "Set your first personal record", "category": "pr", "icon": "star"},
    {"id": "pr_5", "name": "PR Hunter", "description": "Set 5 personal records", "category": "pr", "icon": "star"},
    {"id": "pr_25", "name": "PR Machine", "description": "Set 25 personal records", "category": "pr", "icon": "star"},

    # Nutrition
    {"id": "food_logs_7_days", "name": "Meal Tracker", "description": "Log meals for 7 consecutive days", "category": "nutrition", "icon": "apple"},
    {"id": "protein_target_7", "name": "Protein Pro", "description": "Hit protein target 7 days in a row", "category": "nutrition", "icon": "target"},
    {"id": "calorie_target_7", "name": "Calorie Counter", "description": "Hit calorie target 7 days in a row", "category": "nutrition", "icon": "target"},

    # Recovery
    {"id": "rest_day_taken", "name": "Smart Recovery", "description": "Take a rest day when fatigue was high", "category": "recovery", "icon": "bed"},
    {"id": "sleep_8h_7days", "name": "Sleep Champion", "description": "Log 8+ hours of sleep for 7 days straight", "category": "recovery", "icon": "moon"},

    # Level Milestones
    {"id": "level_5", "name": "Committed", "description": "Reach level 5", "category": "level", "icon": "arrow-up"},
    {"id": "level_10", "name": "Legend", "description": "Reach level 10", "category": "level", "icon": "crown"},

    # Special
    {"id": "all_muscle_groups", "name": "Well Rounded", "description": "Train all 6 muscle groups in one week", "category": "special", "icon": "circle"},
    {"id": "macro_perfectionist", "name": "Macro Perfectionist", "description": "Hit all 3 macro targets within 5% for a day", "category": "special", "icon": "bullseye"},
]

_BADGES_BY_ID = {b["id"]: b for b in BADGES}


def check_badges(user_stats: dict) -> list[dict]:
    """Check which badges a user has earned based on their stats.

    user_stats: {
        total_workouts: int,
        total_food_logs: int,
        total_prs: int,
        current_streak: int,
        longest_streak: int,
        level: int,
        onboarding_complete: bool,
        consecutive_food_log_days: int,
        consecutive_protein_target_days: int,
        consecutive_calorie_target_days: int,
        consecutive_sleep_8h_days: int,
        rest_day_when_fatigued: bool,
        muscle_groups_this_week: list[str],
        hit_all_macros_today: bool,
        earned_badges: list[str],  # already earned badge IDs
    }

    Returns list of newly earned badges.
    """
    earned = set(user_stats.get("earned_badges", []))
    newly_earned = []

    conditions = {
        # Milestones
        "first_workout": user_stats.get("total_workouts", 0) >= 1,
        "first_food_log": user_stats.get("total_food_logs", 0) >= 1,
        "onboarding_done": user_stats.get("onboarding_complete", False),

        # Streaks
        "streak_3": user_stats.get("longest_streak", 0) >= 3,
        "streak_7": user_stats.get("longest_streak", 0) >= 7,
        "streak_14": user_stats.get("longest_streak", 0) >= 14,
        "streak_30": user_stats.get("longest_streak", 0) >= 30,
        "streak_100": user_stats.get("longest_streak", 0) >= 100,

        # Volume
        "workouts_10": user_stats.get("total_workouts", 0) >= 10,
        "workouts_50": user_stats.get("total_workouts", 0) >= 50,
        "workouts_100": user_stats.get("total_workouts", 0) >= 100,

        # PRs
        "first_pr": user_stats.get("total_prs", 0) >= 1,
        "pr_5": user_stats.get("total_prs", 0) >= 5,
        "pr_25": user_stats.get("total_prs", 0) >= 25,

        # Nutrition
        "food_logs_7_days": user_stats.get("consecutive_food_log_days", 0) >= 7,
        "protein_target_7": user_stats.get("consecutive_protein_target_days", 0) >= 7,
        "calorie_target_7": user_stats.get("consecutive_calorie_target_days", 0) >= 7,

        # Recovery
        "rest_day_taken": user_stats.get("rest_day_when_fatigued", False),
        "sleep_8h_7days": user_stats.get("consecutive_sleep_8h_days", 0) >= 7,

        # Level
        "level_5": user_stats.get("level", 1) >= 5,
        "level_10": user_stats.get("level", 1) >= 10,

        # Special
        "all_muscle_groups": len(set(user_stats.get("muscle_groups_this_week", []))) >= 6,
        "macro_perfectionist": user_stats.get("hit_all_macros_today", False),
    }

    for badge_id, condition in conditions.items():
        if condition and badge_id not in earned:
            badge = _BADGES_BY_ID.get(badge_id)
            if badge:
                newly_earned.append(badge)

    return newly_earned


def get_all_badges(earned_ids: list[str] | None = None) -> list[dict]:
    """Get all badges with earned/locked status."""
    earned = set(earned_ids or [])
    result = []
    for badge in BADGES:
        result.append({
            **badge,
            "earned": badge["id"] in earned,
        })
    return result


# ---------------------------------------------------------------------------
# Weekly Challenges
# ---------------------------------------------------------------------------

CHALLENGE_TEMPLATES = [
    {
        "id": "log_meals_7",
        "name": "Full Tracker",
        "description": "Log at least one meal every day this week",
        "target": 7,
        "unit": "days",
        "xp_reward": 150,
    },
    {
        "id": "protein_5_days",
        "name": "Protein Power",
        "description": "Hit your protein target 5 days this week",
        "target": 5,
        "unit": "days",
        "xp_reward": 125,
    },
    {
        "id": "workouts_4",
        "name": "Quad Squad",
        "description": "Complete 4 workouts this week",
        "target": 4,
        "unit": "workouts",
        "xp_reward": 200,
    },
    {
        "id": "all_muscles",
        "name": "Full Body Week",
        "description": "Train all 6 muscle groups this week",
        "target": 6,
        "unit": "muscle groups",
        "xp_reward": 175,
    },
    {
        "id": "sleep_well_5",
        "name": "Sleep Well",
        "description": "Log 7+ hours of sleep for 5 days this week",
        "target": 5,
        "unit": "days",
        "xp_reward": 100,
    },
    {
        "id": "calorie_target_5",
        "name": "Calorie Consistent",
        "description": "Stay within 10% of calorie target for 5 days",
        "target": 5,
        "unit": "days",
        "xp_reward": 150,
    },
]


def get_weekly_challenges(week_number: int = 0, count: int = 3) -> list[dict]:
    """Get challenges for the current week.

    Rotates through templates based on week number for variety.
    """
    n = len(CHALLENGE_TEMPLATES)
    start = (week_number * count) % n
    selected = []
    for i in range(count):
        idx = (start + i) % n
        selected.append({
            **CHALLENGE_TEMPLATES[idx],
            "progress": 0,
            "completed": False,
        })
    return selected


def update_challenge_progress(challenge: dict, current_progress: int) -> dict:
    """Update a challenge's progress."""
    challenge["progress"] = min(current_progress, challenge["target"])
    challenge["completed"] = challenge["progress"] >= challenge["target"]
    return challenge


# ---------------------------------------------------------------------------
# User Summary (Dashboard Data)
# ---------------------------------------------------------------------------

def get_gamification_summary(
    total_xp: int,
    activity_dates: list[datetime],
    earned_badge_ids: list[str],
    week_number: int = 0,
) -> dict:
    """Get complete gamification summary for dashboard display."""
    level_info = calculate_level(total_xp)
    streak_info = calculate_streak(activity_dates)
    milestone = check_streak_milestone(streak_info["current_streak"])

    return {
        "level": level_info,
        "streak": streak_info,
        "streak_milestone": milestone,
        "badges_earned": len(earned_badge_ids),
        "badges_total": len(BADGES),
        "weekly_challenges": get_weekly_challenges(week_number),
    }
