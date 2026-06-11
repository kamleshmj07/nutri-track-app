#!/usr/bin/env python3
"""
Seed food_items (Postgres) and the 'foods' vector collection (Qdrant)
from data/indian_foods_seed.csv.

Prerequisites:
    docker compose up -d

Run:
    uv run python seed_foods.py
"""

import asyncio
import csv
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from langchain_huggingface import HuggingFaceEmbeddings
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, PointStruct, VectorParams
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert as pg_insert

import app.models  # noqa: F401 — registers all ORM models with Base.metadata
from app.config import settings
from app.database import AsyncSessionLocal, Base, engine
from app.models.food import FoodItem

CSV_PATH = Path(__file__).parent / "data" / "indian_foods_seed.csv"
COLLECTION = "foods"
VECTOR_DIM = 384  # all-MiniLM-L6-v2
QDRANT_BATCH = 64


def _to_float(val: str) -> float | None:
    s = val.strip()
    return float(s) if s else None


def _load_rows() -> list[dict]:
    if not CSV_PATH.exists():
        sys.exit(f"CSV not found: {CSV_PATH}")
    with CSV_PATH.open(encoding="utf-8", newline="") as fh:
        return list(csv.DictReader(fh))


def _embed_text(row: dict) -> str:
    return (
        f"{row['food_name']} {row['food_name_hindi']} {row['food_name_marathi']} "
        f"{row['category']} {row['region']} "
        f"{row['serving_description']} calories:{row['calories_per_100g']}"
    )


# ── Postgres ──────────────────────────────────────────────────────────────────


async def _ensure_schema() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def _upsert_foods(rows: list[dict]) -> dict[str, int]:
    """Bulk-upsert all rows; return {food_name: id} in CSV order."""
    values = [
        {
            "name": r["food_name"],
            "name_hindi": r["food_name_hindi"] or None,
            "name_marathi": r["food_name_marathi"] or None,
            "category": r["category"] or None,
            "region": r["region"] or None,
            "source": r["source"] or None,
            "serving_size_g": _to_float(r["serving_size_g"]),
            "serving_description": r["serving_description"] or None,
            "calories_per_100g": float(r["calories_per_100g"]),
            "protein_per_100g": float(r["protein_g"]),
            "carbs_per_100g": float(r["carbs_g"]),
            "fat_per_100g": float(r["fat_g"]),
            "fiber_per_100g": _to_float(r["fiber_g"]),
            "sugar_per_100g": _to_float(r["sugar_g"]),
            "sodium_mg": _to_float(r["sodium_mg"]),
            "iron_mg": _to_float(r["iron_mg"]),
            "calcium_mg": _to_float(r["calcium_mg"]),
            "vitamin_c_mg": _to_float(r["vitamin_c_mg"]),
        }
        for r in rows
    ]

    insert_stmt = pg_insert(FoodItem).values(values)
    upsert_stmt = insert_stmt.on_conflict_do_update(
        index_elements=["name"],
        set_={k: insert_stmt.excluded[k] for k in values[0] if k != "name"},
    )

    async with AsyncSessionLocal() as session:
        await session.execute(upsert_stmt)
        await session.commit()

        result = await session.execute(
            select(FoodItem.id, FoodItem.name).where(
                FoodItem.name.in_([v["name"] for v in values])
            )
        )
        return {name: food_id for food_id, name in result.all()}


# ── Qdrant ────────────────────────────────────────────────────────────────────


def _ensure_collection(client: QdrantClient) -> None:
    existing = {c.name for c in client.get_collections().collections}
    if COLLECTION not in existing:
        client.create_collection(
            COLLECTION,
            vectors_config=VectorParams(size=VECTOR_DIM, distance=Distance.COSINE),
        )
        print(f"  Created Qdrant collection '{COLLECTION}'")
    else:
        print(f"  Qdrant collection '{COLLECTION}' exists — upserting")


def _upsert_vectors(
    client: QdrantClient,
    rows: list[dict],
    name_to_id: dict[str, int],
    vectors: list[list[float]],
) -> int:
    points = [
        PointStruct(
            id=name_to_id[row["food_name"]],
            vector=vector,
            payload={
                "food_id": name_to_id[row["food_name"]],
                "food_name": row["food_name"],
                "food_name_hindi": row["food_name_hindi"],
                "category": row["category"],
                "calories_per_100g": float(row["calories_per_100g"]),
                "serving_size_g": _to_float(row["serving_size_g"]),
                "serving_description": row["serving_description"],
            },
        )
        for row, vector in zip(rows, vectors)
    ]

    total = 0
    for i in range(0, len(points), QDRANT_BATCH):
        batch = points[i : i + QDRANT_BATCH]
        client.upsert(collection_name=COLLECTION, points=batch)
        total += len(batch)

    return total


# ── Entry point ───────────────────────────────────────────────────────────────


async def main() -> None:
    rows = _load_rows()
    print(f"Loaded {len(rows)} rows from {CSV_PATH.name}")

    await _ensure_schema()

    name_to_id = await _upsert_foods(rows)
    print(f"Postgres: {len(name_to_id)} rows upserted into food_items")

    print("Loading all-MiniLM-L6-v2 (downloads on first run)…")
    embedder = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    texts = [_embed_text(r) for r in rows]
    vectors: list[list[float]] = embedder.embed_documents(texts)
    print(f"Embeddings: {len(vectors)} vectors, dim={len(vectors[0])}")

    qdrant = QdrantClient(url=settings.QDRANT_URL)
    _ensure_collection(qdrant)
    n = _upsert_vectors(qdrant, rows, name_to_id, vectors)

    print(f"\n{len(name_to_id)} foods inserted, {n} vectors upserted")


if __name__ == "__main__":
    asyncio.run(main())
