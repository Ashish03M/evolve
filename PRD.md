# Fitter Agents — Product Requirements Document (PRD)

## Context

The fitness app market is fragmented — users juggle MyFitnessPal for food, Strong for workouts, Whoop for recovery, and YouTube for guidance. No existing product is AI-first and treats fitness holistically. "Fitter Agents" is a market-ready, one-stop AI fitness platform using a multi-agent architecture where specialized agents collaborate through a Supervisor to deliver personalized, context-aware fitness guidance.

This builds on learnings from three existing projects:
- **simple_fit_agent** — proved that even a raw ReAct loop with deterministic tools creates better experiences than static templates
- **fitness_agent_langchain** — proved LangGraph + RAG works for fitness coaching, but a single agent hitting quality ceilings with a 67-line system prompt
- **fitbasics** — validated Indian food database needs (IFCT-sourced, 94+ items, Hindi names, regional tags)

---

## 1. Product Vision

**One-stop AI fitness platform** for fitness enthusiasts who can't afford a personal trainer but want expert-level workout, nutrition, and recovery guidance — all in one place, powered by specialized AI agents.

### Target Persona: "Fitness-Curious Arjun"
- **Age**: 22-35, urban India (globally applicable)
- **Profile**: Desk job, basic gym/home workout access, wants to get fitter but lacks direction
- **Budget**: Rs. 299-499/month for an AI coach (can't afford Rs. 3,000-8,000/month trainer)
- **Pain points**: Doesn't know what to train today, can't figure macros for Indian food, quits programs by week 3, conflicting advice everywhere

### Product Principles
1. **AI-first, not AI-added-on** — the agent IS the product
2. **Specialist depth > generalist breadth** — 3 focused agents beat 1 jack-of-all-trades
3. **Human-in-the-loop** — AI recommends, humans verify; users can flag, override, or escalate any agent recommendation
4. **Conversation + Dashboard** — chat for guidance, dashboard for tracking
5. **Indian-first, globally applicable** — IFCT food database as foundation
6. **Evidence-based** — RAG knowledge base first, LLM fallback

---

## 2. Competitive Landscape

The AI fitness app market is projected to exceed $23.98 billion by 2026, growing toward $46 billion by 2034. Here's where the major players stand and where Fitter Agents wins.

### Global Competitors

| App | Strength | Weakness | Our Advantage |
|-----|----------|----------|---------------|
| **Fitbod** | #1 AI workout app — sophisticated ML for progressive overload, 1000+ exercises, equipment-aware | Workout-only (no nutrition, no recovery). $12.99/mo. No Indian food data. | We're a one-stop platform: workout + nutrition + recovery in one AI system |
| **MyFitnessPal** | 250M+ downloads, massive food DB (14M+ foods) | 70% user-generated = inaccurate data. 41% error on Indian homemade meals. Core features paywalled ($80/yr). No AI coaching. | IFCT-verified Indian food DB. Free core features. AI-first, not database-first |
| **Freeletics** | Strong bodyweight AI training, no equipment needed | No nutrition tracking. No Indian food support. European-focused. | Full-stack fitness (not just bodyweight). Indian-first food intelligence |
| **Hevy / Strong** | Excellent workout loggers with social features | Pure loggers — no AI guidance, no nutrition, no recovery. Manual everything. | AI generates + adapts plans. Logging feeds back into agent intelligence |
| **Jefit** | 1,400+ exercises with video demos | Dated UI. No AI. No nutrition. Video library is generic, not personalized. | User-uploaded form videos. AI-personalized exercise selection |
| **JuggernautAI** | Elite powerlifting AI from domain experts | Niche (serious lifters only). No nutrition. $35/mo expensive. | Accessible to beginners. Full fitness stack. Affordable |

### Indian Competitors

| App | Strength | Weakness | Our Advantage |
|-----|----------|----------|---------------|
| **HealthifyMe** | India's #1 — 40M+ users, 10,000+ Indian foods, AI coach "Ria", wearable sync | Real value locked behind paid human dietitian model. Free tier is stripped. AI coach is a single chatbot, not specialized agents. | Multi-agent specialization (3 experts > 1 chatbot). Free core with generous limits |
| **Cult.fit** | Holistic (gym + nutrition + meditation), live classes, physical gym network | Hybrid model requires gym access. Expensive subscriptions. AI is secondary to human-led content. | Pure digital, works anywhere. AI-first, not class-first. No gym dependency |
| **GOQii** | Wearable + coach ecosystem, health risk assessment | Hardware-dependent. Coach quality varies. Not AI-native. | Software-only. Consistent AI quality. No hardware purchase needed |

### Where Fitter Agents Wins

1. **Only multi-agent fitness platform** — no competitor uses specialized AI agents that collaborate (Workout + Nutrition + Recovery as domain experts)
2. **AI-first, not AI-added-on** — competitors bolt chatbots onto CRUD apps. We built the agent as the product
3. **Indian food accuracy + global reach** — IFCT-verified data that HealthifyMe/MFP can't match, with architecture ready for any cuisine
4. **Human-in-the-loop safety** — competitors either fully automate (risky) or fully rely on human coaches (expensive). We do AI-recommends, human-approves
5. **Free core logging** — workout logger, nutrition logger, calorie tracker all free. No paywall on the basics
6. **User-contributed form videos** — no competitor lets users upload their own exercise form videos linked to specific exercises

---

## 3. Design Language — Clean & Futuristic

The UI should feel **premium, futuristic, and clean** — like a next-gen fitness command center, not a bland health tracker.

### Visual Identity

- **Dark-first theme** with a rich dark background (deep navy/charcoal, not pure black) — fitness apps feel more premium in dark mode
- **Glassmorphism** for floating cards: frosted glass panels with blur, transparency, and subtle borders over gradient backgrounds. Used for chat bubbles, stat cards, workout cards
- **Accent color system**: Each agent has a signature glow color:
  - Workout Agent → Electric blue (#3B82F6)
  - Nutrition Agent → Emerald green (#10B981)
  - Recovery Agent → Soft purple (#8B5CF6)
  - Supervisor → White/neutral
- **Gradient accents**: Subtle gradient glows behind key metrics (calorie arc, macro bars) for a "holographic" feel
- **Smooth animations**: Framer Motion for page transitions, micro-interactions on buttons/cards, streaming text animation for agent responses

### Component Design

- **Calorie Arc**: Circular ring with gradient fill + glassmorphic center showing remaining calories — the hero element of the dashboard
- **Macro Bars**: Slim, glowing progress bars with animated fill and percentage labels
- **Chat Messages**: Glassmorphic bubbles with a colored left border matching the responding agent's color. Agent avatar/badge in the corner
- **Workout Cards**: Dark cards with subtle depth shadow, exercise name prominent, sets/reps in a compact grid, PR badges glow gold
- **Food Search**: Full-screen overlay with frosted glass background, large search input, results with serving size chips
- **Video Player**: Borderless, edge-to-edge playback with overlay controls (glassmorphic)

### Typography & Spacing

- **Font**: Inter or Geist Sans — clean, modern, highly readable
- **Generous whitespace**: Let the content breathe. No cramped layouts
- **Large stat numbers**: Key metrics (calories, weight, sets) displayed in 2-3x size with light weight font
- **Subtle labels**: Secondary text in muted color, small size

### Responsive & Adaptive

- **Mobile-first responsive**: Designed for phone screens first, scales up to desktop
- **Time-aware UI**: Warmer tones in evening (encourage rest/recovery content), brighter in morning (workout motivation)
- **Skeleton loading states**: Glassmorphic shimmer placeholders while data loads

### Tech: React + Tailwind CSS + Framer Motion
- Tailwind for utility-first dark theme styling
- Framer Motion for animations and transitions
- Recharts with custom dark theme for all charts/graphs
- CSS backdrop-filter for glassmorphism effects

---

## 4. Core Architecture

### Multi-Agent Supervisor Pattern (LangGraph StateGraph)

```
User Message
    │
    ▼
[Supervisor Agent]  ← Routes to specialist, synthesizes responses
    │
    ├──► [Workout Agent]    — exercise selection, program gen, progressive overload
    ├──► [Nutrition Agent]  — meal planning, food search, macro tracking
    ├──► [Recovery Agent]   — sleep analysis, rest days, mobility, injury prevention
    │
    ▼
[Human-in-the-Loop Layer]
    ├── Review & Approve  — user confirms/modifies agent plans before execution
    ├── Flag & Override   — thumbs up/down on any recommendation, free-text correction
    └── Escalation        — agent defers to human when confidence is low or query is medical
    │
    ▼
[Shared Services Layer]
    ├── User Profile Store (PostgreSQL)
    ├── Progress Tracker (PostgreSQL)
    ├── Knowledge Base (RAG: FAISS + HuggingFace embeddings)
    ├── Media Store (exercise form videos — S3/local storage)
    └── Session Memory (LangGraph Checkpointer)
```

### Human-in-the-Loop Design

The system is **AI-recommends, human-decides**. Key touchpoints:

1. **Plan Approval**: When agents generate a workout plan or meal plan, it's presented as a *draft* — user must confirm, modify, or reject before it becomes the active plan
2. **Feedback Loop**: Every agent response has thumbs up/down + optional text correction. Negative feedback is stored and used to improve future recommendations (via prompt context)
3. **Confidence Gating**: If the Supervisor or any specialist agent has low confidence (ambiguous query, medical concern, conflicting signals), it explicitly says "I'm not sure — here's my best guess, but please verify" rather than presenting uncertain advice as fact
4. **Override Capability**: User can override any agent recommendation (e.g., "I know you said rest day, but I want to train — give me a lighter workout"). The agent respects the override while noting the risk
5. **Medical Disclaimer Escalation**: Any query that touches injury, pain, or medical conditions triggers an automatic disclaimer and suggestion to consult a professional — the agent does NOT attempt to diagnose

### Shared State

```python
class FitterState(TypedDict):
    messages: Annotated[list, add_messages]
    current_agent: str  # "supervisor" | "workout" | "nutrition" | "recovery"
    user_profile: Optional[dict]
    recent_progress: Optional[list]
    next_agent: Optional[str]
    agent_scratchpad: dict
    final_response: Optional[str]
```

### Supervisor Agent
- Intent classification → agent routing → response synthesis
- Multi-domain queries (e.g., "slept 5 hours, should I train legs?") → sequential: Recovery → Workout → Nutrition → Synthesize
- Handles onboarding directly

### Workout Agent Tools
| Tool | Description |
|------|-------------|
| `generate_workout_plan()` | LLM-generated plans with goal/equipment/experience constraints (returns as draft for user approval) |
| `get_exercise_info()` | API Ninjas lookup (muscle, difficulty, instructions) + user-uploaded form videos |
| `adjust_workout_for_fatigue()` | Multi-factor adjustment (not just binary 25% reduction) |
| `log_workout_session()` | Store sets with weight/reps, detect PRs, track volume over time |
| `get_workout_history()` | Recent sessions for progressive overload analysis |
| `get_exercise_form_video()` | Retrieve user-uploaded or curated form videos for an exercise |
| `search_workout_knowledge()` | Scoped RAG query |

### Nutrition Agent Tools
| Tool | Description |
|------|-------------|
| `search_food()` | Indian DB first, API Ninjas fallback, diet preference filtering |
| `get_nutrition_info()` | Per-serving macro data |
| `calculate_macro_targets()` | Mifflin-St Jeor + goal adjustment (ported from fitbasics) |
| `log_food()` | Persist food log to PostgreSQL |
| `get_daily_macros()` | Consumed vs target for the day |
| `generate_meal_plan()` | LLM-generated plan using food DB |
| `search_nutrition_knowledge()` | Scoped RAG query |

### Recovery Agent Tools
| Tool | Description |
|------|-------------|
| `assess_fatigue()` | Multi-factor: sleep + training frequency + soreness |
| `recommend_rest_or_train()` | Go/modify/skip decision with reasoning |
| `get_mobility_routine()` | Stretch/mobility sequences for target areas |
| `calculate_training_load()` | Weekly volume/intensity monitoring |
| `log_sleep()` | Daily sleep tracking |
| `search_recovery_knowledge()` | Scoped RAG query |

---

## 5. Dedicated Trackers & Loggers

Beyond the chat-based agent interaction, the app provides standalone tracking surfaces that work independently and feed data back to the agents.

### Workout Logger
- **Log any session**: Select exercises → log sets (weight × reps) → mark complete
- **PR detection**: Automatically highlights when you beat a previous best (per exercise)
- **Progressive overload chart**: Per-exercise volume trend over weeks
- **Timer**: Built-in rest timer between sets
- **History**: Browse past sessions by date, muscle group, or exercise
- **Agent integration**: Workout Agent reads logged data to adapt future plans

### Nutrition Logger
- **Quick food logging**: Search Indian food DB → select serving size → log to meal (breakfast/lunch/dinner/snack)
- **Barcode scan** (Phase 2): Scan packaged food for instant logging
- **Custom food creation**: Add foods not in the database with manual macro entry
- **Meal templates**: Save frequent meals (e.g., "my usual breakfast") for one-tap logging
- **Agent integration**: Nutrition Agent reads daily logs to give real-time advice ("you're 30g short on protein today")

### Calorie & Macro Tracker
- **Daily dashboard**: Calorie arc (consumed vs target), macro bars (protein/carbs/fat)
- **Weekly/monthly trends**: Visualize adherence over time with Recharts
- **Auto-calculated targets**: Based on Mifflin-St Jeor TDEE + goal (cut/bulk/maintain)
- **Deficit/surplus alerts**: Agent proactively warns if consistently over/under target

### Exercise Form Video Library
- **User-uploaded videos**: Users can upload their own form check videos for any exercise
- **Curated video links**: Admin/community can attach reference form videos to exercises
- **Per-exercise attachment**: Videos are linked to specific exercises in the database
- **Storage**: S3-compatible object storage (MinIO for local dev, AWS S3 for prod)
- **Playback**: In-app video player on the exercise detail page
- **Agent integration**: Workout Agent references available form videos when recommending exercises ("Here's the form video for Romanian Deadlifts")

---

## 6. Tech Stack

| Layer | Technology |
|-------|-----------|
| **LLM** | Groq (llama-3.3-70b-versatile) — provider-abstracted for easy switching |
| **Agent Framework** | LangGraph StateGraph (explicit graph, not prebuilt create_react_agent) |
| **Backend** | FastAPI (async), Python 3.11, uv |
| **Frontend** | React + Vite + Tailwind CSS + Framer Motion + Zustand + Recharts |
| **Database** | PostgreSQL (SQLAlchemy async) |
| **Vector Store** | FAISS (MVP) → Chroma with metadata filtering (Phase 2) |
| **Embeddings** | HuggingFace all-MiniLM-L6-v2 (local, free) |
| **Auth** | JWT + bcrypt |
| **Media Storage** | MinIO (local dev), S3-compatible (prod) — exercise form videos |
| **Deployment** | Docker Compose (dev), Railway/Render (prod) |

---

## 7. Project Structure

```
fitter_agents/
├── backend/
│   ├── main.py                     # FastAPI entry point
│   ├── config.py                   # Settings + env vars
│   ├── auth/
│   │   ├── router.py               # /auth/register, /auth/login
│   │   ├── jwt.py                  # Token create/verify
│   │   └── models.py
│   ├── agents/
│   │   ├── supervisor.py           # LangGraph StateGraph + routing
│   │   ├── workout_agent.py
│   │   ├── nutrition_agent.py
│   │   ├── recovery_agent.py
│   │   ├── state.py                # FitterState TypedDict
│   │   └── prompts.py              # All system prompts
│   ├── tools/
│   │   ├── workout_tools.py
│   │   ├── nutrition_tools.py
│   │   ├── recovery_tools.py
│   │   └── shared_tools.py
│   ├── rag/
│   │   ├── ingest.py               # Document ingestion pipeline
│   │   └── retriever.py            # Per-agent scoped retrieval
│   ├── knowledge/
│   │   ├── workout/
│   │   ├── nutrition/
│   │   └── recovery/
│   ├── data/
│   │   ├── indian_foods.py         # Ported from fitbasics
│   │   ├── exercises.py            # Seed exercise data
│   │   └── seed_db.py
│   ├── db/
│   │   ├── database.py             # SQLAlchemy setup
│   │   ├── models.py               # ORM models
│   │   └── migrations/             # Alembic
│   ├── api/
│   │   ├── chat.py                 # WebSocket streaming
│   │   ├── profile.py
│   │   ├── food.py                 # Food search, logging, custom food creation
│   │   ├── workout.py              # Workout session logging, history, PRs
│   │   ├── progress.py             # Weight/body measurement tracking
│   │   ├── media.py                # Video upload/retrieval for exercise forms
│   │   └── feedback.py             # Human-in-the-loop: thumbs up/down, overrides
│   └── storage/
│       └── media.py                # S3/MinIO client for video storage
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── Onboarding.tsx
│       │   ├── Chat.tsx            # Agent conversation with feedback buttons
│       │   ├── Dashboard.tsx       # Calorie arc, macro bars, daily summary
│       │   ├── WorkoutLogger.tsx   # Log sets/reps/weight, rest timer, PR badges
│       │   ├── NutritionLogger.tsx # Food search, meal logging, meal templates
│       │   ├── Progress.tsx        # Weight/macro trend charts
│       │   ├── ExerciseLibrary.tsx # Exercise list with form videos
│       │   └── Profile.tsx
│       ├── components/
│       │   ├── ChatMessage.tsx     # With thumbs up/down + override button
│       │   ├── AgentBadge.tsx
│       │   ├── CalorieArc.tsx      # Daily calorie ring
│       │   ├── MacroBar.tsx        # Protein/carbs/fat progress bars
│       │   ├── FoodSearch.tsx
│       │   ├── WorkoutCard.tsx
│       │   ├── SetLogger.tsx       # Individual set input (weight × reps)
│       │   ├── RestTimer.tsx
│       │   ├── PRBadge.tsx         # Personal record indicator
│       │   ├── VideoPlayer.tsx     # Exercise form video playback
│       │   ├── VideoUpload.tsx     # Upload form videos
│       │   └── ProgressChart.tsx
│       ├── api/                    # HTTP + WebSocket client
│       ├── store/                  # Zustand
│       └── types/
├── docker-compose.yml
└── pyproject.toml
```

---

## 8. Feature Phases

### Phase 1: MVP (Weeks 1-6)

**Sprint 1 (Weeks 1-2): Foundation**
- Monorepo setup, Docker Compose, PostgreSQL, S3/MinIO for media
- FitterState + Supervisor graph with conditional routing to 3 stub agents
- Human-in-the-loop: feedback model (thumbs up/down, overrides) in DB schema
- Prove supervisor routing works with test messages
- FastAPI skeleton with auth endpoints

**Sprint 2 (Weeks 3-4): Specialist Agents + Loggers**
- Workout Agent: generate_workout_plan (draft→approve flow), get_exercise_info, search_workout_knowledge
- Nutrition Agent: search_food (Indian DB), get_nutrition_info (API), calculate_macro_targets
- Recovery Agent: assess_fatigue, recommend_rest_or_train, search_recovery_knowledge
- **Workout Logger**: Log sessions with sets/reps/weight, rest timer, basic history
- **Nutrition Logger**: Food search → serving size → log to meal, daily macro view
- **Calorie Tracker**: CalorieArc + MacroBars on dashboard (consumed vs target)
- Ingest expanded knowledge base (10-15 documents)

**Sprint 3 (Weeks 5-6): Frontend + Integration**
- React app with futuristic glassmorphic dark UI (Tailwind + Framer Motion)
- Onboarding: 60-second value delivery (goal → stats → immediate personalized plan)
- "One Thing Today" dashboard — one clear action on open, CalorieArc, MacroBars
- Chat interface with agent color badges + feedback buttons (thumbs up/down)
- WebSocket streaming for chat
- Exercise form video upload + playback
- Voice input for chat (Web Speech API)
- Smart notifications (behavior-aware, max 3/day)
- Confidence gating: agents show uncertainty + medical disclaimers
- E2E: onboard → see today's plan → chat → approve workout → log workout → log food → view macros → get recovery advice

**MVP Success Criteria:**
- Full onboard → value in 60 seconds → log → track → advise flow
- 90%+ correct supervisor routing
- Accurate Indian food search for common items
- Users can override any agent recommendation
- "One Thing Today" shows a clear action on every app open
- Voice input works for meal logging

### Phase 2: Personalization & Retention (Weeks 7-12)
- **Proactive AI coach**: Morning briefings, missed session nudges, milestone celebrations, churn prediction
- **XP + Gamification**: XP system, levels (Beginner → Elite), weekly challenges, 25+ badges
- Progress tracking with visual charts (weight, macros, volume trends)
- **PR detection & badges**: Auto-detect personal records during workout logging
- Adaptive workout plans (detect stalls, suggest progressive overload)
- Weekly meal plan generation (draft → modify → confirm)
- **Meal templates**: Save frequent meals for one-tap logging
- **WhatsApp/Telegram bot**: Quick logging via message, plan delivery, voice note food logging
- Training load monitoring (flag >10% weekly increase)
- Water tracking
- **Hindi localization**: Hindi UI toggle + Hinglish chat support
- **Offline mode**: PWA with service workers, cached food DB, offline logging with sync
- Email plan export
- Feedback analytics: aggregate thumbs up/down to improve agent quality
- **Micro-learning cards**: Educational tips in dashboard feed

### Phase 3: Advanced Features + Monetization (Weeks 13-24)
- **Barcode scan** for packaged food logging
- Food photo recognition (vision model)
- Wearable integration (Apple Health / Google Fit — real sleep data replaces self-reported)
- **Regional food expansion**: South Indian, Gujarati, Bengali, Punjabi cuisines (500+ foods)
- **Curated form video library**: Community/admin-uploaded reference videos per exercise
- **Community features**: Shared plans, opt-in leaderboards (streak-based), team challenges
- **B2B Corporate Wellness**: Admin dashboard, team challenges, anonymized wellness reports, white-label option
- **Content layer**: Full knowledge base articles browsable by topic, "why this exercise?" explanations
- Premium tiers:
  - **Free**: 5 agent conversations/day, basic food/workout logging, calorie tracker, streaks
  - **Premium** (Rs. 299/mo): Unlimited conversations, meal plans, progressive overload, WhatsApp bot, video uploads, offline mode
  - **Pro** (Rs. 499/mo): All premium + food photo recognition, wearable sync, barcode scan, advanced analytics
  - **Corporate**: Custom pricing per employee/month

---

## 9. Critical Features for Market Leadership

These are the features that separate top 1% fitness apps from the 80% that lose users in 30 days. Research shows most fitness apps fail because of: choice paralysis, no immediate value, weak community, poor communication, and digital fatigue.

### 9.1 Proactive AI Coach (Not Passive Chatbot)

The agent doesn't wait for the user to ask — it **reaches out**:
- **Morning briefing**: "Good morning! Today's plan: Chest + Triceps. You've been hitting PRs this week — let's keep the momentum. Dinner suggestion: Paneer tikka + brown rice (hits your protein target)"
- **Missed session nudge**: "Hey, you skipped yesterday's workout. Want me to reschedule it, or should we swap for a lighter session today?"
- **Churn prediction**: AI detects engagement drop (no logs for 3+ days) and sends a re-engagement message — not generic, but personalized ("Last time you took a break, you came back stronger. Here's a quick 15-min workout to ease back in")
- **Milestone celebrations**: "You just completed your 10th workout! Your bench press is up 12% from when you started"
- Delivery: Push notifications + in-app + optional WhatsApp/Telegram

### 9.2 Smart Notifications (Behavior-Aware)

Not dumb reminders. Contextual, time-aware, personalized:
- **Pre-workout** (30 min before usual gym time): "Ready for legs today? Here's your plan"
- **Post-workout** (after session logged): "Great session! Don't forget to log your post-workout meal"
- **Evening** (if macros not met): "You're 25g short on protein today. Quick fix: a glass of milk + 2 eggs"
- **Streak at risk**: "You've got a 12-day streak going! Log something today to keep it alive"
- **Frequency cap**: Max 3 notifications/day. User controls granularity.

### 9.3 "One Thing Today" — Anti-Choice-Paralysis

The dashboard opens with ONE clear action, not a wall of options:
- "Today's Focus: Push Day — Bench Press, OHP, Tricep Dips" (tap to start)
- Below: macro target, water goal, sleep score
- Everything else is accessible but not competing for attention
- This is the #1 anti-churn feature — users should never open the app and think "what do I do?"

### 9.4 Gamification & Motivation System

Beyond basic streaks — a full progression system:
- **XP system**: Earn XP for logging workouts, meals, hitting macro targets, maintaining streaks
- **Levels**: Beginner → Intermediate → Advanced → Elite (visible progression)
- **Challenges**: Weekly challenges ("Log all 3 meals for 7 days", "Hit 100g protein every day this week")
- **Badges/Achievements**: Collection-based (PR badges, consistency badges, milestone badges — port fitbasics' 8-badge system + expand to 25+)
- **Leaderboards** (Phase 2): Opt-in, streak-based (not weight-based to avoid unhealthy competition)

### 9.5 WhatsApp / Telegram Bot Integration

Critical for Indian market where WhatsApp is the primary digital touchpoint:
- **Quick logging**: Send "2 rotis dal rice" via WhatsApp → Nutrition Agent parses and logs it
- **Plan delivery**: Receive today's workout plan as a WhatsApp message
- **Voice notes**: Send a voice note describing your meal → AI transcribes and logs
- **Nudges & reminders**: Delivered via WhatsApp (higher open rate than push notifications in India)
- Phase 2 feature, but architecturally plan for it from day 1 (message bus / webhook system)

### 9.6 Voice Input

Users should be able to **talk** to the agent, not just type:
- "I ate 2 rotis with dal and a bowl of curd" → auto-parsed into food log
- "Give me a shoulder workout for 45 minutes" → Workout Agent generates plan
- Speech-to-text via Web Speech API (free, browser-native) or Whisper API
- Especially important for logging meals while eating (hands busy)

### 9.7 Offline Mode

Critical for India (inconsistent connectivity in tier 2-3 cities):
- **Food database**: Cached locally (Indian foods DB is small enough)
- **Workout plans**: Downloaded for offline access
- **Logging**: Works offline, syncs when back online
- **Chat**: Requires network (LLM needs API), but shows cached last conversation
- PWA (Progressive Web App) with service workers for offline capability

### 9.8 Localization (Hindi + Regional)

- **Hindi UI**: Toggle between English and Hindi interface
- **Hindi food names**: Already in the IFCT database (name_hindi field)
- **Hinglish chat**: Agents understand and respond in Hinglish naturally ("Aaj leg day hai, bhai!")
- **Regional food support**: South Indian (dosa, idli, sambar), Gujarati (thepla, dhokla), Bengali (machher jhol, mishti doi) — expand food DB by region
- Phase 2, but food DB schema supports it from day 1 (region tags already planned)

### 9.9 Onboarding That Delivers Value in 60 Seconds

Most apps front-load 10 questions before showing anything useful. Our approach:
1. **Step 1** (15 sec): "What's your goal?" (Lose fat / Build muscle / Stay fit) — ONE question
2. **Step 2** (15 sec): Basic stats (age, height, weight) — minimal friction
3. **Step 3** (immediate): Show their personalized daily targets + "Here's today's workout" — **value before asking for more**
4. **Step 4** (optional, later): Diet preference, equipment, experience level — collected progressively, not upfront
- The agent learns preferences from behavior, not interrogation

### 9.10 B2B Corporate Wellness (Phase 3 Monetization)

A single corporate contract = $5,000-$50,000+/year (dwarfs consumer subscriptions):
- **Corporate dashboard**: Admin view of team wellness metrics (anonymized)
- **Team challenges**: Department vs department fitness challenges
- **Wellness reports**: Monthly aggregated health trends for HR
- **Custom branding**: White-label option for enterprises
- **API access**: Integration with corporate HRMS systems

### 9.11 Content & Education Layer

Users don't just want to be told what to do — they want to understand why:
- **"Why this exercise?"**: Every workout recommendation has a tap-to-expand explanation
- **Micro-learning cards**: 30-second educational tips in the dashboard feed ("Did you know: Eating protein within 2 hours post-workout maximizes muscle protein synthesis")
- **Knowledge base articles**: Full-length articles from the RAG knowledge base, browsable by topic
- **Form tips**: Text + video guidance for every exercise in the library

---

## 10. Key Differentiators (Summary)

1. **AI-first architecture** — the agent is the product, not a chatbot tab bolted onto a CRUD app
2. **Multi-agent specialization** — 3 focused experts beat 1 overloaded generalist
3. **Proactive AI coach** — agents reach out with morning briefings, nudges, and churn intervention (not passive chatbot)
4. **Human-in-the-loop safety** — AI recommends, user approves; confidence gating; medical disclaimers
5. **Indian food database accuracy** — IFCT-sourced, Hindi names, regional tags, real serving sizes
6. **"One Thing Today"** — anti-choice-paralysis: users open to one clear action, not a wall of options
7. **WhatsApp/Telegram integration** — quick logging, plan delivery, voice notes (meets users where they are)
8. **Voice input** — talk to log meals, request workouts (critical for hands-busy logging)
9. **Futuristic glassmorphic UI** — dark theme, agent-colored accents, gradient glows, smooth animations
10. **Offline-first for India** — cached food DB, offline logging, PWA with service workers
11. **Exercise form videos** — user-uploaded form check videos linked to exercises
12. **XP + gamification system** — levels, challenges, badges, leaderboards (not just streaks)
13. **RAG-grounded responses** — curated knowledge base first, reduces hallucination
14. **B2B corporate wellness** — white-label, team challenges, admin dashboard (Phase 3 revenue multiplier)

---

## 10. Success Metrics

| Category | Metric | MVP Target | 6-Month Target |
|----------|--------|-----------|----------------|
| **Activation** | Onboarding completion | 70% | 85% |
| **Retention** | Day 7 retention | 20% | 35% |
| **Engagement** | Chat messages/session | 5+ | 8+ |
| **Engagement** | Food logs/day/user | 1.5 | 2.5 |
| **AI Quality** | Supervisor routing accuracy | 90% | 97% |
| **AI Quality** | User satisfaction (thumbs up/down) | 70% positive | 85% positive |
| **Business** | Free → premium conversion | — | 5% |

---

## 11. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Supervisor misroutes queries | Extensive routing test suite, "ask user to clarify" fallback |
| Groq rate limits (free tier) | Response caching, request queuing, provider abstraction |
| Indian food data gaps | API Ninjas fallback, user custom food creation, regional expansion in Phase 3 |
| LLM hallucination in health advice | RAG-first pattern, human-in-the-loop approval, medical disclaimers |
| 80% user churn in 30 days (industry avg) | "One Thing Today" anti-paralysis, proactive nudges, gamification, WhatsApp integration |
| Notification fatigue | Max 3/day cap, behavior-aware timing, user granularity controls |
| Voice input accuracy for Indian accents | Web Speech API + Whisper fallback, food name fuzzy matching |
| Offline sync conflicts | Last-write-wins for simple data, queue-based sync for logs |
| WhatsApp API costs at scale | Start with Telegram (free), add WhatsApp Business API when revenue supports it |

---

## 12. Verification Plan

1. **Unit tests**: Each agent tool tested independently with known inputs/outputs
2. **Integration tests**: Supervisor routing accuracy tested with 50+ categorized test messages
3. **E2E test**: Full flow — register → onboard → chat with each agent → log food → log workout → view dashboard
4. **RAG quality**: Manual audit of retrieval relevance for 20+ queries per knowledge partition
5. **Load test**: Concurrent WebSocket connections to validate streaming performance
