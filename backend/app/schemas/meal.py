from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class MealItemResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    food_name: str
    quantity_g: float
    calories: float
    protein_g: float
    carbs_g: float
    fat_g: float
    fiber_g: Optional[float] = None


class MealLogCreate(BaseModel):
    meal_type: str
    raw_input: str
    notes: Optional[str] = None


class MealLogUpdate(BaseModel):
    meal_type: Optional[str] = None
    notes: Optional[str] = None


class MealLogResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    meal_type: str
    raw_input: str
    logged_at: datetime
    notes: Optional[str] = None
    items: list[MealItemResponse] = []
