# NutriTrack

A calorie and nutrition tracking app built with Next.js 16 + FastAPI. Log meals via natural language (voice or text), track macros, and review your weekly history.

```
nutri-track-app/
├── ui/                    # Next.js 16 frontend
└── backend/    # FastAPI backend
```

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Frontend](#frontend)
  - [Routes](#routes)
  - [Layout Architecture](#layout-architecture)
  - [Theme & Design Tokens](#theme--design-tokens)
  - [Mobile Navigation](#mobile-navigation)
  - [Running the UI](#running-the-ui)
- [Backend](#backend)
  - [API Routes](#api-routes)
  - [LLM Factory](#llm-factory)
  - [Database Models](#database-models)
  - [Services](#services)
  - [Running the Backend](#running-the-backend)
- [Environment Variables](#environment-variables)
- [Development Workflow](#development-workflow)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend framework | Next.js 16 (App Router, React Server Components) |
| UI components | shadcn/ui + Tailwind CSS v4 |
| Auth (frontend) | Clerk |
| State / data fetching | TanStack React Query v5 |
| URL state | nuqs |
| Backend framework | FastAPI + Python 3.11+ |
| ORM | SQLAlchemy 2 (async, asyncpg driver) |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Vector store | Qdrant |
| LLM integration | LangChain (provider-agnostic) |
| Default LLM | Anthropic Claude (Sonnet 4) |
| Default embeddings | HuggingFace `all-MiniLM-L6-v2` |
| Package manager (BE) | uv |
| Migrations | Alembic |

---

## Frontend

Located at `ui/`. Built on the [next-shadcn-dashboard-starter](https://github.com/kiranism/next-shadcn-dashboard-starter) template, restructured for NutriTrack.

### Routes

| URL | File | Description |
|---|---|---|
| `/dashboard` | `src/app/dashboard/page.tsx` | Calorie summary, macro bars, today's meals |
| `/log` | `src/app/(app)/log/page.tsx` | Meal logging — voice + text input |
| `/history` | `src/app/(app)/history/page.tsx` | Weekly meal diary with progress bars |
| `/profile` | `src/app/(app)/profile/page.tsx` | Daily goals and settings |
| `/login` | `src/app/(auth)/login/page.tsx` | Clerk-powered sign-in (NutriTrack branded) |
| `/register` | `src/app/(auth)/register/page.tsx` | Clerk-powered sign-up + onboarding copy |

Route groups:
- `(app)/` — authenticated pages sharing the sidebar + bottom tab layout
- `(auth)/` — public auth pages with centred card layout
- `dashboard/` — the main calorie home (separate from the `(app)` group to avoid route conflict)

### Layout Architecture

All authenticated pages share a single `AppLayout` server component to avoid duplication:

```
src/components/layout/
├── app-layout.tsx          # Shared: KBar + SidebarProvider + AppSidebar
│                           #   + NutriTrackHeader + BottomTabBar
├── nutritrack-header.tsx   # Sticky header: logo | "Hi, {name}" | 🔥 streak
├── bottom-tab-bar.tsx      # Fixed mobile nav (hidden md+)
├── app-sidebar.tsx         # Collapsible desktop sidebar (shadcn Sidebar)
└── page-container.tsx      # Page wrapper with title/description slot
```

`dashboard/layout.tsx` and `(app)/layout.tsx` both import `AppLayout` — one source of truth for the shell.

The sidebar uses `collapsible='icon'` on desktop (collapses to icon-only). On mobile it becomes a sheet/drawer triggered by `SidebarTrigger`, but since the bottom tab bar handles mobile navigation the trigger is hidden below the `md` breakpoint (`hidden md:flex`).

### Theme & Design Tokens

The `nutritrack` theme is the default (set in `src/components/themes/theme.config.ts`).

| Token | Value | Hex |
|---|---|---|
| Primary | `oklch(0.47 0.13 155)` | `#1B7A4A` — forest green |
| Background | `oklch(0.989 0.008 127)` | `#FAFDF7` — warm off-white |
| Card | `oklch(1 0 0)` | `#FFFFFF` |
| Accent | `oklch(0.756 0.185 75)` | `#F59E0B` — amber |

Dark mode variants are defined in `src/styles/themes/nutritrack.css`.

**Typography** (applied via the `nutritrack` theme CSS variables):

| Role | Font | CSS variable |
|---|---|---|
| Headings (h1–h6) | DM Sans | `--font-dm-sans` |
| Body / UI | Plus Jakarta Sans | `--font-plus-jakarta-sans` |
| Numbers / mono | JetBrains Mono | `--font-jetbrains-mono` |

All fonts are loaded via `next/font/google` in `src/components/themes/font.config.ts` and exposed as CSS variables on `<html>`.

### Mobile Navigation

`BottomTabBar` (`src/components/layout/bottom-tab-bar.tsx`) is a `position: fixed` bar that:
- Appears only below the `md` breakpoint (`md:hidden`)
- Is 56 px tall with a white background and top border
- Has 4 tabs: Dashboard, Log Meal, History, Profile
- The **Log Meal** tab renders as an oversized circular button (−16 px top offset) using primary green
- Active tab colour uses `text-primary`; inactive uses `text-muted-foreground`
- Main content has `pb-14 md:pb-0` to clear the bar

### Sidebar Navigation Config

`src/config/nav-config.ts` — single group, 4 items:

```ts
{ title: 'Dashboard', url: '/dashboard', icon: 'dashboard', shortcut: ['d','d'] }
{ title: 'Log Meal',  url: '/log',       icon: 'plusCircle', shortcut: ['l','l'] }
{ title: 'History',  url: '/history',   icon: 'calendar',   shortcut: ['h','h'] }
{ title: 'Profile',  url: '/profile',   icon: 'user',       shortcut: ['p','p'] }
```

Icons are resolved from `src/components/icons.tsx` — never import from `@tabler/icons-react` directly.

### Data Fetching Conventions

- **React Query** for all data — `void prefetchQuery()` on server + `useSuspenseQuery` on client
- **`HydrationBoundary`** + `dehydrate` for SSR hydration
- **nuqs** for URL params — `searchParamsCache` on server, `useQueryStates` on client
- API layer per feature: `api/types.ts` → `api/service.ts` → `api/queries.ts`

### Running the UI

```bash
cd ui
npm install        # or pnpm install
cp .env.example .env.local   # fill in Clerk keys
npm run dev        # http://localhost:3000
```

**Clerk environment variables required:**

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/register
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

---

## Backend

Located at `backend/`. FastAPI with async SQLAlchemy, provider-agnostic LLM integration via LangChain, and Alembic for migrations.

### Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app, CORS, lifespan
│   ├── config.py            # pydantic-settings — all config from env
│   ├── database.py          # async SQLAlchemy engine + session factory
│   ├── dependencies.py      # get_db, get_current_user FastAPI deps
│   ├── llm_factory.py       # Provider-agnostic LLM + Embeddings factory
│   ├── models/
│   │   ├── user.py          # User (email, hashed_password, goals)
│   │   ├── food.py          # FoodItem (nutrition per 100 g, 18 fields)
│   │   ├── meal.py          # MealLog + MealItem (parsed line items)
│   │   └── daily.py         # DailyNutrition (upserted aggregate)
│   ├── schemas/
│   │   ├── user.py          # UserCreate, UserUpdate, UserResponse, Token
│   │   ├── food.py          # FoodItemResponse, FoodSearchRequest
│   │   ├── meal.py          # MealLogRequest, MealLogResponse, MealUpdateRequest
│   │   └── nutrition.py     # DailyNutritionResponse (+ computed calorie_pct)
│   ├── routers/
│   │   ├── auth.py          # POST /api/auth/register, /api/auth/login
│   │   ├── users.py         # GET/PATCH /api/users/me
│   │   ├── meals.py         # CRUD /api/meals/
│   │   ├── foods.py         # GET /api/foods/search
│   │   └── nutrition.py     # GET /api/nutrition/today|daily|weekly
│   ├── services/
│   │   ├── auth.py          # bcrypt hashing, JWT encode/decode
│   │   ├── meal_parser.py   # LLM parses raw text → structured food items
│   │   ├── food_lookup.py   # Postgres ILIKE + Qdrant vector search
│   │   └── nutrition.py     # aggregate_daily() — upserts DailyNutrition
│   └── utils/
│       └── indian_portions.py  # ~40 standard Indian portion sizes (grams)
├── data/
│   └── indian_foods_seed.csv   # 201 Indian foods across 10 categories (IFCT 2017)
├── alembic/                 # Migration scripts
├── alembic.ini
├── seed_foods.py            # Seed Postgres + Qdrant from the CSV
├── pyproject.toml           # uv-managed dependencies
├── docker-compose.yml       # Postgres 16, Redis 7, Qdrant
├── Dockerfile
└── .env.example
```

### API Routes

#### Auth

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create account → returns `UserResponse` |
| `POST` | `/api/auth/login` | Email + password → returns JWT `Token` |

#### Users

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/users/me` | ✓ | Get profile + goals |
| `PATCH` | `/api/users/me` | ✓ | Update name or any goal field |

#### Meals

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/meals/` | ✓ | Parse `raw_input` with LLM, save MealLog + MealItems |
| `GET` | `/api/meals/` | ✓ | List meals; optional `?log_date=YYYY-MM-DD` |
| `GET` | `/api/meals/{id}` | ✓ | Get single meal with items |
| `PATCH` | `/api/meals/{id}` | ✓ | Update `meal_type` or `logged_at` |
| `DELETE` | `/api/meals/{id}` | ✓ | Delete meal, re-aggregates daily totals |

#### Foods

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/foods/search?q=...` | ✓ | Postgres ILIKE search, returns up to 50 results |

#### Nutrition

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/nutrition/today` | ✓ | Aggregate for today |
| `GET` | `/api/nutrition/daily/{date}` | ✓ | Aggregate for a specific date |
| `GET` | `/api/nutrition/weekly` | ✓ | Last 7 days with averages |

### LLM Factory

`app/llm_factory.py` exposes two functions that read `LLM_PROVIDER` and `EMBEDDING_PROVIDER` from config and lazy-import only the chosen provider's package:

```python
get_chat_model(settings)   # returns a LangChain BaseChatModel
get_embeddings(settings)   # returns a LangChain Embeddings
```

| `LLM_PROVIDER` | Model used | Required env vars |
|---|---|---|
| `anthropic` (default) | `claude-sonnet-4-20250514` | `ANTHROPIC_API_KEY` |
| `openai` | `gpt-4o` | `OPENAI_API_KEY` |
| `azure` | deployment name | `AZURE_OPENAI_*` vars |

| `EMBEDDING_PROVIDER` | Model | Required env vars |
|---|---|---|
| `huggingface` (default) | `all-MiniLM-L6-v2` | none — runs locally |
| `openai` | `text-embedding-3-small` | `OPENAI_API_KEY` |
| `azure` | — | `AZURE_OPENAI_*` vars |

Both are initialised once in `lifespan` and stored on `app.state`, then accessed via `request.app.state.llm` in routers.

### Database Models

```
users            id, email, hashed_password, name, calorie/protein/carb/fat_goal
food_items       id, name (unique), name_hindi, name_marathi, category, region, source,
                   serving_size_g, serving_description,
                   calories/protein/carbs/fat/fiber/sugar_per_100g,
                   sodium_mg, iron_mg, calcium_mg, vitamin_c_mg
meal_logs        id, user_id, meal_type, raw_input, total_*, logged_at → [meal_items]
meal_items       id, meal_log_id, food_id?, name, quantity_g, calories, protein, carbs, fat
daily_nutrition  id, user_id, date (unique pair), total_*, goal_* (snapshot)
```

`DailyNutrition` is an upserted aggregate — `aggregate_daily()` is called after every meal log or delete, so totals always stay in sync without a background job.

### Services

**`meal_parser.py`** — sends the raw user text to the LLM with a system prompt that includes ~40 standard Indian portion sizes. The LLM returns a JSON array of food items (name, quantity\_g, macros per 100 g). Bad JSON falls back to an empty list rather than raising.

**`food_lookup.py`** — `search_foods_pg()` does a Postgres `ILIKE` substring match. `search_foods_vector()` does Qdrant nearest-neighbour search (runs the sync call in `asyncio.to_thread` to avoid blocking the event loop).

**`nutrition.py`** — `aggregate_daily()` runs a single SQL SUM query over `meal_logs`, then upserts the result into `daily_nutrition` along with a snapshot of the user's current goals.

**`auth.py`** — bcrypt password hashing via `passlib`, JWT creation/decoding via `python-jose`. Tokens expire after 7 days (`JWT_EXPIRE_MINUTES=10080`).

### Seeding Food Data

`seed_foods.py` reads `data/indian_foods_seed.csv` (201 Indian foods across 10 categories, sourced from IFCT 2017), bulk-upserts all rows into `food_items` via a single `INSERT … ON CONFLICT DO UPDATE`, then batch-embeds each row with `all-MiniLM-L6-v2` and upserts the vectors into the Qdrant `"foods"` collection.

```bash
# Run after docker compose up -d
uv run python seed_foods.py
```

### Running the Backend

**1. Start services**

```bash
cd backend
docker compose up -d
```

**2. Configure environment**

```bash
cp .env.example .env
# Fill in: ANTHROPIC_API_KEY, JWT_SECRET
```

**3. Install dependencies and start dev server**

```bash
uv run uvicorn app.main:app --reload
# API at http://localhost:8000
# Swagger UI at http://localhost:8000/docs
```

Tables are auto-created on first startup via `Base.metadata.create_all` (dev convenience).  
For production use Alembic:

```bash
uv run alembic revision --autogenerate -m "initial schema"
uv run alembic upgrade head
```

---

## Environment Variables

### Frontend (`ui/.env.local`)

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/register
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

### Backend (`backend/.env`)

```env
DATABASE_URL=postgresql+asyncpg://nutritrack:nutritrack@localhost:5432/nutritrack
REDIS_URL=redis://localhost:6379
QDRANT_URL=http://localhost:6333

LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...

EMBEDDING_PROVIDER=huggingface
EMBEDDING_MODEL=all-MiniLM-L6-v2

JWT_SECRET=<run: python -c "import secrets; print(secrets.token_hex(32))">
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=10080
```

---

## Development Workflow

```bash
# Terminal 1 — infrastructure
cd backend && docker compose up

# Terminal 2 — backend
cd backend && uv run uvicorn app.main:app --reload

# Terminal 3 — frontend
cd ui && npm run dev
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |
| Qdrant dashboard | http://localhost:6333/dashboard |
| PostgreSQL | localhost:5432 (`nutritrack` / `nutritrack`) |
| Redis | localhost:6379 |
