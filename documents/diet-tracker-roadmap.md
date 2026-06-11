# NutriTrack India — Full Product Roadmap

---

## PART 1: BUSINESS SPEC

---

### 1.1 Product Vision

A voice-first, AI-powered calorie and nutrition tracker built for Indian diets. Users log meals by speaking naturally ("had 2 rotis with dal and a bowl of curd") and the app estimates portions, calculates calories and macros, tracks history with visual dashboards, and recommends simple recipes based on personal eating patterns and nutritional gaps.

### 1.2 Target Users

- Health-conscious urban Indians (25–45 yrs) tracking calories casually
- Fitness enthusiasts who want macro tracking without tedious manual entry
- People managing lifestyle conditions (pre-diabetes, cholesterol) via diet awareness

### 1.3 Core User Features

| # | Feature | Priority | Phase |
|---|---------|----------|-------|
| F1 | Voice and text meal logging | Must-have | 1 |
| F2 | Indian food nutrition database (calories, macros, micros) | Must-have | 1 |
| F3 | Intelligent measure estimation ("a bowl of dal", "one plate rice") | Must-have | 1 |
| F4 | Daily / weekly calorie and macro dashboard with graphs | Must-have | 1 |
| F5 | Meal history and food diary | Must-have | 1 |
| F6 | Recipe recommendations based on last 15 days eating pattern | Must-have | 2 |
| F7 | User profile (age, weight, goals, dietary preference) | Must-have | 1 |
| F8 | Water intake tracker | Nice-to-have | 2 |
| F9 | Barcode scanner for packaged foods | Nice-to-have | 3 |
| F10 | Meal photo recognition | Nice-to-have | 3 |
| F11 | Regional cuisine modules (South Indian, Bengali, Gujarati, Punjabi, Maharashtrian) | Must-have | 2 |
| F12 | Multi-language voice input (Hindi, Marathi, Tamil, Telugu) | Nice-to-have | 3 |
| F13 | Shareable weekly nutrition report (PDF / WhatsApp) | Nice-to-have | 3 |

### 1.4 Recommended Community / Engagement Features

| # | Feature | Why it helps |
|---|---------|-------------|
| C1 | "Thali Builder" — drag-and-drop a balanced thali and see its nutrition breakdown instantly | Gamifies meal planning; culturally resonant |
| C2 | Weekly "Nutrition Score" (0–100) | Simple motivational metric; shareable on social media |
| C3 | Family meal mode — log one meal, split across household members with individual portion adjustments | Most Indian households cook one meal for everyone |
| C4 | Seasonal food suggestions — recommend foods in season locally (mango in summer, methi in winter) | Promotes fresh, affordable eating |
| C5 | Fasting tracker (Navratri, Ekadashi, Ramadan, intermittent fasting) | Large user segment; under-served by Western apps |
| C6 | Community recipe wall — users submit recipes tagged with macros; upvoted ones surface in recommendations | Builds retention and content flywheel |
| C7 | Grocery list generator from weekly meal plan | Bridges tracking to action |
| C8 | Integration with Healthify / Google Fit / Apple Health for step and weight sync | Holistic health view |

### 1.5 Monetization Options (future)

- Freemium: free logging (up to 3 meals/day), paid unlocks unlimited + recipe recs + family mode
- Dietitian marketplace: connect users to certified nutritionists
- Sponsored healthy food brands (clearly marked, never disguised as recommendations)

### 1.6 Success Metrics

- D1: Time from app open to meal logged < 15 seconds (voice)
- D7 retention > 40%
- D30 retention > 20%
- Calorie estimation accuracy within ±15% of IFCT reference values
- Recipe recommendation click-through > 25%

---

## PART 2: CODING SPEC

---

### 2.1 Tech Stack

```
LAYER              TECHNOLOGY                    WHY
─────────────────────────────────────────────────────────────────
Frontend (Web)     Next.js 14 (React)            SSR, API routes, fast iteration
                   Tailwind CSS + shadcn/ui      Clean UI without custom CSS overhead
                   Recharts                      Charting (you already know it from HIP 2.0)
                   Web Speech API                Browser-native voice capture

Frontend (Mobile)  React Native + Expo           Reuse React knowledge, single codebase
                                                 for iOS + Android, Expo simplifies builds

Backend            FastAPI (Python)              Async, fast, Pydantic validation, your language
                   Celery + Redis                Background jobs (LLM calls, report generation)

LLM                Claude Sonnet via Anthropic   Meal parsing, measure estimation, recipe gen
                   API                           (cost-effective, structured output via tool use)

Embeddings         sentence-transformers          Local embeddings for recipe similarity search
                   (all-MiniLM-L6-v2)            Free, fast, 384-dim vectors

Vector DB          Qdrant (self-hosted or        Free tier available, Python SDK, simple to
                   free cloud tier)              operate, excellent for recipe/food search

Primary DB         PostgreSQL (Supabase free     Relational data: users, meals, logs
                   tier or Neon free tier)        Free hosted Postgres with generous limits

Cache / Queue      Redis (Upstash free tier)     Rate limiting, Celery broker, session cache

Auth               Supabase Auth or              Social login, JWT, free tier
                   Firebase Auth

Storage            Supabase Storage or           Voice recordings, meal photos (future)
                   Cloudflare R2 (free egress)

Deployment (Web)   Vercel (frontend) +           Free tiers; Railway has $5/mo free credit
                   Railway (backend)

Deployment (Mobile) Expo EAS Build               Handles iOS + Android builds and store submission
```

### 2.2 Nutrition and Recipe Data Sources (Free / Low-Cost)

```
SOURCE                              WHAT IT GIVES YOU                       COST
──────────────────────────────────────────────────────────────────────────────────
Indian Food Composition Tables      ~550 Indian foods, full macro +         Free (NIN, Hyderabad)
(IFCT 2017)                         micro nutrients; PDF → parse to DB      ifct2017.com

USDA FoodData Central               900K+ foods, API available              Free API key
(FDC API)                           Good fallback for packaged/intl foods   api.nal.usda.gov

Open Food Facts                     Crowd-sourced; 3M+ packaged products   Free (open data)
                                    with barcodes; Indian products growing  world.openfoodfacts.org

Edamam Nutrition API                Parses free-text recipes into           Free tier: 100 calls/min
                                    nutrition data                          (fallback / validation)

RecipesDB (self-built)              Curated 500+ Indian recipes with        You build this
                                    macros, tags, regional cuisine labels   (see Phase 2 below)

TheMealDB API                       Free recipe data; limited Indian but    Free
                                    useful for structure reference

Indian recipe blogs (scrape +       Tarla Dalal, Hebbar's Kitchen,         Free (scrape with
vectorize with attribution)         VahChef — structured recipes            attribution, personal use)
```

**Recommended strategy**: IFCT 2017 as the ground truth for raw Indian ingredients, USDA FDC as fallback for packaged and international foods, and a self-curated recipe database seeded from open sources and enriched with IFCT-derived nutrition values.

### 2.3 System Architecture (High Level)

```
┌─────────────────────────────────────────────────────┐
│                    CLIENT                           │
│  Next.js Web App  ←──  later ──→  React Native App  │
│  Voice capture (Web Speech API / expo-av)           │
└──────────────────────┬──────────────────────────────┘
                       │ HTTPS
┌──────────────────────▼──────────────────────────────┐
│                  FastAPI Backend                     │
│                                                     │
│  /api/meals/log      →  LLM Parse → DB Insert       │
│  /api/meals/history  →  Query Postgres → Return      │
│  /api/nutrition/     →  Lookup food DB → Return      │
│  /api/recommend/     →  Vector search + LLM → Recs   │
│  /api/voice/upload   →  Whisper STT → text → parse   │
│                                                     │
│  ┌───────────┐  ┌──────────┐  ┌───────────────────┐ │
│  │ Anthropic │  │ Postgres │  │ Qdrant VectorDB   │ │
│  │ Claude API│  │ (meals,  │  │ (recipe + food    │ │
│  │           │  │  users,  │  │  embeddings)      │ │
│  │           │  │  logs)   │  │                   │ │
│  └───────────┘  └──────────┘  └───────────────────┘ │
│                      │                               │
│               ┌──────▼──────┐                       │
│               │ Redis Cache │                       │
│               │ + Celery Q  │                       │
│               └─────────────┘                       │
└─────────────────────────────────────────────────────┘
```

### 2.4 Database Schema (Core Tables)

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    age INT,
    weight_kg DECIMAL(5,2),
    height_cm DECIMAL(5,2),
    goal TEXT CHECK (goal IN ('lose', 'maintain', 'gain')),
    diet_pref TEXT CHECK (diet_pref IN ('veg', 'nonveg', 'eggetarian', 'vegan')),
    daily_calorie_target INT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Food items (from IFCT + USDA)
CREATE TABLE foods (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    name_hindi TEXT,
    name_marathi TEXT,
    source TEXT, -- 'ifct', 'usda', 'custom'
    category TEXT, -- 'grain', 'dal', 'vegetable', 'fruit', 'dairy', etc.
    region TEXT, -- 'north', 'south', 'west', 'east', 'pan-india'
    serving_size_g DECIMAL(8,2),
    serving_description TEXT, -- '1 medium roti', '1 katori', '1 bowl'
    calories_per_100g DECIMAL(8,2),
    protein_g DECIMAL(8,2),
    carbs_g DECIMAL(8,2),
    fat_g DECIMAL(8,2),
    fiber_g DECIMAL(8,2),
    sugar_g DECIMAL(8,2),
    sodium_mg DECIMAL(8,2),
    iron_mg DECIMAL(8,2),
    calcium_mg DECIMAL(8,2),
    vitamin_c_mg DECIMAL(8,2),
    embedding_id TEXT -- reference to Qdrant vector
);

-- Meal logs
CREATE TABLE meal_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    logged_at TIMESTAMPTZ DEFAULT now(),
    meal_type TEXT CHECK (meal_type IN ('breakfast','lunch','dinner','snack')),
    raw_input TEXT, -- original voice/text input
    input_type TEXT CHECK (input_type IN ('voice', 'text')),
    total_calories DECIMAL(8,2),
    total_protein_g DECIMAL(8,2),
    total_carbs_g DECIMAL(8,2),
    total_fat_g DECIMAL(8,2),
    total_fiber_g DECIMAL(8,2)
);

-- Individual items within a meal
CREATE TABLE meal_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meal_log_id UUID REFERENCES meal_logs(id) ON DELETE CASCADE,
    food_id INT REFERENCES foods(id),
    food_name TEXT, -- denormalized for display
    quantity_g DECIMAL(8,2),
    quantity_description TEXT, -- '2 rotis', '1 bowl'
    calories DECIMAL(8,2),
    protein_g DECIMAL(8,2),
    carbs_g DECIMAL(8,2),
    fat_g DECIMAL(8,2),
    is_estimated BOOLEAN DEFAULT false -- true if LLM estimated the portion
);

-- Recipes (for recommendations)
CREATE TABLE recipes (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    title_regional TEXT,
    cuisine TEXT, -- 'maharashtrian', 'punjabi', 'south_indian', etc.
    diet_type TEXT, -- 'veg', 'nonveg', 'vegan'
    prep_time_min INT,
    cook_time_min INT,
    difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
    servings INT,
    calories_per_serving DECIMAL(8,2),
    protein_per_serving DECIMAL(8,2),
    carbs_per_serving DECIMAL(8,2),
    fat_per_serving DECIMAL(8,2),
    ingredients JSONB, -- [{name, qty, unit}]
    instructions TEXT[],
    tags TEXT[], -- ['high-protein', 'low-carb', 'quick', 'budget']
    source_url TEXT,
    embedding_id TEXT
);

-- Daily aggregates (materialized for fast dashboard queries)
CREATE TABLE daily_nutrition (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    date DATE NOT NULL,
    total_calories DECIMAL(8,2),
    total_protein_g DECIMAL(8,2),
    total_carbs_g DECIMAL(8,2),
    total_fat_g DECIMAL(8,2),
    total_fiber_g DECIMAL(8,2),
    meal_count INT,
    UNIQUE(user_id, date)
);
```

### 2.5 LLM Integration Design

**Meal Parsing (Claude with Tool Use)**

The LLM receives raw user input and returns structured meal data using Anthropic tool use (structured output):

```python
# Tool definition for Claude
MEAL_PARSE_TOOL = {
    "name": "log_meal_items",
    "description": "Parse user meal description into structured food items",
    "input_schema": {
        "type": "object",
        "properties": {
            "meal_type": {
                "type": "string",
                "enum": ["breakfast", "lunch", "dinner", "snack"]
            },
            "items": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "food_name": {"type": "string"},
                        "food_name_english": {"type": "string"},
                        "quantity_description": {"type": "string"},
                        "estimated_grams": {"type": "number"},
                        "is_estimated": {"type": "boolean"},
                        "confidence": {"type": "number"}
                    }
                }
            }
        }
    }
}
```

**System prompt for meal parsing:**

```
You are a nutrition-aware meal parser specialized in Indian food.
Given a user's description of a meal (in English, Hindi, or Hinglish),
extract each food item with its quantity.

PORTION ESTIMATION RULES:
- "1 roti / chapati" = 40g
- "1 paratha" = 60g (plain), 80g (stuffed)
- "1 bowl dal" = 180ml = ~200g cooked dal
- "1 plate rice" = 200g cooked rice
- "1 katori sabzi" = 150g
- "1 cup chai" = 150ml with 50ml milk
- "1 dosa" = 60g (plain), 100g (masala)
- "1 idli" = 40g
- "1 vada" = 50g
- "a little" = 50% of standard portion
- "extra" or "double" = 200% of standard portion
If quantity is ambiguous, estimate the most common household portion
and mark is_estimated = true.
```

**Recipe Recommendation Flow:**

```
1. Query last 15 days of meal_items for the user
2. Compute: top food categories, macro ratios, missing nutrients
3. Build a preference vector from food embeddings (average of eaten foods)
4. Query Qdrant for similar recipes NOT already eaten
5. Filter by: diet_pref, difficulty = 'easy', and macro gap (e.g., low protein → high-protein recipes)
6. Pass top 10 candidates to Claude with user context for final ranking + descriptions
```

### 2.6 Embedding and Vector DB Design

```python
# Embedding pipeline
from sentence_transformers import SentenceTransformer

model = SentenceTransformer('all-MiniLM-L6-v2')  # 384-dim, free, fast

# What gets embedded:
# 1. Food items: "paneer butter masala, north indian, dairy, high protein, vegetarian"
# 2. Recipes: "palak paneer, punjabi, vegetarian, high protein, easy, 20 min, spinach paneer"
# 3. User preference vector: rolling average of last 15 days food embeddings

# Qdrant collections:
# - "foods" (food item embeddings for fuzzy matching)
# - "recipes" (recipe embeddings for recommendation)
```

---

## PART 3: PHASE-BY-PHASE BUILD ROADMAP

---

### PHASE 1 — Foundation (Weeks 1–4)

---

#### Step 1.1: Project Setup and Dev Environment
**Duration:** 2 days

**What to build:**
- Monorepo with `backend/` (FastAPI) and `frontend/` (Next.js)
- Docker Compose for local Postgres, Redis, Qdrant
- CI/CD skeleton (GitHub Actions)
- Environment config (.env management)

**Vibe coding prompt:**
```
Set up a Python FastAPI project with the following structure:
backend/
├── app/
│   ├── main.py           # FastAPI app with CORS, lifespan events
│   ├── config.py          # Pydantic Settings for env vars
│   ├── database.py        # async SQLAlchemy setup with Postgres
│   ├── models/            # SQLAlchemy ORM models
│   ├── schemas/           # Pydantic request/response schemas
│   ├── routers/           # API route modules
│   ├── services/          # Business logic layer
│   └── utils/             # Helpers
├── alembic/               # DB migrations
├── requirements.txt
└── Dockerfile

Use async SQLAlchemy with asyncpg driver.
Add a health check endpoint at /health.
Configure CORS to allow localhost:3000.
Use python-dotenv for config.
Add alembic for migrations with async support.
Include a docker-compose.yml with postgres:16, redis:7, qdrant/qdrant.
```

```
Create a Next.js 14 app with App Router in a frontend/ directory.
Install and configure: tailwindcss, shadcn/ui, recharts, next-auth.
Set up a basic layout with a bottom navigation bar (Dashboard, Log Meal, History, Profile).
Use a mobile-first responsive design.
Create placeholder pages for each nav item.
Add a theme with these colors: primary #2D6A4F, accent #40916C, background #F0F4F0.
```

---

#### Step 1.2: Indian Food Database (IFCT Ingestion)
**Duration:** 3 days

**What to build:**
- Parse IFCT 2017 PDF/tables into structured data
- Load ~550 foods with full nutrition data into Postgres
- Add common aliases and Hindi/Marathi names
- Generate embeddings and load into Qdrant
- Build a fuzzy food search endpoint

**Vibe coding prompt:**
```
Write a Python script that:
1. Reads a CSV file of Indian foods (columns: food_name, food_name_hindi,
   category, per_100g_calories, protein_g, carbs_g, fat_g, fiber_g, sugar_g,
   sodium_mg, iron_mg, calcium_mg, vitamin_c_mg, serving_size_g,
   serving_description)
2. Inserts all rows into a Postgres "foods" table using async SQLAlchemy
3. For each food, creates a text string like:
   "{food_name}, {category}, {region}, keywords: {common aliases}"
4. Generates embeddings using sentence-transformers all-MiniLM-L6-v2
5. Upserts each embedding into a Qdrant collection called "foods"
   with payload: {food_id, food_name, category, calories_per_100g}
6. Creates a FastAPI endpoint GET /api/foods/search?q=paneer
   that does vector similarity search in Qdrant + fallback to
   Postgres ILIKE search, returns top 10 matches

Include standard Indian serving sizes as seed data:
1 roti=40g, 1 paratha=60g, 1 bowl rice=200g, 1 katori dal=150g,
1 katori sabzi=150g, 1 idli=40g, 1 dosa=60g, 1 cup chai=150ml, etc.
```

---

#### Step 1.3: User Auth and Profile
**Duration:** 2 days

**What to build:**
- User registration / login (email + Google OAuth)
- Profile: age, weight, height, goal (lose/maintain/gain), diet preference
- Auto-calculate TDEE (BMR × activity factor) and daily calorie target
- JWT-based API authentication

**Vibe coding prompt:**
```
Add user authentication to the FastAPI backend:
1. Create a users table (see schema) with Alembic migration
2. Implement POST /api/auth/register (email + hashed password using bcrypt)
3. Implement POST /api/auth/login returning a JWT access token
4. Add a dependency get_current_user that validates JWT on protected routes
5. Create PUT /api/users/profile to update age, weight_kg, height_cm,
   goal (lose/maintain/gain), diet_pref (veg/nonveg/eggetarian/vegan),
   activity_level (sedentary/moderate/active)
6. Auto-calculate daily_calorie_target using Mifflin-St Jeor equation:
   BMR = 10*weight + 6.25*height - 5*age + 5 (male) or -161 (female)
   Then multiply by activity factor: sedentary=1.2, moderate=1.55, active=1.725
   Then adjust: lose=-500cal, gain=+300cal
7. Return the full profile with calorie target in the response
```

---

#### Step 1.4: Voice and Text Meal Logging
**Duration:** 5 days — **this is the core feature**

**What to build:**
- Frontend: voice recording button using Web Speech API (STT in browser)
- Frontend: text input box with autocomplete from food DB
- Backend: receive text → call Claude API to parse into structured meal items
- Backend: look up each parsed item against food DB for nutrition data
- Backend: save meal_log + meal_items to Postgres
- Backend: update daily_nutrition aggregate

**Vibe coding prompt (backend — LLM meal parser):**
```
Create a FastAPI service that parses natural language meal descriptions
into structured nutrition data using the Anthropic Claude API.

1. Define a tool called "log_meal_items" with this schema:
   {meal_type: enum, items: [{food_name, food_name_english,
   quantity_description, estimated_grams, is_estimated, confidence}]}

2. System prompt should include:
   - You are a nutrition parser for Indian food
   - Include the Indian portion size reference table (roti=40g, etc.)
   - Handle Hindi/Hinglish input ("do roti aur dal" → 2 roti + 1 bowl dal)
   - If ambiguous, estimate the most likely household portion, mark is_estimated=true
   - Detect meal_type from time context if available, else ask

3. After Claude returns structured items:
   a. For each item, fuzzy-match food_name against the foods table
      (first try Qdrant vector search, then Postgres trigram search)
   b. Calculate calories and macros: (matched_food.per_100g * estimated_grams / 100)
   c. Insert meal_log and meal_items
   d. Upsert daily_nutrition aggregate for that date

4. Endpoint: POST /api/meals/log
   Body: {raw_input: str, input_type: "voice"|"text", meal_type?: str}
   Response: {meal_log_id, items: [{food_name, quantity, calories, protein, carbs, fat,
   is_estimated, confidence}], total_calories, total_protein, total_carbs, total_fat}

Handle edge cases:
- "nothing" or "I skipped lunch" → log empty meal with 0 calories
- Mixed items: "rice with dal and a Coke" → map Coke to USDA data
- Compound dishes: "paneer butter masala" → look up as single item, don't decompose
```

**Vibe coding prompt (frontend — voice + text input):**
```
Create a React component for the "Log Meal" page in Next.js:

1. A large circular microphone button in the center
   - On press: start Web Speech API recognition (lang: 'en-IN' with fallback 'hi-IN')
   - Show a pulsing animation while recording
   - On stop: display the transcribed text in an editable text area
   - User can correct before submitting

2. Below the mic button: a text input field with placeholder
   "Type your meal... e.g., 2 roti, dal, and salad"

3. A meal type selector: Breakfast | Lunch | Dinner | Snack
   (auto-select based on current time: before 11am=breakfast,
   11am-3pm=lunch, 3pm-6pm=snack, after 6pm=dinner)

4. Submit button that POST to /api/meals/log

5. After response: show a card for each parsed item with:
   - Food name, quantity, calories
   - A small badge if is_estimated=true ("estimated")
   - Edit button to adjust quantity manually
   - Total calories prominently at bottom

6. "Confirm & Save" button (data is already saved, this dismisses the review)
   "Edit" button to let user correct any item before final save

Use shadcn/ui Card, Button, Input components. Tailwind for layout.
Mobile-first: full-width on small screens, centered max-w-md on desktop.
```

---

#### Step 1.5: Dashboard with Graphs
**Duration:** 3 days

**What to build:**
- Daily summary card: calories consumed vs target, macro donut chart
- 7-day and 30-day calorie trend line chart
- Macro split (protein/carbs/fat) stacked bar chart by day
- Streak counter (consecutive days logged)

**Vibe coding prompt:**
```
Build the Dashboard page in Next.js using Recharts:

1. TOP CARD: Today's summary
   - Circular progress ring: calories consumed / target
   - Color: green if under target, orange if within 10%, red if over
   - Below: three small stat blocks for Protein, Carbs, Fat (in grams)

2. CALORIE TREND: A responsive line chart (Recharts)
   - X-axis: dates (last 7 days default, toggle to 30 days)
   - Y-axis: calories
   - A dashed horizontal reference line at the user's daily target
   - Tooltip showing: date, calories, meals logged

3. MACRO BREAKDOWN: Stacked bar chart
   - Each bar = one day
   - Segments: protein (blue), carbs (amber), fat (red)
   - Legend at bottom

4. STREAK: "🔥 5 day logging streak" badge

Fetch data from:
- GET /api/nutrition/daily?days=7 → [{date, calories, protein, carbs, fat, meal_count}]
- GET /api/nutrition/today → {calories, target, protein, carbs, fat, meals_logged}

Use Tailwind dark/light mode. Mobile-first grid layout.
Animate the progress ring on mount.
```

---

#### Step 1.6: Meal History and Food Diary
**Duration:** 2 days

**What to build:**
- Scrollable date-wise meal log
- Expandable meal cards showing individual items
- Filter by meal type, date range
- Delete / edit past entries

**Vibe coding prompt:**
```
Build a Meal History page:

1. A date picker at the top (default: today, scroll to navigate dates)
2. For each date, show meal cards grouped by meal_type:
   - Card header: "Breakfast — 450 cal" with time logged
   - Card body: list of items with name, quantity, calories
   - Expand/collapse toggle
3. A floating total at the bottom: "Total: 1,850 / 2,200 cal"
4. Swipe left on any meal to reveal Delete button (with confirmation)
5. Tap any item to edit: opens a modal with quantity adjuster
   (slider or +/- buttons) that recalculates calories in real time

API endpoints needed:
- GET /api/meals/history?date=2026-06-01 → grouped meals
- DELETE /api/meals/{meal_log_id}
- PUT /api/meals/items/{item_id} with {quantity_g, quantity_description}

Use shadcn/ui Accordion for expand/collapse.
Infinite scroll for past dates (paginate by week).
```

---

### PHASE 2 — Intelligence Layer (Weeks 5–8)

---

#### Step 2.1: Recipe Database and Embeddings
**Duration:** 4 days

**What to build:**
- Curate 500+ Indian recipes with nutrition data
- Store in Postgres recipes table
- Generate embeddings and index in Qdrant "recipes" collection
- Tag by cuisine, diet type, difficulty, prep time, key macros

**Vibe coding prompt:**
```
Build a recipe ingestion pipeline in Python:

1. Create a JSON schema for recipes:
   {title, cuisine, diet_type, prep_time_min, cook_time_min, difficulty,
    servings, ingredients: [{name, qty, unit}], instructions: [str],
    tags: [str], calories_per_serving, protein, carbs, fat}

2. Write a script that:
   a. Reads recipe JSON files from a /data/recipes/ directory
   b. For each recipe, calculates nutrition per serving by looking up
      each ingredient against the foods table and summing
   c. Inserts into the recipes Postgres table
   d. Creates an embedding string:
      "{title}, {cuisine}, {diet_type}, {tags joined}, {key ingredients},
       {calories}cal, {protein}g protein"
   e. Embeds using all-MiniLM-L6-v2 and upserts to Qdrant "recipes" collection
      with payload: {recipe_id, title, cuisine, diet_type, difficulty,
      prep_time, calories, protein, tags}

3. Create GET /api/recipes/search?q=high protein paneer&diet=veg
   that does hybrid search: Qdrant similarity + Postgres filter

Seed with at least 50 recipes across: dal recipes, sabzi recipes,
rice dishes, roti/paratha, breakfast items (poha, upma, idli),
salads, raita, smoothies, egg dishes, chicken dishes.
Include 10 recipes each for: Maharashtrian, Punjabi, South Indian,
Gujarati, Bengali cuisines.
```

---

#### Step 2.2: Smart Recipe Recommendations
**Duration:** 4 days

**What to build:**
- Analyze user's last 15 days of eating: food categories, macro ratios, gaps
- Build user preference embedding from food history
- Vector search for matching recipes
- LLM-powered final ranking and personalized descriptions
- "Why this recipe?" explanation for each recommendation

**Vibe coding prompt:**
```
Build the recipe recommendation engine:

1. Create a service class RecipeRecommender:

   a. get_user_eating_profile(user_id, days=15):
      - Query meal_items for last 15 days
      - Compute: avg daily calories, macro percentages,
        most eaten food categories, least eaten categories,
        nutrient gaps (compare to RDA: protein 0.8g/kg,
        fiber 25g, iron 18mg for women / 8mg for men)
      - Compute a "preference embedding" = average of food embeddings
        for all eaten items (weighted by frequency)

   b. get_recommendations(user_id, count=5):
      - Get eating profile
      - Build Qdrant query: similar to preference embedding BUT
        with filters: diet_type matches user pref, difficulty = "easy"
      - Also do a separate query for "gap filling" recipes:
        if user is low on protein, search for "high protein" tagged recipes
        if user is low on fiber, search for "high fiber" recipes
      - Deduplicate, exclude recipes with ingredients the user
        has never eaten (cold start: skip this filter)
      - Take top 10 candidates
      - Send to Claude with this prompt:

        "Given this user's eating profile: {profile_summary}
         And these candidate recipes: {recipes_json}
         Rank the top 5 recipes this user would most likely enjoy
         AND that fill their nutritional gaps.
         For each, explain in 1 sentence why it's recommended.
         Return as JSON: [{recipe_id, rank, reason}]"

   c. Return recommendations with full recipe data + reasons

2. Endpoint: GET /api/recommendations
   Response: [{recipe, reason, nutrition_highlight}]

3. Cache recommendations in Redis for 24 hours (invalidate on new meal log)
```

**Vibe coding prompt (frontend):**
```
Build a "Recommended for You" section on the dashboard:

1. A horizontally scrollable card carousel
2. Each recipe card shows:
   - Recipe image placeholder (colored gradient with cuisine icon)
   - Title, cuisine badge, prep time
   - Key macro highlight: "32g protein" in green if filling a gap
   - 1-line reason: "You've been low on protein this week"
3. Tap card → full recipe detail page with:
   - Ingredient list with quantities
   - Step-by-step instructions
   - Nutrition facts panel (calories, protein, carbs, fat, fiber)
   - "Log this meal" button that auto-fills the meal logger

Use shadcn/ui Card, Badge. Smooth horizontal scroll with snap points.
```

---

#### Step 2.3: Regional Cuisine Modules
**Duration:** 3 days

**What to build:**
- Expand food DB with region-specific items and names
- Add regional serving size norms (e.g., South Indian meals are typically rice-heavy)
- Update the LLM system prompt with regional portion context
- Allow users to set their home cuisine in profile (affects default parsing)

**Vibe coding prompt:**
```
Extend the food database and meal parser for regional Indian cuisines:

1. Create CSV seed files for each region:
   - maharashtrian_foods.csv (varan-bhaat, pithla, thalipeeth, modak, puran poli, usal, misal, sabudana khichdi)
   - south_indian_foods.csv (sambar, rasam, appam, puttu, avial, poriyal, kootu, payasam)
   - punjabi_foods.csv (makki roti, sarson da saag, chole bhature, rajma, lassi, kulcha)
   - gujarati_foods.csv (dhokla, thepla, undhiyu, khandvi, dal dhokli, fafda)
   - bengali_foods.csv (luchi, shukto, machher jhol, mishti doi, sandesh, pitha)

2. Add regional serving norms to the LLM system prompt:
   "If user's home cuisine is South Indian, default rice portion = 250g (not 200g).
    If Maharashtrian, include bhakri=60g, varan=180g.
    If Punjabi, lassi=250ml, naan=80g."

3. Update the user profile to include home_cuisine field
4. Pass home_cuisine to the meal parser for contextual estimation
```

---

#### Step 2.4: Water Intake Tracker
**Duration:** 1 day

**Vibe coding prompt:**
```
Add a simple water intake tracker:
1. Backend: water_logs table (user_id, date, glasses INT, ml INT)
   - POST /api/water/log {glasses: 1} → increments today's count
   - GET /api/water/today → {glasses, ml, target_ml}
2. Frontend: a water drop icon on the dashboard with count
   - Tap to add a glass (250ml), long-press for custom amount
   - Simple progress bar: X / 8 glasses
   - Include in daily nutrition summary
```

---

### PHASE 3 — Polish and Extras (Weeks 9–12)

---

#### Step 3.1: Fasting Tracker
**Duration:** 2 days

**Vibe coding prompt:**
```
Build a fasting tracker feature:
1. Backend: fasting_sessions table (user_id, fast_type, start_time, end_time,
   target_hours, status)
   fast_type enum: 'intermittent_16_8', 'intermittent_18_6',
   'navratri', 'ekadashi', 'ramadan', 'custom'
2. Endpoints: POST /api/fasting/start, POST /api/fasting/end,
   GET /api/fasting/active
3. Frontend: a timer card showing elapsed/remaining time
   - Circular countdown timer
   - "Break Fast" button that also prompts meal logging
   - For religious fasts: show allowed foods list
     (Navratri: kuttu atta, sabudana, fruits, dairy)
   - Calendar view of past fasts with streaks
```

---

#### Step 3.2: Nutrition Score and Sharing
**Duration:** 2 days

**Vibe coding prompt:**
```
Create a weekly Nutrition Score (0-100):

1. Backend: compute_nutrition_score(user_id, week):
   Score components (each 0-20 points):
   a. Calorie consistency: how close to target daily (±10% = 20pts)
   b. Protein adequacy: met 0.8g/kg target on how many days
   c. Fiber intake: met 25g/day target
   d. Variety: unique foods eaten (>15 unique = 20pts)
   e. Logging consistency: days logged out of 7

2. GET /api/score/weekly → {score, breakdown, trend_vs_last_week}

3. Frontend: animated score reveal card with breakdown
   - Share button → generates a card image (use html2canvas)
     with score, top stats, and "Tracked with NutriTrack" branding
   - Share to WhatsApp, Instagram story, or download PNG
```

---

#### Step 3.3: Shareable Weekly Report
**Duration:** 2 days

**Vibe coding prompt:**
```
Generate a PDF weekly nutrition report:

1. Backend: GET /api/reports/weekly?week=2026-W23
   Uses ReportLab or WeasyPrint to create a 2-page PDF:
   Page 1: Week summary
   - Calories chart (7 bars vs target line)
   - Macro pie chart (avg protein/carbs/fat split)
   - Nutrition Score with breakdown
   - Top 5 most eaten foods

   Page 2: Recommendations
   - Nutrient gaps identified
   - 3 recipe recommendations with why
   - Tips based on patterns ("You tend to skip protein at breakfast.
     Try adding an egg or paneer to your morning meal.")

2. Return PDF as downloadable file
3. Frontend: "Download Report" button on dashboard
   + "Share via WhatsApp" which uploads and shares the PDF link
```

---

#### Step 3.4: Barcode Scanner (Packaged Foods)
**Duration:** 3 days

**Vibe coding prompt:**
```
Add barcode scanning for packaged foods:

1. Frontend: use quagga2 (Web) or expo-barcode-scanner (mobile)
   to scan EAN/UPC barcodes from camera
2. Backend: POST /api/foods/barcode/{code}
   a. Look up in local packaged_foods table first
   b. If not found, query Open Food Facts API:
      GET https://world.openfoodfacts.org/api/v2/product/{barcode}.json
   c. Parse nutrition_data_per_100g from response
   d. Cache in local DB for future lookups
   e. Return: {food_name, brand, serving_size, calories, protein, carbs, fat, image_url}
3. Frontend: show product card with nutrition info
   - "Add to meal" button with quantity selector
   - If not found: "Item not found — log manually" fallback
```

---

### PHASE 4 — Mobile App (Weeks 13–18)

---

#### Step 4.1: React Native Migration
**Duration:** 2 weeks

**Vibe coding prompt:**
```
Set up a React Native app using Expo (SDK 51+) for the NutriTrack app:

1. Initialize with: npx create-expo-app nutritrack-mobile
2. Install: expo-av (audio recording), expo-speech (TTS),
   @react-navigation/native, @react-navigation/bottom-tabs,
   react-native-chart-kit or victory-native (charts),
   expo-camera (barcode scanning later),
   expo-secure-store (token storage),
   react-native-reanimated (animations)

3. Replicate the 4-tab layout: Dashboard, Log, History, Profile
4. For voice input: use expo-av to record audio →
   send audio file to backend → backend runs Whisper API
   (or use Deepgram / AssemblyAI free tier for STT) → returns text →
   then run through the same meal parser

5. Reuse ALL backend API endpoints — no backend changes needed
6. Use React Query / TanStack Query for data fetching + caching
7. Implement offline-first: queue meal logs in AsyncStorage when offline,
   sync when connection returns

Key mobile-specific considerations:
- Haptic feedback on voice button press
- Pull-to-refresh on dashboard
- Push notifications for meal reminders (10am, 1pm, 4pm, 8pm)
- iOS: request microphone permission with clear explanation
```

---

#### Step 4.2: App Store Preparation
**Duration:** 1 week

**What to do (not code):**
- Apple Developer Account ($99/year) — needed for App Store
- Google Play Developer Account ($25 one-time)
- App icons, splash screens (use Figma or Canva, export for all device sizes)
- Privacy policy page (required by both stores)
- App Store screenshots (6.7" iPhone, 6.5" iPhone, iPad, Android phone)
- Expo EAS Build configuration for production builds
- TestFlight (iOS) and Internal Testing Track (Android) for beta testing

**Vibe coding prompt (EAS config):**
```
Configure Expo EAS for production builds:

1. eas.json with profiles:
   - development: internal distribution, debug
   - preview: internal distribution, release mode (TestFlight / Internal Track)
   - production: store submission

2. app.json updates:
   - bundleIdentifier: "com.nutritrack.app"
   - package: "com.nutritrack.app"
   - version: "1.0.0"
   - Permissions: microphone, camera (barcode), notifications

3. Set up OTA updates with expo-updates for quick patches
4. Configure app signing for both platforms
```

---

## PART 4: ADDITIONAL RECOMMENDATIONS

---

### 4.1 DevOps and Infra

| Concern | Recommendation |
|---------|---------------|
| Secrets management | Use Doppler (free for small teams) or .env + Vercel/Railway env vars |
| Monitoring | Sentry free tier for error tracking (both backend and frontend) |
| API rate limiting | Use Redis-based rate limiter in FastAPI (slowapi library) |
| Database backups | Supabase/Neon handle this; if self-hosted, pg_dump cron to S3 |
| LLM cost control | Cache frequent meal parses in Redis; batch similar queries; set max_tokens limits |
| Load testing | Use Locust (Python-based) before launch |

### 4.2 LLM Cost Estimate

```
Assuming 1000 DAU, 3 meals/day:
- Meal parsing: ~300 input tokens + ~200 output tokens per call
- 3000 calls/day × 500 tokens avg = 1.5M tokens/day
- Claude Sonnet: ~$3/M input + $15/M output tokens
- Daily cost: ~$4.50 input + $9 output = ~$13.50/day
- Monthly: ~$400/month at 1000 DAU

Cost reduction strategies:
- Cache common meal descriptions (Redis) — "2 roti dal" hits constantly
- Use Claude Haiku for simple/cached parses ($0.25/$1.25 per M tokens)
- Batch recipe recommendations (run once/day per user, not on every request)
- Fine-tune a small model on your parsed data after 6 months
```

### 4.3 Data Privacy Considerations

- Store voice recordings only temporarily (delete after STT processing) unless user consents
- Encrypt PII at rest (user email, health data)
- DPDPA 2023 compliance (India's data protection law): get explicit consent, allow data deletion
- Don't share individual nutrition data with third parties
- Anonymize data before using for model improvement

### 4.4 Testing Strategy

```
Unit tests:     Meal parser accuracy (pytest + golden test cases)
                Nutrition calculation correctness
                Score computation edge cases

Integration:    API endpoint tests with test database
                LLM response handling (mock + live)

E2E:            Playwright (web) / Detox (mobile)
                Full flow: login → log meal → see dashboard update

Nutrition QA:   Compare parsed calories against manually calculated
                values for 100 common Indian meals
                Target: within ±15% for 90% of cases
```

### 4.5 Launch Checklist

```
□ 500+ Indian foods in database with verified nutrition data
□ 200+ recipes tagged and embedded
□ Meal parser handles top 50 common Indian meals correctly
□ Voice input works in English and Hinglish
□ Dashboard loads in < 2 seconds
□ Offline meal queueing works on mobile
□ Privacy policy and Terms of Service published
□ App Store and Play Store listings prepared
□ Beta tested with 20+ users for 1 week
□ Error monitoring (Sentry) configured
□ Database backup verified
□ Rate limiting and abuse prevention active
□ Analytics events tracking key actions (Mixpanel free tier or PostHog)
```

---

## PART 5: TIMELINE SUMMARY

```
PHASE    WEEKS     MILESTONE
──────────────────────────────────────────
1        1-4       MVP: voice/text logging, food DB, dashboard, history
2        5-8       Recipes, recommendations, regional cuisines, water tracker
3        9-12      Fasting, scoring, reports, barcode scanner
4        13-18     React Native app, store submission, beta launch

Total: ~18 weeks to full mobile launch (solo developer pace)
With a 2-person team: compress to 10-12 weeks
```

---

*Document generated for NutriTrack India — Diet Calorie Tracker App*
*Last updated: June 2026*
