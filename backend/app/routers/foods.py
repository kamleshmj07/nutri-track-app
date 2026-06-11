from typing import Annotated

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_current_user, get_db
from app.models.food import FoodItem
from app.models.user import User
from app.schemas.food import FoodItemResponse, FoodSearchRequest
from app.services.food_lookup import search_foods

router = APIRouter()


@router.post("/search", response_model=list[FoodItemResponse])
async def search(
    body: FoodSearchRequest,
    request: Request,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[FoodItem]:
    return await search_foods(body.query, body.limit, request.app.state.embeddings, db)
