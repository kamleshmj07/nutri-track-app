from typing import Optional

from pydantic import BaseModel


class FoodSearchRequest(BaseModel):
    query: str
    limit: int = 10


class FoodItemResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    name: str
    name_hindi: Optional[str] = None
    name_marathi: Optional[str] = None
    category: Optional[str] = None
    region: Optional[str] = None
    source: Optional[str] = None
    serving_size_g: Optional[float] = None
    serving_description: Optional[str] = None
    calories_per_100g: float
    protein_per_100g: float
    carbs_per_100g: float
    fat_per_100g: float
    fiber_per_100g: Optional[float] = None
    sugar_per_100g: Optional[float] = None
    sodium_mg: Optional[float] = None
    iron_mg: Optional[float] = None
    calcium_mg: Optional[float] = None
    vitamin_c_mg: Optional[float] = None
