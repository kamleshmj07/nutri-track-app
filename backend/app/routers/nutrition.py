from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.nutrition import DailyNutritionResponse, WeeklyNutritionResponse
from app.services.nutrition import get_daily_nutrition, get_today_nutrition, get_weekly_nutrition

router = APIRouter()


@router.get("/today", response_model=DailyNutritionResponse)
async def today(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> DailyNutritionResponse:
    return await get_today_nutrition(current_user, db)


@router.get("/daily", response_model=DailyNutritionResponse)
async def daily(
    nutrition_date: date,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> DailyNutritionResponse:
    return await get_daily_nutrition(nutrition_date, current_user, db)


@router.get("/weekly", response_model=WeeklyNutritionResponse)
async def weekly(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> WeeklyNutritionResponse:
    return await get_weekly_nutrition(current_user, db)
