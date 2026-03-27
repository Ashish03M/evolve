import traceback
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, RedirectResponse

from backend.db.database import Base, engine
import backend.db.models  # noqa: F401 — register all models for create_all


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables on startup (dev only — use Alembic migrations in prod)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield


app = FastAPI(
    title="Fitter Agents",
    description="AI-powered multi-agent fitness platform",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
from backend.api.chat import router as chat_router
from backend.api.feedback import router as feedback_router
from backend.api.gamification import router as gamification_router
from backend.api.nutrition import router as nutrition_router
from backend.api.profile import router as profile_router
from backend.api.recovery import router as recovery_router
from backend.api.workout import router as workout_router
from backend.auth.router import router as auth_router

app.include_router(auth_router, prefix="/api")
app.include_router(profile_router, prefix="/api")
app.include_router(feedback_router, prefix="/api")
app.include_router(chat_router, prefix="/api")
app.include_router(workout_router, prefix="/api")
app.include_router(nutrition_router, prefix="/api")
app.include_router(recovery_router, prefix="/api")
app.include_router(gamification_router, prefix="/api")


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    traceback.print_exc()
    return JSONResponse(status_code=500, content={"detail": str(exc)})


@app.get("/")
async def root():
    return RedirectResponse(url="/docs")


@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "fitter-agents"}
