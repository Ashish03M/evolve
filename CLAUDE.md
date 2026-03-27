# Fitter Agents

AI-powered multi-agent fitness platform with Supervisor + Workout/Nutrition/Recovery specialist agents.

## Quick Start

```bash
# Start infrastructure
docker compose up -d

# Copy env file and add your keys
cp .env.example .env

# Install deps
uv sync --extra dev

# Run server
uv run uvicorn main:app --reload

# Run tests
uv run pytest tests/ -v
```

## Architecture

- **Backend**: FastAPI + LangGraph + Groq (llama-3.3-70b-versatile)
- **Database**: PostgreSQL (SQLAlchemy async)
- **Vector Store**: FAISS (for RAG knowledge base)
- **Auth**: JWT + bcrypt
- **Frontend**: React + Vite + Tailwind (TBD)

## Agent Graph

```
User → Supervisor → [Workout | Nutrition | Recovery] → Response
```

Supervisor classifies intent and routes to the correct specialist agent. Multi-domain queries are handled sequentially (Recovery → Workout → Nutrition).

## Key Files

- `backend/agents/supervisor.py` — LangGraph StateGraph + routing logic
- `backend/agents/state.py` — FitterState shared across agents
- `backend/agents/prompts.py` — All system prompts
- `backend/db/models.py` — SQLAlchemy ORM models
- `backend/api/chat.py` — WebSocket chat endpoint
- `backend/api/profile.py` — User profile + onboarding + macro calculation
- `backend/auth/router.py` — Register/Login/JWT

## API Endpoints

- `POST /api/auth/register` — Create account
- `POST /api/auth/login` — Get JWT token
- `GET /api/auth/me` — Current user
- `POST /api/profile/onboard` — Quick onboarding (goal + stats → targets)
- `GET /api/profile/` — Get profile
- `PUT /api/profile/` — Update profile
- `POST /api/feedback/` — Submit agent feedback (thumbs up/down)
- `WS /api/ws/chat` — Streaming agent chat
- `GET /api/health` — Health check
