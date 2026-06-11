from langchain_core.embeddings import Embeddings
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.food import FoodItem


async def search_foods(
    query: str,
    limit: int,
    embeddings: Embeddings,
    db: AsyncSession,
) -> list[FoodItem]:
    """Semantic search via Qdrant, falling back to Postgres ILIKE when unavailable."""
    try:
        from langchain_qdrant import QdrantVectorStore
        from qdrant_client import AsyncQdrantClient

        client = AsyncQdrantClient(url=settings.QDRANT_URL)
        vector_store = QdrantVectorStore(
            client=client,
            collection_name="food_items",
            embedding=embeddings,
        )
        docs = await vector_store.asimilarity_search(query, k=limit)
        food_ids = [
            int(doc.metadata["food_id"])
            for doc in docs
            if "food_id" in doc.metadata
        ]
        if food_ids:
            result = await db.execute(select(FoodItem).where(FoodItem.id.in_(food_ids)))
            return list(result.scalars().all())
    except Exception:
        pass

    # Fallback: case-insensitive substring match on name and Hindi name
    result = await db.execute(
        select(FoodItem)
        .where(
            or_(
                FoodItem.name.ilike(f"%{query}%"),
                FoodItem.name_hindi.ilike(f"%{query}%"),
            )
        )
        .limit(limit)
    )
    return list(result.scalars().all())
