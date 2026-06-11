from datetime import date
from typing import Annotated, Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import cast, select
from sqlalchemy import Date as SADate
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.dependencies import get_current_user, get_db
from app.models.meal import MealLog
from app.models.user import User
from app.schemas.meal import MealLogCreate, MealLogResponse, MealLogUpdate
from app.services.meal_parser import parse_meal

router = APIRouter()


@router.post("/", response_model=MealLogResponse, status_code=status.HTTP_201_CREATED)
async def log_meal(
    body: MealLogCreate,
    request: Request,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> MealLog:
    return await parse_meal(body, current_user.id, request.app.state.llm, db)


@router.get("/", response_model=list[MealLogResponse])
async def list_meals(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    meal_date: Optional[date] = None,
) -> list[MealLog]:
    query = (
        select(MealLog)
        .where(MealLog.user_id == current_user.id)
        .options(selectinload(MealLog.items))
        .order_by(MealLog.logged_at.desc())
    )
    if meal_date is not None:
        query = query.where(cast(MealLog.logged_at, SADate) == meal_date)
    result = await db.execute(query)
    return list(result.scalars().all())


@router.get("/{meal_id}", response_model=MealLogResponse)
async def get_meal(
    meal_id: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> MealLog:
    meal = await db.scalar(
        select(MealLog)
        .where(MealLog.id == meal_id, MealLog.user_id == current_user.id)
        .options(selectinload(MealLog.items))
    )
    if meal is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal not found")
    return meal


@router.patch("/{meal_id}", response_model=MealLogResponse)
async def update_meal(
    meal_id: int,
    body: MealLogUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> MealLog:
    meal = await db.scalar(
        select(MealLog)
        .where(MealLog.id == meal_id, MealLog.user_id == current_user.id)
        .options(selectinload(MealLog.items))
    )
    if meal is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal not found")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(meal, field, value)
    await db.commit()
    await db.refresh(meal)
    return meal


@router.delete("/{meal_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_meal(
    meal_id: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    meal = await db.scalar(
        select(MealLog).where(MealLog.id == meal_id, MealLog.user_id == current_user.id)
    )
    if meal is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal not found")
    await db.delete(meal)
    await db.commit()
