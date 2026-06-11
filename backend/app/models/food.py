from typing import Optional

from sqlalchemy import Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class FoodItem(Base):
    __tablename__ = "food_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, unique=True)
    name_hindi: Mapped[Optional[str]] = mapped_column(String(255))
    name_marathi: Mapped[Optional[str]] = mapped_column(String(255))
    category: Mapped[Optional[str]] = mapped_column(String(100))
    region: Mapped[Optional[str]] = mapped_column(String(100))
    source: Mapped[Optional[str]] = mapped_column(String(50))
    serving_size_g: Mapped[Optional[float]] = mapped_column(Float)
    serving_description: Mapped[Optional[str]] = mapped_column(Text)
    # Nutritional values per 100g
    calories_per_100g: Mapped[float] = mapped_column(Float, nullable=False)
    protein_per_100g: Mapped[float] = mapped_column(Float, nullable=False)
    carbs_per_100g: Mapped[float] = mapped_column(Float, nullable=False)
    fat_per_100g: Mapped[float] = mapped_column(Float, nullable=False)
    fiber_per_100g: Mapped[Optional[float]] = mapped_column(Float)
    sugar_per_100g: Mapped[Optional[float]] = mapped_column(Float)
    sodium_mg: Mapped[Optional[float]] = mapped_column(Float)
    iron_mg: Mapped[Optional[float]] = mapped_column(Float)
    calcium_mg: Mapped[Optional[float]] = mapped_column(Float)
    vitamin_c_mg: Mapped[Optional[float]] = mapped_column(Float)
