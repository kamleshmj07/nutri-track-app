from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401 — registers all ORM models with Base.metadata
from app.config import settings
from app.database import init_db
from app.llm_factory import get_chat_model, get_embeddings
from app.routers import auth, foods, meals, nutrition, users


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    await init_db()
    app.state.llm = get_chat_model(settings)
    app.state.embeddings = get_embeddings(settings)
    yield


app = FastAPI(title="NutriTrack API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(users.router, prefix="/api/users", tags=["users"])
app.include_router(meals.router, prefix="/api/meals", tags=["meals"])
app.include_router(foods.router, prefix="/api/foods", tags=["foods"])
app.include_router(nutrition.router, prefix="/api/nutrition", tags=["nutrition"])


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
