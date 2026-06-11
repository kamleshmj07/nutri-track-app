from datetime import date
from typing import Optional

from pydantic import BaseModel


class DailyNutritionResponse(BaseModel):
    model_config = {"from_attributes": True}

    date: date
    total_calories: float
    total_protein_g: float
    total_carbs_g: float
    total_fat_g: float
    total_fiber_g: float
    calorie_target: Optional[int] = None
    calorie_remaining: Optional[float] = None


class WeeklyNutritionResponse(BaseModel):
    days: list[DailyNutritionResponse]
    average_calories: float
    average_protein_g: float
    average_carbs_g: float
    average_fat_g: float
