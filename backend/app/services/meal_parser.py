from langchain_core.language_models import BaseChatModel
from langchain_core.output_parsers import JsonOutputParser
from langchain_core.prompts import ChatPromptTemplate
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.meal import MealItem, MealLog
from app.schemas.meal import MealLogCreate
from app.utils.indian_portions import INDIAN_PORTIONS

_SYSTEM = """You are a nutrition expert specialising in Indian cuisine.
Parse the meal description and return a JSON array of food items with exact nutritional values.
Use the standard portion sizes below when quantities are not specified.

Standard Indian portions (grams):
{portions}

Return ONLY a valid JSON array, no markdown, no extra text:
[
  {{
    "food_name": "string",
    "quantity_g": number,
    "calories": number,
    "protein_g": number,
    "carbs_g": number,
    "fat_g": number,
    "fiber_g": number or null
  }}
]"""

_prompt = ChatPromptTemplate.from_messages([
    ("system", _SYSTEM),
    ("human", "{meal_description}"),
])


async def parse_meal(
    body: MealLogCreate,
    user_id: int,
    llm: BaseChatModel,
    db: AsyncSession,
) -> MealLog:
    portions_text = "\n".join(
        f"- {name}: {grams}g" for name, grams in list(INDIAN_PORTIONS.items())[:25]
    )
    chain = _prompt | llm | JsonOutputParser()
    parsed_items: list[dict] = await chain.ainvoke({
        "portions": portions_text,
        "meal_description": body.raw_input,
    })

    meal_log = MealLog(
        user_id=user_id,
        meal_type=body.meal_type,
        raw_input=body.raw_input,
        notes=body.notes,
    )
    db.add(meal_log)
    await db.flush()

    for item in parsed_items:
        db.add(MealItem(
            meal_log_id=meal_log.id,
            food_name=item["food_name"],
            quantity_g=float(item["quantity_g"]),
            calories=float(item["calories"]),
            protein_g=float(item["protein_g"]),
            carbs_g=float(item["carbs_g"]),
            fat_g=float(item["fat_g"]),
            fiber_g=item.get("fiber_g"),
        ))

    await db.commit()

    # Reload with items eagerly to satisfy the response schema
    loaded = await db.scalar(
        select(MealLog)
        .where(MealLog.id == meal_log.id)
        .options(selectinload(MealLog.items))
    )
    assert loaded is not None
    return loaded
