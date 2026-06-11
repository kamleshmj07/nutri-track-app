from datetime import date, datetime, timedelta, timezone
from typing import Optional

from sqlalchemy import cast, select
from sqlalchemy import Date as SADate
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.daily import DailyNutrition
from app.models.meal import MealLog
from app.models.user import User
from app.schemas.nutrition import DailyNutritionResponse, WeeklyNutritionResponse


async def aggregate_daily(nutrition_date: date, user_id: int, db: AsyncSession) -> DailyNutrition:
    """Recalculate daily totals from meal logs and upsert into daily_nutrition."""
    result = await db.execute(
        select(MealLog)
        .where(
            MealLog.user_id == user_id,
            cast(MealLog.logged_at, SADate) == nutrition_date,
        )
        .options(selectinload(MealLog.items))
    )
    meals = result.scalars().all()

    totals = {"calories": 0.0, "protein_g": 0.0, "carbs_g": 0.0, "fat_g": 0.0, "fiber_g": 0.0}
    for meal in meals:
        for item in meal.items:
            totals["calories"] += item.calories
            totals["protein_g"] += item.protein_g
            totals["carbs_g"] += item.carbs_g
            totals["fat_g"] += item.fat_g
            totals["fiber_g"] += item.fiber_g or 0.0

    daily = await db.scalar(
        select(DailyNutrition).where(
            DailyNutrition.user_id == user_id,
            DailyNutrition.date == nutrition_date,
        )
    )
    if daily is None:
        daily = DailyNutrition(user_id=user_id, date=nutrition_date)
        db.add(daily)

    daily.total_calories = totals["calories"]
    daily.total_protein_g = totals["protein_g"]
    daily.total_carbs_g = totals["carbs_g"]
    daily.total_fat_g = totals["fat_g"]
    daily.total_fiber_g = totals["fiber_g"]

    await db.commit()
    await db.refresh(daily)
    return daily


def _build_response(daily: DailyNutrition, target: Optional[int]) -> DailyNutritionResponse:
    remaining = (target - daily.total_calories) if target is not None else None
    return DailyNutritionResponse(
        date=daily.date,
        total_calories=daily.total_calories,
        total_protein_g=daily.total_protein_g,
        total_carbs_g=daily.total_carbs_g,
        total_fat_g=daily.total_fat_g,
        total_fiber_g=daily.total_fiber_g,
        calorie_target=target,
        calorie_remaining=remaining,
    )


async def get_today_nutrition(user: User, db: AsyncSession) -> DailyNutritionResponse:
    today = datetime.now(timezone.utc).date()
    daily = await aggregate_daily(today, user.id, db)
    return _build_response(daily, user.daily_calorie_target)


async def get_daily_nutrition(
    nutrition_date: date, user: User, db: AsyncSession
) -> DailyNutritionResponse:
    daily = await aggregate_daily(nutrition_date, user.id, db)
    return _build_response(daily, user.daily_calorie_target)


async def get_weekly_nutrition(user: User, db: AsyncSession) -> WeeklyNutritionResponse:
    today = datetime.now(timezone.utc).date()
    days: list[DailyNutritionResponse] = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        daily = await aggregate_daily(day, user.id, db)
        days.append(_build_response(daily, user.daily_calorie_target))

    count = len(days)
    return WeeklyNutritionResponse(
        days=days,
        average_calories=sum(d.total_calories for d in days) / count,
        average_protein_g=sum(d.total_protein_g for d in days) / count,
        average_carbs_g=sum(d.total_carbs_g for d in days) / count,
        average_fat_g=sum(d.total_fat_g for d in days) / count,
    )
