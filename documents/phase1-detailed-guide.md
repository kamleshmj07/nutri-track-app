# NutriTrack India — Phase 1 Deep Dive
## Detailed Build Guide with UX Best Practices

---

## 1. UI TEMPLATE AND DESIGN SYSTEM DECISION

---

### 1.1 Recommended Starter Template

**Primary pick: `Kiranism/next-shadcn-dashboard-starter`**
GitHub: https://github.com/Kiranism/next-shadcn-dashboard-starter

Why this one:
- Next.js 16 + shadcn/ui + Tailwind CSS + TypeScript — exact stack we need
- Open source, MIT licensed, actively maintained
- Pre-built: sidebar navigation, auth pages, data tables, charts, breadcrumbs, search
- Uses Tanstack Table, Recharts, React Hook Form + Zod — all libraries we need
- Responsive layout with collapsible sidebar that works as bottom tabs on mobile
- Dark/light mode toggle built in

**What we'll strip out:** CRM and kanban pages (irrelevant).
**What we'll keep:** Layout shell, auth pages, chart components, data table, theme system.
**What we'll add:** Voice input, meal cards, nutrition dashboard, food diary.

### 1.2 Alternate Options Considered

| Template | Pros | Cons | Verdict |
|----------|------|------|---------|
| Horizon UI Shadcn | Beautiful charts, AI chat page | Heavier, more opinionated styling | Good if you want a polished look fast |
| shadcn-dashboard-landing-template | Vite + Next.js versions, landing page included | More e-commerce focused | Good for marketing site later |
| Build from scratch with shadcn CLI | Total control | 2+ extra days of layout work | Only if you want custom everything |

### 1.3 Design System — "NutriTrack" Identity

```
AESTHETIC DIRECTION: "Clean Clinical Warmth"
Think: a nutritionist's modern clinic — not a gym app, not a medical chart.
Organic greens, warm surfaces, generous whitespace, soft shadows, rounded cards.
Trust through clarity, motivation through calm (not gamification overload).

TYPOGRAPHY:
- Display / Headings: "DM Sans" (geometric, friendly, excellent weight range)
- Body / Data: "Plus Jakarta Sans" (clean, readable on mobile, free Google font)
- Mono / Numbers: "JetBrains Mono" (calorie numbers, macro values — tabular alignment)
Load via next/font/google for zero layout shift.

COLOR PALETTE:
  --primary:        #1B7A4A    (deep forest green — health, freshness)
  --primary-light:  #2D9D5D    (CTA buttons, active states)
  --primary-subtle: #E8F5E9    (light green backgrounds for cards)
  --accent-warm:    #F59E0B    (amber — calorie highlights, warnings)
  --accent-protein: #3B82F6    (blue — protein indicators)
  --accent-carbs:   #F97316    (orange — carbs indicators)
  --accent-fat:     #EF4444    (red — fat indicators)
  --surface:        #FAFDF7    (warm off-white background)
  --surface-card:   #FFFFFF    (card backgrounds)
  --text-primary:   #1A2E1A    (dark green-black for body text)
  --text-secondary: #6B7B6B    (muted green-gray for secondary text)
  --border:         #E2E8E2    (subtle green-tinted border)

  Dark mode:
  --surface:        #0F1A0F
  --surface-card:   #1A2B1A
  --text-primary:   #E8F0E8
  --border:         #2D3D2D

SPACING: 4px base grid. Card padding: 16px mobile, 24px desktop.
CORNERS: 12px for cards, 8px for buttons, 20px for pills/badges.
SHADOWS: 0 1px 3px rgba(27,122,74,0.08) — tinted green, barely there.

ICONOGRAPHY: Lucide React (already in shadcn). Supplement with custom
food/nutrition SVGs for: roti, rice bowl, dal, sabzi, chai, water glass.
```

### 1.4 Navigation Architecture

```
MOBILE (primary — design mobile-first):
┌─────────────────────────────────────┐
│                                     │
│          [Page Content]             │
│                                     │
│                                     │
├─────────────────────────────────────┤
│  🏠       📝       📊       👤     │
│ Home    Log Meal  History  Profile  │
└─────────────────────────────────────┘
- Bottom tab bar, fixed, 56px height
- Active tab: filled icon + primary color label
- "Log Meal" tab is slightly raised / larger (FAB-style center button)

DESKTOP (progressive enhancement):
┌──────┬──────────────────────────────┐
│      │                              │
│ SIDE │     [Page Content]           │
│ BAR  │                              │
│      │                              │
│ 🏠   │                              │
│ 📝   │                              │
│ 📊   │                              │
│ 👤   │                              │
│      │                              │
└──────┴──────────────────────────────┘
- Collapsible sidebar, 240px expanded, 64px collapsed
- Same 4 sections as mobile tabs
```

---

## 2. UX BEST PRACTICES — APPLIED TO NUTRITRACK

---

### 2.1 The #1 UX Law for Calorie Trackers

**Reduce friction to log. Everything else is secondary.**

The research from every successful tracker confirms this: users abandon apps within 2 weeks because logging feels like a chore. Every design decision must be filtered through: "Does this make logging faster or slower?"

### 2.2 UX Principles for Each Screen

```
PRINCIPLE                         HOW WE APPLY IT
──────────────────────────────────────────────────────────────────────

1. TIME TO LOG < 15 SECONDS       Voice-first: tap mic → speak → done.
                                   No intermediate screens, no "what meal
                                   type?" gate before input. Auto-detect
                                   meal type from time of day.

2. SHOW PROGRESS, NOT WORK        Dashboard leads with a single number:
                                   "1,420 / 2,100 cal" — not a data dump.
                                   Expand to details on tap, not by default.

3. CELEBRATE SMALL WINS           After logging: brief confetti animation +
                                   "+420 cal logged ✓" toast. Not intrusive,
                                   gone in 2 seconds. Streak counter visible
                                   but not shoved in face.

4. ESTIMATE > PERFECTION          Default to "standard portion" estimates.
                                   Show "~" before estimated values to set
                                   honest expectations. Users can refine
                                   but shouldn't HAVE to.

5. CONTEXTUAL DEFAULTS            Auto-fill meal type from time of day.
                                   Show recently logged foods at the top.
                                   Pre-populate common combos ("roti + dal"
                                   is one tap after the first time).

6. PROGRESSIVE DISCLOSURE         Dashboard: today's calories + macro ring.
                                   Tap → daily breakdown with per-meal cards.
                                   Tap meal → item-level detail.
                                   Never show all 3 levels simultaneously.

7. FORGIVING INPUT                Accept: "2 roti dal sabzi", "breakfast:
                                   poha and chai", "had rice and chicken
                                   for lunch". Don't enforce a format.
                                   LLM handles the parsing.

8. UNDO > CONFIRM                 Log meal immediately on submit. Show
                                   "Undo" toast for 5 seconds instead of
                                   a "Are you sure?" modal. Faster flow.

9. FAMILIAR MEASURES              "1 katori", "1 bowl", "1 plate",
                                   "1 cup", "1 piece" — not grams.
                                   Show grams in fine print for accuracy.

10. GLANCEABLE DASHBOARD          The entire daily summary must be readable
                                   without scrolling on a phone screen.
                                   Above-the-fold: calorie ring + 3 macros.
```

### 2.3 User Flow Diagrams

```
FLOW 1: VOICE MEAL LOGGING (Primary Happy Path)
─────────────────────────────────────────────────

[Open App] → [Dashboard]
                │
          [Tap "Log Meal" tab]
                │
          [Log Meal Screen]
                │
        ┌───────┴───────┐
        │               │
  [Tap 🎤 Mic]    [Type in text box]
        │               │
  [Speaking...]    [Type: "2 roti dal"]
  [Pulsing ring]        │
        │               │
  [Speech → Text]       │
  [Shows in text box]   │
        │               │
        └───────┬───────┘
                │
          [Tap "Log It"]
                │
          [⏳ Parsing... skeleton cards]
          [LLM processes in 1-2 seconds]
                │
          [Review Screen]
          ┌──────────────────────┐
          │ Breakfast ☀️          │
          │                      │
          │ 🫓 Roti (2)    160cal │
          │ 🍲 Dal (1 bowl) 180cal│
          │ ~estimated            │
          │                      │
          │ Total: 340 cal       │
          │                      │
          │ [✓ Looks good]  [✏️]  │
          └──────────────────────┘
                │
          ┌─────┴──────┐
          │            │
    [Confirm]    [Edit item]
          │            │
          │      [Adjust qty]
          │      [Save edit]
          │            │
          └─────┬──────┘
                │
          [✅ Logged! +340 cal]
          [Toast: "Undo" for 5s]
                │
          [Return to Dashboard]
          [Calorie ring updates]


FLOW 2: FIRST-TIME ONBOARDING (One-time)
─────────────────────────────────────────

[Download / Open first time]
        │
  [Welcome Screen]
  "Track your Indian meals with just your voice"
  [Get Started →]
        │
  [Screen 1: Basics]
  Name, Age, Gender
  [Next →]
        │
  [Screen 2: Body]
  Weight (kg), Height (cm)
  [Next →]
        │
  [Screen 3: Goal]
  ○ Lose weight
  ○ Maintain weight
  ○ Build muscle
  [Next →]
        │
  [Screen 4: Diet]
  ○ Vegetarian
  ○ Non-vegetarian
  ○ Eggetarian
  ○ Vegan
  [Next →]
        │
  [Screen 5: Activity Level]
  ○ Sedentary (desk job)
  ○ Moderately active
  ○ Very active
  [Next →]
        │
  [Screen 6: Your Plan]
  "Your daily target: 2,100 cal"
  "Protein: 84g | Carbs: 263g | Fat: 70g"
  [Start Tracking →]
        │
  [Dashboard — empty state]
  "Log your first meal →"


FLOW 3: REVIEWING HISTORY
─────────────────────────

[History Tab]
        │
  [Date selector: ← June 5 →]
        │
  [Day View]
  ┌──────────────────────────┐
  │ ☀️ Breakfast       450 cal │
  │   Poha (1 plate)   250   │
  │   Chai (1 cup)     120   │
  │   Banana (1)        80   │
  ├──────────────────────────┤
  │ 🌤️ Lunch           680 cal │
  │   Rice (1 plate)   260   │
  │   Dal (1 bowl)     180   │
  │   Aloo gobi (1 k.) 160   │
  │   Curd (1 bowl)     80   │
  ├──────────────────────────┤
  │ 🌙 Dinner    Not logged   │
  │   [Log now →]             │
  ├──────────────────────────┤
  │ TOTAL        1,130 / 2,100│
  │ ██████████░░░░░░░  54%    │
  └──────────────────────────┘
```

---

## 3. STEP-BY-STEP BUILD INSTRUCTIONS

---

### STEP 1: Scaffold the Project (Day 1)

#### 1A: Clone Template and Clean Up

```bash
# Clone the dashboard starter
git clone https://github.com/Kiranism/next-shadcn-dashboard-starter.git nutritrack-web
cd nutritrack-web
npm install

# Remove pages we don't need
rm -rf src/app/dashboard/kanban
rm -rf src/app/dashboard/product
rm -rf src/app/dashboard/employee

# Keep: layout, auth, overview (rename to dashboard), profile
```

**Vibe coding prompt:**
```
I have cloned the next-shadcn-dashboard-starter template. I need to restructure
it for a calorie tracking app called NutriTrack. Do the following:

1. Rename "dashboard/overview" to "dashboard" (this becomes the home/dashboard)
2. Create these page routes under app/:
   - (app)/dashboard/page.tsx     → Main dashboard (calorie summary + charts)
   - (app)/log/page.tsx           → Meal logging (voice + text)
   - (app)/history/page.tsx       → Meal history diary
   - (app)/profile/page.tsx       → User profile and settings
   - (auth)/login/page.tsx        → Login (keep existing)
   - (auth)/register/page.tsx     → Registration + onboarding

3. Update the sidebar navigation config to show only:
   - Dashboard (Home icon)
   - Log Meal (PlusCircle icon)
   - History (Calendar icon)
   - Profile (User icon)

4. Add a mobile bottom tab bar component that appears below md breakpoint:
   - Fixed to bottom, 56px height, white bg with top border
   - 4 tabs with icons + labels, active state uses primary green
   - The "Log Meal" tab should have a slightly larger, colored circular icon
   - Hide the sidebar on mobile, show bottom tabs instead

5. Update the theme colors in globals.css to use:
   Primary: hsl(152, 63%, 29%) — forest green #1B7A4A
   Background: hsl(100, 33%, 98%) — warm off-white #FAFDF7
   Card: hsl(0, 0%, 100%)
   Accent: hsl(43, 96%, 56%) — amber #F59E0B

6. Install and configure fonts in layout.tsx:
   import { DM_Sans, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
   DM_Sans for headings, Plus_Jakarta_Sans for body, JetBrains_Mono for numbers

7. Create a shared layout component with:
   - Header: "NutriTrack" logo + greeting "Hi, {name}" + streak "🔥 5"
   - On mobile: compact header (just logo + streak)

Keep all existing shadcn/ui components. We'll use them throughout.
```

#### 1B: Set Up the Backend

```bash
# Install uv if not already installed
curl -LsSf https://astral.sh/uv/install.sh | sh

# Create the project
uv init nutritrack-backend
cd nutritrack-backend

# Core framework
uv add fastapi uvicorn[standard] sqlalchemy[asyncio] asyncpg
uv add alembic python-dotenv pydantic-settings bcrypt python-jose[cryptography]
uv add celery redis httpx

# LangChain core + model providers (provider-agnostic LLM access)
uv add langchain langchain-core langchain-community
uv add langchain-anthropic              # Claude (Sonnet, Haiku, Opus)
uv add langchain-openai                 # OpenAI + Azure OpenAI + Azure AI Foundry
# uv add langchain-google-genai         # Gemini (uncomment when needed)

# Embeddings + Vector DB (via LangChain for swappable providers)
uv add langchain-huggingface            # local embeddings (sentence-transformers under the hood)
uv add langchain-qdrant                 # Qdrant ↔ LangChain integration
uv add qdrant-client                    # direct Qdrant SDK for collection admin ops

# Dev dependencies
uv add --dev pytest pytest-asyncio httpx ruff
```

> **Why LangChain?** Wrapping LLM and embedding calls through LangChain means
> you can swap Claude for GPT-4o, Azure AI Foundry models, or Gemini by
> changing a single env var (`LLM_PROVIDER`). No service code rewrites.
> The same applies to embeddings — start with free local HuggingFace
> embeddings, switch to OpenAI `text-embedding-3-small` later if needed.

**Vibe coding prompt:**
```
Create the FastAPI backend project structure for NutriTrack:

nutritrack-backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app, CORS, lifespan
│   ├── config.py            # Settings from env vars using pydantic-settings
│   ├── database.py          # async SQLAlchemy engine + session maker
│   ├── dependencies.py      # get_db, get_current_user dependencies
│   ├── llm_factory.py       # Provider-agnostic LLM + Embeddings factory
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py          # User ORM model
│   │   ├── food.py          # Food item ORM model
│   │   ├── meal.py          # MealLog + MealItem ORM models
│   │   └── daily.py         # DailyNutrition ORM model
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── user.py          # Pydantic schemas for user CRUD
│   │   ├── food.py          # Food search request/response
│   │   ├── meal.py          # Meal log request/response
│   │   └── nutrition.py     # Daily nutrition response
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── auth.py          # /api/auth/ login, register
│   │   ├── users.py         # /api/users/ profile
│   │   ├── meals.py         # /api/meals/ log, history, edit, delete
│   │   ├── foods.py         # /api/foods/ search
│   │   └── nutrition.py     # /api/nutrition/ daily, today, weekly
│   ├── services/
│   │   ├── __init__.py
│   │   ├── meal_parser.py   # LangChain-based meal parsing (provider-agnostic)
│   │   ├── food_lookup.py   # LangChain Qdrant + Postgres food search
│   │   ├── nutrition.py     # Calorie calculation, daily aggregation
│   │   └── auth.py          # JWT token creation, password hashing
│   └── utils/
│       ├── __init__.py
│       └── indian_portions.py  # Standard Indian portion sizes dict
├── alembic/
│   └── versions/
├── alembic.ini
├── pyproject.toml             # managed by uv (replaces requirements.txt)
├── uv.lock                    # auto-generated lockfile
├── .env.example
├── docker-compose.yml         # Postgres + Redis + Qdrant
└── Dockerfile

Implementation details:
- database.py: use create_async_engine with asyncpg
- config.py: Settings class with these fields:
    DATABASE_URL, REDIS_URL, QDRANT_URL,
    # LLM provider config (switch via env var)
    LLM_PROVIDER: str = "anthropic"  # "anthropic" | "azure" | "openai"
    ANTHROPIC_API_KEY: str | None = None
    AZURE_OPENAI_ENDPOINT: str | None = None
    AZURE_OPENAI_API_KEY: str | None = None
    AZURE_OPENAI_DEPLOYMENT: str | None = None
    AZURE_OPENAI_API_VERSION: str = "2024-12-01-preview"
    OPENAI_API_KEY: str | None = None
    # Embeddings provider config
    EMBEDDING_PROVIDER: str = "huggingface"  # "huggingface" | "openai" | "azure"
    EMBEDDING_MODEL: str = "all-MiniLM-L6-v2"
    # Auth
    JWT_SECRET, JWT_ALGORITHM="HS256", JWT_EXPIRE_MINUTES=10080

- llm_factory.py: Provider factory that returns the right LangChain model:

    from langchain_anthropic import ChatAnthropic
    from langchain_openai import ChatOpenAI, AzureChatOpenAI
    from langchain_huggingface import HuggingFaceEmbeddings
    from langchain_openai import OpenAIEmbeddings, AzureOpenAIEmbeddings

    def get_chat_model(settings) -> BaseChatModel:
        match settings.LLM_PROVIDER:
            case "anthropic":
                return ChatAnthropic(
                    model="claude-sonnet-4-20250514",
                    api_key=settings.ANTHROPIC_API_KEY,
                    max_tokens=1024,
                )
            case "azure":
                return AzureChatOpenAI(
                    azure_endpoint=settings.AZURE_OPENAI_ENDPOINT,
                    api_key=settings.AZURE_OPENAI_API_KEY,
                    azure_deployment=settings.AZURE_OPENAI_DEPLOYMENT,
                    api_version=settings.AZURE_OPENAI_API_VERSION,
                )
            case "openai":
                return ChatOpenAI(
                    model="gpt-4o",
                    api_key=settings.OPENAI_API_KEY,
                )
            case _:
                raise ValueError(f"Unknown LLM_PROVIDER: {settings.LLM_PROVIDER}")

    def get_embeddings(settings) -> Embeddings:
        match settings.EMBEDDING_PROVIDER:
            case "huggingface":
                return HuggingFaceEmbeddings(
                    model_name=settings.EMBEDDING_MODEL  # default: all-MiniLM-L6-v2
                )
            case "openai":
                return OpenAIEmbeddings(
                    model="text-embedding-3-small",
                    api_key=settings.OPENAI_API_KEY,
                )
            case "azure":
                return AzureOpenAIEmbeddings(
                    azure_endpoint=settings.AZURE_OPENAI_ENDPOINT,
                    api_key=settings.AZURE_OPENAI_API_KEY,
                )
            case _:
                raise ValueError(f"Unknown EMBEDDING_PROVIDER: {settings.EMBEDDING_PROVIDER}")

- main.py: app = FastAPI(title="NutriTrack API", version="0.1.0")
  Add CORSMiddleware allowing localhost:3000
  Add lifespan for startup/shutdown (init DB, init LLM + embeddings via factory)
- docker-compose.yml: postgres:16, redis:7-alpine, qdrant/qdrant:latest
  with named volumes for data persistence

Write all the boilerplate code. Every file should be functional,
not just stubs. Use Python 3.11+ syntax (match statements OK).
uv manages the virtualenv and lockfile automatically — no venv activation needed.
Run the dev server with: uv run uvicorn app.main:app --reload
```

---

### STEP 2: Indian Food Database (Days 2–4)

#### 2A: Prepare the IFCT Data

The IFCT 2017 tables are in PDF form. The practical approach is to manually curate the most common 300 foods from IFCT + supplement with USDA data for the rest.

**Vibe coding prompt:**
```
Create a comprehensive Indian food nutrition CSV file (indian_foods_seed.csv)
with at least 200 entries covering these categories. For each food item include:
food_name, food_name_hindi, food_name_marathi, category, region, source,
serving_size_g, serving_description, calories_per_100g, protein_g, carbs_g,
fat_g, fiber_g, sugar_g, sodium_mg, iron_mg, calcium_mg, vitamin_c_mg

Categories and example items to include (minimum per category):

GRAINS & CEREALS (25 items):
  wheat roti/chapati, paratha (plain, aloo, gobi, methi), naan, bhakri (jowar),
  puri, phulka, rice (white cooked, brown cooked, jeera rice, pulao, biryani rice),
  poha (flattened rice cooked), upma, dosa (plain, masala, rava), idli, uttapam,
  bread (white, brown), oats porridge, daliya/broken wheat, sabudana khichdi,
  thalipeeth, thepla, makki roti, appam, puttu

DALS & LEGUMES (20 items):
  toor/arhar dal, moong dal (yellow, green), masoor dal, chana dal, urad dal,
  rajma (cooked), chole/chana (cooked), lobhia/black-eyed peas, sprouts (moong),
  sambar, dal tadka, dal fry, dal makhani, pithla/zunka,
  usal (matki), misal pav (gravy only), rasam

VEGETABLES (30 items):
  aloo gobi, aloo matar, bhindi fry, baingan bharta, palak (cooked),
  cabbage sabzi, mixed veg, lauki/bottle gourd, tinda, karela/bitter gourd,
  green beans, gajar/carrot (raw, cooked), cucumber, tomato, onion (raw),
  capsicum, methi leaves (cooked), drumstick, raw banana sabzi,
  pav bhaji, veg kolhapuri, avial, poriyal, kootu, undhiyu

DAIRY (15 items):
  milk (full cream, toned, double toned), curd/dahi (plain),
  paneer (raw, cooked in gravy), buttermilk/chaas, lassi (sweet, salted),
  ghee (1 tsp=5g, 1 tbsp=15g), butter (1 pat=10g), cheese (processed),
  raita (boondi, cucumber), kheer, mishti doi, shrikhand

PROTEINS - NON-VEG (20 items):
  chicken curry (bone-in), chicken tikka, tandoori chicken, butter chicken,
  egg (boiled, fried, omelette, bhurji), fish curry (general), fried fish,
  prawn curry, mutton curry, keema, chicken biryani, egg biryani,
  fish fry, chicken 65, kebab (seekh, shammi)

SNACKS & STREET FOOD (20 items):
  samosa (1 pc), vada pav, pav bhaji, bhel puri, sev puri,
  kachori, pakora/bhajia (mixed, onion), medu vada, bonda,
  pani puri (6 pcs), dabeli, aloo tikki, bread pakora, cutlet,
  murukku/chakli, namkeen mixture, chivda, roasted chana

FRUITS (15 items):
  banana, apple, mango (1 medium), papaya, guava, chikoo/sapota,
  grapes, pomegranate, watermelon, orange/mosambi, pineapple,
  custard apple, jackfruit, coconut (fresh, dry)

BEVERAGES (10 items):
  chai (milk tea), black tea, filter coffee, cold coffee,
  nimbu pani, coconut water, mango lassi, sugarcane juice,
  jaljeera, buttermilk

SWEETS & DESSERTS (15 items):
  gulab jamun (1 pc), rasgulla (1 pc), jalebi (1 pc), ladoo (besan, motichoor),
  barfi (plain), halwa (suji, gajar), payasam, kulfi (1 stick),
  modak (1 pc), puran poli, malpua, sandesh, peda, chikki (1 pc)

CONDIMENTS & ADD-ONS (10 items):
  pickle (mango, lime — 1 tbsp), chutney (green, coconut, tamarind),
  papad (roasted, fried), salad (kachumber), mukhwas

Use data from IFCT 2017 reference values where available. For compound dishes
(chicken curry, dal makhani), use typical restaurant/home-cooked preparation values.
All per_100g values. Mark source as "ifct" for raw ingredients, "computed" for dishes.
```

#### 2B: Build the Food Ingestion Pipeline

**Vibe coding prompt:**
```
Write a Python script seed_foods.py that:

1. Reads indian_foods_seed.csv
2. Connects to Postgres using async SQLAlchemy
3. Creates/ensures the foods table exists (run alembic migration first)
4. For each row:
   a. Insert into foods table
   b. Create an embedding text string:
      "{food_name} {food_name_hindi} {food_name_marathi} {category} {region}
       {serving_description} calories:{calories_per_100g}"
5. Use LangChain HuggingFaceEmbeddings to generate vectors:
   from langchain_huggingface import HuggingFaceEmbeddings
   embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
   vectors = embeddings.embed_documents(all_embedding_strings)  # batch encode
6. Upsert all vectors into Qdrant collection "foods" using qdrant_client:
   - Collection: vectors_config=VectorParams(size=384, distance=Distance.COSINE)
   - Payload per point: food_id, food_name, food_name_hindi, category,
     calories_per_100g, serving_size_g, serving_description

   Alternatively, use LangChain's QdrantVectorStore.from_texts() for a
   simpler one-liner that handles collection creation + upserting:
   from langchain_qdrant import QdrantVectorStore
   vectorstore = QdrantVectorStore.from_texts(
       texts=all_embedding_strings,
       embedding=embeddings,
       collection_name="foods",
       url=settings.QDRANT_URL,
       metadatas=[{...payload...} for each food],
   )

7. Print summary: "{N} foods inserted, {N} vectors upserted"

Include error handling for duplicate foods (upsert behavior).
Use batch operations for both Postgres and Qdrant for efficiency.
Run with: uv run python seed_foods.py
```

#### 2C: Build the Food Search API

**Vibe coding prompt:**
```
Create a food search service and endpoint:

File: services/food_lookup.py
class FoodLookupService:

    def __init__(self, embeddings: Embeddings, qdrant_url: str):
        """
        Initialize with LangChain embeddings (provider-agnostic)
        and Qdrant connection. The embeddings object comes from
        llm_factory.get_embeddings() — could be HuggingFace, OpenAI, or Azure.
        """
        self.embeddings = embeddings
        self.vectorstore = QdrantVectorStore(
            client=QdrantClient(url=qdrant_url),
            collection_name="foods",
            embedding=embeddings,
        )

    async def search(self, query: str, limit: int = 10) -> list[FoodSearchResult]:
        """
        Hybrid search: vector similarity + text fallback

        Strategy:
        1. Use LangChain vectorstore similarity search:
           results = self.vectorstore.similarity_search_with_score(query, k=20)
        2. If < 3 results with score > 0.5,
           fall back to Postgres ILIKE search:
           SELECT * FROM foods WHERE food_name ILIKE '%{query}%'
           OR food_name_hindi ILIKE '%{query}%'
        3. Merge and deduplicate results
        4. Return top {limit} results sorted by relevance score

        Handle Hinglish: "paneer" should match "पनीर"
        Handle typos: "chappati" should match "chapati"
        """

    async def get_by_id(self, food_id: int) -> Food | None:
        """Direct lookup by ID"""

    async def get_portion_grams(self, food_name: str,
                                 quantity_desc: str) -> float:
        """
        Convert "1 bowl", "2 pieces", "1 plate" to grams
        using the INDIAN_PORTIONS lookup table.
        If not found, return the food's default serving_size_g.
        """

File: utils/indian_portions.py
INDIAN_PORTIONS = {
    # Flatbreads
    "roti": 40, "chapati": 40, "phulka": 35, "paratha": 60,
    "stuffed paratha": 80, "naan": 80, "kulcha": 75,
    "puri": 30, "bhakri": 50, "bhatura": 70,
    "dosa": 60, "masala dosa": 100, "rava dosa": 70,
    "uttapam": 120, "appam": 40, "thepla": 45,
    "thalipeeth": 60, "makki roti": 55,

    # Measures
    "bowl": 200, "katori": 150, "small bowl": 120,
    "plate": 200, "small plate": 150,
    "cup": 200, "glass": 250, "tall glass": 350,
    "piece": None,  # depends on food
    "slice": None,
    "tablespoon": 15, "teaspoon": 5,
    "handful": 30,

    # Specific items
    "idli": 40, "vada": 50, "medu vada": 60,
    "samosa": 60, "pakora": 20, "bhajia": 20,
    "gulab jamun": 40, "rasgulla": 40, "ladoo": 35,
    "modak": 35, "barfi": 25, "jalebi": 30,
    "pav": 40, "bread slice": 30,
}

# Compound quantity patterns
# "2 rotis" → food="roti", qty=2, grams=2*40=80
# "1 bowl dal" → food="dal", qty=1, grams=1*200=200
# "half plate rice" → food="rice", qty=0.5, grams=0.5*200=100
# "double roti" → food="roti", qty=2, grams=2*40=80

File: routers/foods.py
GET /api/foods/search?q={query}&limit=10
Response: {results: [{id, name, name_hindi, category, calories_per_100g,
           serving_size_g, serving_description, relevance_score}]}
```

---

### STEP 3: Authentication and User Profile (Days 4–5)

#### 3A: Auth Backend

**Vibe coding prompt:**
```
Implement authentication for NutriTrack API:

File: services/auth.py
- hash_password(password: str) → str  (bcrypt)
- verify_password(plain: str, hashed: str) → bool
- create_access_token(user_id: str, expires_delta: timedelta) → str  (python-jose JWT)
- decode_token(token: str) → dict  (raises HTTPException 401 on invalid/expired)

File: dependencies.py
- get_current_user: extracts Bearer token from Authorization header,
  decodes JWT, queries user from DB, returns User model.
  Raises 401 if token invalid or user not found.

File: routers/auth.py
POST /api/auth/register
  Body: {email, password, name}
  - Validate email format
  - Check email not already registered (409 Conflict)
  - Hash password, create user
  - Return JWT token + user profile
  Response: {access_token, token_type: "bearer", user: {id, email, name}}

POST /api/auth/login
  Body: {email, password}
  - Verify credentials
  - Return JWT token + user profile
  Response: {access_token, token_type: "bearer", user: {id, email, name}}

File: routers/users.py (all routes require authentication)
GET /api/users/me
  - Return current user profile

PUT /api/users/profile
  Body: {name?, age?, gender?, weight_kg?, height_cm?,
         goal?, diet_pref?, activity_level?, home_cuisine?}
  - Update provided fields
  - If weight, height, age, gender, goal, or activity_level changed:
    recalculate daily_calorie_target using Mifflin-St Jeor:
    Male BMR = 10×weight + 6.25×height - 5×age + 5
    Female BMR = 10×weight + 6.25×height - 5×age - 161
    TDEE = BMR × activity_factor
    (sedentary=1.2, lightly_active=1.375, moderate=1.55, active=1.725, very_active=1.9)
    Target = TDEE + goal_adjustment (lose=-500, maintain=0, gain=+300)
  - Also compute macro targets:
    Protein: 0.8×weight_kg grams (or 1.2×weight if goal=gain)
    Fat: 25% of target calories / 9
    Carbs: remaining calories / 4
  Response: full user profile including computed calorie and macro targets

Keep token expiry at 7 days (10080 minutes).
```

#### 3B: Onboarding Flow (Frontend)

**Vibe coding prompt:**
```
Create a multi-step onboarding flow in Next.js for new users:

File: app/(auth)/register/page.tsx

Design: Full-screen, mobile-optimized, one question per screen with
smooth slide-left/right transitions.

Step 1: Welcome
  - "NutriTrack" logo (large, centered)
  - Tagline: "Track your Indian meals with just your voice"
  - Three feature highlights with icons:
    🎤 "Speak your meals naturally"
    🍛 "Built for Indian food"
    📊 "See your nutrition trends"
  - [Get Started] button (full-width, primary green)
  - [Already have an account? Login] link

Step 2: Create Account
  - Email input (with validation)
  - Password input (with show/hide toggle, min 8 chars)
  - Name input
  - [Continue →]

Step 3: About You
  - Age: number input with +/- stepper
  - Gender: M / F / Other — pill toggle buttons
  - [Continue →]

Step 4: Your Body
  - Weight: number input in kg (with 0.5 increments)
  - Height: number input in cm (show ft/in equivalent below)
  - [Continue →]

Step 5: Your Goal
  - Three large selectable cards (only one active):
    📉 "Lose Weight" — "Reduce body fat gradually"
    ⚖️ "Maintain" — "Keep my current weight"
    💪 "Build Muscle" — "Gain lean mass"
  - [Continue →]

Step 6: Diet Preference
  - Four selectable pill buttons:
    🥬 Vegetarian  |  🍳 Eggetarian  |  🍗 Non-veg  |  🌱 Vegan
  - [Continue →]

Step 7: Activity Level
  - Three options with illustrations:
    🪑 Sedentary — "Desk job, minimal exercise"
    🚶 Moderate — "Exercise 3-4 times/week"
    🏃 Active — "Daily exercise or physical job"
  - [Continue →]

Step 8: Your Plan (computed result screen)
  - Animated counter that ticks up to the daily calorie target
  - "Your Daily Target"
  - Large number: "2,100 cal"
  - Macro targets below in colored pills:
    🟦 Protein: 84g  |  🟧 Carbs: 263g  |  🟥 Fat: 70g
  - "Based on your profile. You can adjust anytime."
  - [Start Tracking 🎉] button

Use React Hook Form for state management across steps.
Use framer-motion (or CSS transitions) for step transitions.
Store progress in localStorage in case user closes mid-flow.
Submit all data to POST /api/auth/register then PUT /api/users/profile.
On completion, store JWT in httpOnly cookie and redirect to /dashboard.
Use a progress bar at the top showing steps 1-8.
```

---

### STEP 4: Voice and Text Meal Logging — THE CORE (Days 6–10)

This is the most critical feature. Get this right and the app has a reason to exist.

#### 4A: LLM Meal Parser Service (Backend)

**Vibe coding prompt:**
```
Build the meal parsing service using LangChain with structured output (provider-agnostic):

File: services/meal_parser.py

from pydantic import BaseModel, Field
from langchain_core.language_models import BaseChatModel
from app.llm_factory import get_chat_model
from app.config import settings

# ── Pydantic schemas for structured LLM output ──

class ParsedItem(BaseModel):
    food_name: str = Field(description="Food name as user said it")
    food_name_english: str = Field(description="Standardized English food name for DB lookup")
    quantity_description: str = Field(description="Human-readable quantity: '2 rotis', '1 bowl'")
    estimated_grams: float = Field(description="Estimated weight in grams")
    is_estimated: bool = Field(description="True if portion was inferred, not stated")
    confidence: float = Field(ge=0.0, le=1.0, description="Confidence in identification")

class ParsedMeal(BaseModel):
    meal_type: str = Field(description="breakfast, lunch, dinner, or snack")
    items: list[ParsedItem]

class MealParserService:
    def __init__(self):
        # Get the LLM from factory — could be Claude, GPT-4o, or Azure
        self.llm: BaseChatModel = get_chat_model(settings)
        # Bind structured output — works identically across all providers
        self.structured_llm = self.llm.with_structured_output(ParsedMeal)

    SYSTEM_PROMPT = """You are NutriTrack's meal parser, specialized in Indian food.
Your job: take a user's natural-language description of what they ate, and extract
structured food items with quantities.

LANGUAGE HANDLING:
- Accept English, Hindi, Hinglish, Marathi seamlessly
- "do roti aur dal" → 2 roti + 1 bowl dal
- "ek plate poha, chai" → 1 plate poha + 1 cup chai
- "subah mein paratha khaya" → breakfast, 1 paratha

PORTION ESTIMATION TABLE (memorize these):
Flatbreads: roti=40g, paratha(plain)=60g, paratha(stuffed)=80g, naan=80g,
  puri=30g, bhakri=50g, dosa(plain)=60g, dosa(masala)=100g,
  idli=40g, uttapam=120g, thepla=45g
Rice: 1 plate=200g, 1 bowl=150g, 1 katori=120g
Dal/Curry: 1 bowl=200g, 1 katori=150g
Sabzi: 1 katori=150g, 1 bowl=180g
Beverages: 1 cup chai/coffee=150ml, 1 glass lassi/juice=250ml
  1 glass milk=200ml, 1 glass water=250ml
Snacks: samosa=60g, vada pav=150g(total), pakora=20g each

QUANTITY MODIFIERS:
- "half" or "aadha" = 0.5× standard
- "double" or "extra" = 2× standard
- "little" or "thoda" = 0.5× standard
- "large" or "bada" = 1.5× standard
- No quantity mentioned = assume 1 standard portion

MEAL TYPE INFERENCE:
If not specified, infer from context or common Indian timing:
- Before 11am → breakfast
- 11am to 3pm → lunch
- 3pm to 6pm → snack
- After 6pm → dinner
If time not available and cannot infer, set meal_type to "lunch" as default.

COMPOUND DISH RULES:
- If a dish is a single recognizable item (butter chicken, dal makhani, biryani),
  keep it as ONE item — do not decompose into ingredients.
- If user lists components ("rice, dal, sabzi, curd"), keep each separate.
- Biryani includes rice — do not add separate rice.
- "Thali" with no specifics = assume: 2 roti + 1 dal + 1 sabzi + rice + salad + papad"""

    async def parse_meal(self, raw_input: str,
                          meal_type_hint: str | None = None,
                          time_of_day: str | None = None) -> ParsedMeal:
        """
        Send raw meal text to LLM, get structured ParsedMeal back.
        Uses LangChain's with_structured_output() — works identically
        whether the underlying model is Claude, GPT-4o, or Azure.
        """
        user_msg = raw_input
        if meal_type_hint:
            user_msg += f"\n[Meal type: {meal_type_hint}]"
        if time_of_day:
            user_msg += f"\n[Time: {time_of_day}]"

        messages = [
            ("system", self.SYSTEM_PROMPT),
            ("human", user_msg),
        ]

        # This single call works across ALL LangChain-supported providers:
        # - ChatAnthropic → uses Claude tool_use under the hood
        # - AzureChatOpenAI → uses OpenAI function_calling under the hood
        # - ChatOpenAI → uses OpenAI function_calling under the hood
        # LangChain handles the provider-specific plumbing automatically.
        result: ParsedMeal = await self.structured_llm.ainvoke(messages)
        return result

Write the complete service with:
- ParsedMeal and ParsedItem Pydantic models (shown above)
- Error handling for API failures (retry once, then graceful error)
- Input sanitization (strip, limit to 500 chars)
- Caching: hash the normalized input, check Redis before calling LLM.
  Cache hit → return cached result (saves API cost for "2 roti dal" etc.)
- Logging: log every parse request + response for quality monitoring

KEY LANGCHAIN BENEFIT:
To switch from Claude to Azure, you only change your .env file:
  LLM_PROVIDER=anthropic  →  LLM_PROVIDER=azure
  AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
  AZURE_OPENAI_API_KEY=your-key
  AZURE_OPENAI_DEPLOYMENT=gpt-4o
No code changes needed — the factory in llm_factory.py handles it.
```

#### 4B: Meal Logging Endpoint (Backend)

**Vibe coding prompt:**
```
Create the meal logging endpoint that chains parsing → food lookup → nutrition calc → save:

File: routers/meals.py

POST /api/meals/log
  Headers: Authorization: Bearer {token}
  Body: {
    raw_input: str,           # "2 roti, dal, aloo gobi, curd"
    input_type: "voice" | "text",
    meal_type?: str,          # optional override
    logged_at?: datetime      # optional, defaults to now()
  }

  Flow:
  1. Call MealParserService.parse_meal(raw_input) → ParsedMeal
  2. For each parsed item:
     a. FoodLookupService.search(item.food_name_english) → best match food
     b. Determine grams:
        - If item.estimated_grams is reasonable (10-2000g), use it
        - Cross-check with food.serving_size_g × parsed quantity
        - If > 50% deviation, prefer the food DB's serving size
     c. Calculate nutrition:
        calories = food.calories_per_100g × grams / 100
        protein = food.protein_g × grams / 100
        carbs = food.carbs_g × grams / 100
        fat = food.fat_g × grams / 100
        fiber = food.fiber_g × grams / 100
     d. Create MealItem record
  3. Create MealLog record with totals
  4. Upsert DailyNutrition aggregate for that date
  5. Return response with all items + totals

  Response: {
    meal_log_id: uuid,
    meal_type: str,
    logged_at: datetime,
    items: [{
      id: uuid,
      food_name: str,
      food_name_hindi: str,
      quantity_description: str,
      quantity_grams: float,
      calories: float,
      protein_g: float,
      carbs_g: float,
      fat_g: float,
      is_estimated: bool,
      confidence: float,
      matched_food_id: int | null  # null if no DB match found
    }],
    totals: {
      calories: float,
      protein_g: float,
      carbs_g: float,
      fat_g: float,
      fiber_g: float
    }
  }

GET /api/meals/history?date=2026-06-05
  Returns all meals for a date, grouped by meal_type, with items.

DELETE /api/meals/{meal_log_id}
  Soft-deletes the meal log and recalculates daily aggregate.

PUT /api/meals/items/{item_id}
  Body: {quantity_grams?: float, quantity_description?: str, food_id?: int}
  Recalculates that item's nutrition and updates the meal log totals + daily aggregate.

Also add:
GET /api/meals/recent-foods?limit=10
  Returns the user's most frequently logged foods (for autocomplete).
```

#### 4C: Voice and Text Input UI (Frontend)

**Vibe coding prompt:**
```
Build the Log Meal page — the most important screen in the app.

File: app/(app)/log/page.tsx

LAYOUT (mobile-first):
┌─────────────────────────────┐
│ ← Log Meal            ☀️🌙  │  ← meal type indicator
├─────────────────────────────┤
│                             │
│   [Breakfast] [Lunch]       │  ← pill toggle, auto-selected
│   [Dinner]  [Snack]         │     from time of day
│                             │
│  ┌─────────────────────────┐│
│  │ Type or speak your meal ││  ← text input with mic icon
│  │ e.g., "2 roti, dal,    ││
│  │ aloo gobi, and curd"   ││
│  └─────────────────────────┘│
│                             │
│        ┌──────────┐         │
│        │    🎤    │         │  ← large circular mic button
│        │  66px    │         │     primary green bg
│        └──────────┘         │
│     "Tap to speak"          │
│                             │
│  ─── Recent Foods ────────  │
│  🫓 2 Roti + Dal    [+]    │  ← quick-add from history
│  🍚 Rice + Sambar   [+]    │
│  ☕ Chai             [+]    │
│                             │
│  [Log It →]                 │  ← submit button, full-width
│                             │
└─────────────────────────────┘

STATES:

1. IDLE STATE (shown above)
   - Meal type auto-selected from time
   - Text input focused-ready
   - Recent foods visible for quick tap

2. RECORDING STATE (when mic pressed)
   - Mic button turns red with pulsing ring animation
   - Text: "Listening..." with live transcript appearing
   - Cancel button appears
   - CSS: ring animation using @keyframes pulse

3. LOADING STATE (after submit)
   - "Log It" button shows spinner
   - Skeleton cards appear where results will show
   - Text: "Understanding your meal..."

4. REVIEW STATE (after parsing complete)
   Replace the input area with parsed results:
   ┌─────────────────────────────┐
   │ ☀️ Breakfast                 │
   │                             │
   │ ┌─────────────────────────┐ │
   │ │ 🫓 Roti          ×2    │ │
   │ │    80g · 160 cal       │ │
   │ │    P:5g C:28g F:3g     │ │
   │ │              [✏️ Edit]  │ │
   │ └─────────────────────────┘ │
   │ ┌─────────────────────────┐ │
   │ │ 🍲 Dal (toor)    1 bowl│ │
   │ │    ~200g · 180 cal     │ │ ← "~" indicates estimated
   │ │    P:9g C:24g F:5g     │ │
   │ │    ⚡ estimated  [✏️]   │ │
   │ └─────────────────────────┘ │
   │ ┌─────────────────────────┐ │
   │ │ 🥘 Aloo Gobi    1 katori│ │
   │ │    ~150g · 160 cal     │ │
   │ │    P:3g C:18g F:8g     │ │
   │ │    ⚡ estimated  [✏️]   │ │
   │ └─────────────────────────┘ │
   │                             │
   │ ──────────────────────────  │
   │  Total: 500 cal             │
   │  Protein: 17g               │
   │  Carbs: 70g  Fat: 16g      │
   │                             │
   │ [✓ Looks Good]  [+ Add More]│
   └─────────────────────────────┘

5. CONFIRMED STATE
   - Brief confetti animation (2 seconds, use canvas-confetti or CSS)
   - Toast notification: "✓ 500 cal logged"
   - Auto-redirect to Dashboard after 2 seconds
   - Show "Undo" button in toast (available for 5 seconds)

IMPLEMENTATION DETAILS:

Voice input:
- Use the Web Speech API (SpeechRecognition)
- Set lang to 'en-IN' (handles Hinglish well)
- Show real-time interim results in the text box
- On end: populate text input with final transcript
- Fallback for browsers without Web Speech API: show text-only mode

Edit modal (when user taps ✏️ on an item):
- Slide-up bottom sheet (shadcn/ui Sheet)
- Food name (editable text, with autocomplete search)
- Quantity: slider from 0.5x to 3x of current portion
  OR manual gram input
- Calories recalculate in real-time as slider moves
- [Save Changes] button

Error handling:
- If speech recognition fails: "Couldn't hear that. Try typing instead."
- If LLM parsing fails: "Couldn't understand the meal. Try being more specific."
  Show the text input pre-filled so user can edit and retry.
- If a food item can't be matched: show item with "⚠️ Not in database"
  and let user search and select the correct food manually.

Use these shadcn/ui components: Button, Input, Card, Badge, Sheet,
Tabs (for meal type), Skeleton (loading state), Sonner (toast).
Use Tailwind for all layout and responsive design.
Use React Query (TanStack Query) for the POST mutation with loading states.
```

#### 4D: Edit Item Bottom Sheet

**Vibe coding prompt:**
```
Build the meal item edit bottom sheet component:

File: components/meal/EditItemSheet.tsx

Props: {
  item: MealItem,
  isOpen: boolean,
  onClose: () => void,
  onSave: (updatedItem: MealItem) => void
}

LAYOUT:
┌─────────────────────────────┐
│ ── drag handle ──           │  ← swipe down to dismiss
│                             │
│ Edit Item                 ✕ │
│                             │
│ Food: [Toor Dal         🔍] │  ← editable, with search
│                             │
│ Portion                     │
│ ○ 1 katori  ○ 1 bowl       │  ← preset portion options
│ ○ Half      ○ Custom        │
│                             │
│ [━━━━━━━━━●━━━━━] 200g     │  ← slider with gram display
│  50g              500g      │
│                             │
│ ┌─────────────────────────┐ │
│ │ Calories     180 cal    │ │  ← updates live as slider moves
│ │ Protein      9.0g       │ │
│ │ Carbs        24.0g      │ │
│ │ Fat          5.0g       │ │
│ └─────────────────────────┘ │
│                             │
│ [Save Changes]              │  ← full-width primary button
└─────────────────────────────┘

BEHAVIOR:
- When slider moves, recalculate all nutrition values in real-time:
  newCalories = food.calories_per_100g × newGrams / 100
- When food is changed via search:
  - Open a search dropdown (hits GET /api/foods/search?q=...)
  - On select, update all values with new food's data
- Preset portions adjust slider position:
  "1 katori" = 150g, "1 bowl" = 200g, "Half" = 50% of current
- "Custom" activates a manual number input for grams
- Save triggers PUT /api/meals/items/{item_id} and
  invalidates the meal query cache

Use shadcn/ui Sheet (from bottom), Slider, RadioGroup, Input.
Animate the nutrition values with a brief number transition.
```

---

### STEP 5: Dashboard with Charts (Days 11–13)

#### 5A: Nutrition Summary APIs

**Vibe coding prompt:**
```
Build the nutrition data endpoints:

File: routers/nutrition.py

GET /api/nutrition/today
  Returns today's nutrition summary for the current user.
  Response: {
    date: str,
    calories: {consumed: float, target: float, percentage: float},
    protein: {consumed_g: float, target_g: float},
    carbs: {consumed_g: float, target_g: float},
    fat: {consumed_g: float, target_g: float},
    fiber: {consumed_g: float, target_g: float},
    meals_logged: int,
    remaining_calories: float
  }

GET /api/nutrition/daily?days=7
  Returns daily aggregates for the last N days.
  Response: {
    data: [{
      date: str,
      calories: float,
      protein_g: float,
      carbs_g: float,
      fat_g: float,
      fiber_g: float,
      meal_count: int
    }],
    calorie_target: float,
    period_average_calories: float
  }
  Include days with no data as {date, calories: 0, ...} so charts show gaps.

GET /api/nutrition/streak
  Returns the current consecutive-days-logged streak.
  Response: {
    current_streak: int,
    longest_streak: int,
    last_logged_date: str
  }
  Logic: count backwards from today, each day must have ≥1 meal_log.
```

#### 5B: Dashboard Page (Frontend)

**Vibe coding prompt:**
```
Build the NutriTrack dashboard page:

File: app/(app)/dashboard/page.tsx

MOBILE LAYOUT (single column, no scroll needed for key info):
┌─────────────────────────────┐
│ Good morning, Kamlesh  🔥5  │  ← greeting + streak
├─────────────────────────────┤
│                             │
│      ┌──────────────┐      │
│      │    ╭────╮    │      │  ← circular progress ring
│      │   ╱      ╲   │      │     SVG with stroke-dasharray
│      │  │  1,420  │  │      │     animation on mount
│      │  │  /2,100 │  │      │
│      │   ╲ cal  ╱   │      │
│      │    ╰────╯    │      │
│      │   68% of goal│      │
│      └──────────────┘      │
│                             │
│  ┌───────┬───────┬───────┐  │
│  │🟦 Pro │🟧 Car │🟥 Fat │  │  ← three macro pills
│  │ 58g   │ 180g  │ 42g   │  │     show consumed / target
│  │ /84g  │ /263g │ /70g  │  │
│  └───────┴───────┴───────┘  │
│                             │
│  Today's Meals              │
│  ┌─────────────────────────┐│
│  │☀ Breakfast    340 cal   ││  ← compact meal cards
│  │ 2 roti, dal             ││     tap to expand
│  ├─────────────────────────┤│
│  │🌤 Lunch       680 cal   ││
│  │ rice, dal, sabzi, curd  ││
│  ├─────────────────────────┤│
│  │🌙 Dinner   Not logged   ││
│  │ [Log now →]             ││  ← CTA for unlogged meals
│  └─────────────────────────┘│
│                             │
│  ── 7-Day Trend ──          │
│  ┌─────────────────────────┐│
│  │ ▁ ▃ ▅ █ ▃ ▅ ▂          ││  ← mini bar chart (Recharts)
│  │ M T W T F S S          ││     dashed line at target
│  │       --- 2100 target   ││
│  └─────────────────────────┘│
│                             │
└─────────────────────────────┘

IMPLEMENTATION:

1. Calorie Progress Ring:
   - SVG circle with stroke-dasharray for progress
   - Animate from 0 to current percentage on mount
   - Colors: green if < 90%, amber 90-100%, red > 100%
   - Use JetBrains Mono for the number (tabular figures)
   - Show remaining calories below: "680 cal remaining"

   ```tsx
   // Simplified approach using SVG
   const circumference = 2 * Math.PI * radius;
   const offset = circumference - (percentage / 100) * circumference;
   <circle
     strokeDasharray={circumference}
     strokeDashoffset={offset}
     className="transition-all duration-1000 ease-out"
   />
   ```

2. Macro Pills:
   - Three equal-width cards in a row
   - Each shows: icon + label, consumed value (large), target (small, muted)
   - Mini linear progress bar inside each
   - Protein = blue, Carbs = orange, Fat = red
   - Consistent color coding across the entire app

3. Today's Meals section:
   - Query GET /api/meals/history?date=today
   - Show compact cards grouped by meal_type
   - Unlogged meal slots based on time of day (if it's 2pm and no lunch,
     show "Lunch — Not logged" with a "Log now" CTA)
   - Tap a logged meal → expand to show items
   - Tap "Log now" → navigate to /log with meal_type pre-selected

4. 7-Day Trend:
   - Small Recharts BarChart (120px height)
   - One bar per day, colored by how close to target:
     green = within 10%, amber = 10-25% off, red = >25% off
   - Dashed horizontal ReferenceLine at calorie target
   - Tap → navigate to full history/chart page
   - Use ResponsiveContainer for mobile fit

5. Data fetching:
   - Use TanStack Query with these query keys:
     ['nutrition', 'today'] → /api/nutrition/today
     ['nutrition', 'daily', days] → /api/nutrition/daily?days=7
     ['meals', 'history', date] → /api/meals/history?date=today
     ['streak'] → /api/nutrition/streak
   - Stale time: 30 seconds (data changes when meals are logged)
   - On meal log success, invalidate all nutrition queries

6. Empty state (new user, no meals yet):
   - Show the calorie ring at 0 with "0 / 2,100 cal"
   - Replace meals section with a friendly CTA:
     "Log your first meal to see your dashboard come alive!"
     [🎤 Log a Meal →] button
   - Don't show the trend chart until there are ≥ 2 days of data

7. Loading state:
   - Skeleton loader matching the exact layout shapes
   - Ring = gray circle pulsing
   - Macro pills = three gray rectangles pulsing
   - Meal cards = two gray card outlines pulsing

8. Greeting:
   - "Good morning" / "Good afternoon" / "Good evening" based on time
   - Use the user's first name from profile
   - Streak badge: "🔥 {n}" — only show if streak ≥ 2

Use shadcn/ui Card, Badge, Skeleton.
Use Recharts BarChart, ReferenceLine, ResponsiveContainer.
All responsive: single column on mobile, two-column grid on md+ desktop.
```

---

### STEP 6: Meal History and Food Diary (Days 13–14)

**Vibe coding prompt:**
```
Build the Meal History page:

File: app/(app)/history/page.tsx

LAYOUT:
┌─────────────────────────────┐
│ ← History                   │
├─────────────────────────────┤
│                             │
│  [← Jun 4] [June 5, 2026] [Jun 6 →] │  ← swipeable date nav
│  Thursday                   │
│                             │
│  ┌─────────────────────────┐│
│  │ ☀️ Breakfast · 8:30 AM   ││
│  │                  340 cal ││
│  │ ─────────────────────── ││
│  │ 🫓 Roti ×2       160cal ││
│  │ 🍲 Toor Dal      180cal ││
│  │                         ││
│  │ P:14g  C:52g  F:8g     ││
│  │              [⋯ More]   ││
│  └─────────────────────────┘│
│                             │
│  ┌─────────────────────────┐│
│  │ 🌤️ Lunch · 1:15 PM      ││
│  │                  680 cal ││
│  │ ─────────────────────── ││
│  │ 🍚 Rice           260cal││
│  │ 🍲 Dal Fry        180cal││
│  │ 🥘 Aloo Gobi      160cal││
│  │ 🥛 Curd            80cal││
│  │                         ││
│  │ P:22g  C:98g  F:18g    ││
│  │              [⋯ More]   ││
│  └─────────────────────────┘│
│                             │
│  ┌─────────────────────────┐│
│  │ 🍪 Snack · 4:45 PM      ││
│  │                  280 cal ││
│  │ ─────────────────────── ││
│  │ ☕ Chai + biscuit  280cal││
│  └─────────────────────────┘│
│                             │
│  ┌─────────────────────────┐│
│  │ 🌙 Dinner · Not logged   ││
│  │ [Log Dinner →]          ││
│  └─────────────────────────┘│
│                             │
│  ══════════════════════════ │
│  Day Total:    1,300 / 2,100│
│  ████████████░░░░░░  62%    │
│  P: 44g/84g                │
│  C: 168g/263g              │
│  F: 30g/70g                │
│  ══════════════════════════ │
│                             │
│  [View Weekly Summary →]    │
│                             │
└─────────────────────────────┘

FEATURES:

1. Date Navigation:
   - Swipe left/right on the date header to change days
   - Or tap the date to open a calendar picker (shadcn/ui Calendar)
   - Can't navigate to future dates
   - Show day of week below the date

2. Meal Cards:
   - Grouped by meal_type in chronological order
   - Each shows: meal type icon + time + total calories
   - Items listed below with food emoji + name + calories
   - Compact macro summary at bottom
   - [⋯ More] button → shows options:
     - Edit meal (navigate to /log with pre-filled data)
     - Delete meal (confirmation dialog first)

3. Swipe-to-Delete:
   - Swipe left on a meal card → reveals red "Delete" button
   - Confirm via dialog: "Delete this meal? This can't be undone."
   - On delete: call DELETE /api/meals/{id}, animate card out,
     update daily total

4. Unlogged Meal Slots:
   - Based on current time, show placeholders for expected meals:
     If it's 3pm and no lunch: "Lunch · Not logged [Log →]"
   - Tap → navigate to /log with meal_type pre-selected

5. Day Total Footer:
   - Fixed or scrolled-to-bottom summary
   - Progress bar for calories
   - Macro comparison vs targets

6. Weekly Summary Link:
   - Navigates to a sub-page with:
     - 7-day calorie trend (Recharts line chart)
     - Average daily macros (stacked bar)
     - Most eaten foods (simple list)
     - Days logged count

7. Loading & Empty States:
   - Loading: skeleton cards matching the meal card layout
   - No meals for date: "No meals logged on this day"
     with [Log a Meal →] button
   - Very old dates with no data: "No data for this date"

Use shadcn/ui Card, Calendar, Dialog, DropdownMenu.
Use framer-motion for swipe gestures on mobile.
Infinite scroll backward (paginate by date, load earlier days as user scrolls).
```

---

## 4. TESTING CHECKLIST FOR PHASE 1

---

```
MEAL PARSER ACCURACY TESTS (create as pytest fixtures):

Test Case                          Expected Parse                        Pass?
──────────────────────────────────────────────────────────────────────────────
"2 roti and dal"                   → 2 roti (80g), 1 bowl dal (200g)     □
"ek plate poha aur chai"           → 1 plate poha (200g), 1 cup chai     □
"lunch mein rice dal sabzi"        → meal_type=lunch, 3 items            □
"had butter chicken with naan"     → butter chicken (200g), naan (80g)   □
"thoda sa curd khaya"              → curd ~100g (half standard)          □
"double roti dal"                  → 2 roti (80g), 1 bowl dal (200g)     □
"nothing, skipped breakfast"       → meal_type=breakfast, 0 items        □
"south indian thali"               → dosa/idli + sambar + chutney etc.   □
"2 idli, sambar, coconut chutney"  → 3 items with correct grams          □
"vada pav aur cutting chai"        → vada pav (150g), chai (75g half)    □
"methi thepla with chai"           → thepla (45g), chai (150ml)          □
"sabudana khichdi"                 → single item, ~200g                  □
"paneer butter masala with 3 roti" → 2 items, roti=120g total            □
"aadha plate biryani"              → biryani 100g (half standard)        □
"I had maggi"                      → Maggi noodles, 1 serving ~200g      □

TARGET: ≥ 85% of these should parse correctly on first attempt.

FOOD SEARCH TESTS:
Query              Should match                     Match?
─────────────────────────────────────────────────────────
"paneer"           → Paneer (raw) or Paneer curry    □
"daal"             → Any dal variant                 □
"chapati"          → Roti/Chapati                    □
"aloo"             → Potato-based dishes             □
"chicken"          → Chicken curry / tikka            □
"curd"             → Dahi/Curd                       □
"rajma"            → Rajma (cooked)                  □

API ENDPOINT TESTS:
□ POST /api/auth/register → returns 201 + JWT
□ POST /api/auth/login → returns 200 + JWT
□ POST /api/meals/log with valid meal → returns parsed items
□ GET /api/meals/history?date=today → returns correct grouped meals
□ GET /api/nutrition/today → returns accurate totals
□ GET /api/nutrition/daily?days=7 → returns 7 entries
□ DELETE /api/meals/{id} → removes and recalculates daily totals
□ PUT /api/meals/items/{id} → updates item and recalculates

UI TESTS (manual):
□ Voice recording works in Chrome and Safari
□ Meal type auto-selects correctly based on time
□ Dashboard calorie ring animates on load
□ Editing a meal item updates totals in real-time
□ Delete meal with confirmation works
□ History date navigation works (swipe + calendar)
□ Empty states display correctly for new users
□ Onboarding flow completes and saves profile
□ Mobile bottom nav is visible and functional
□ Dark mode toggle works across all pages
```

---

## 5. PHASE 1 TIMELINE — DAY BY DAY

```
DAY  TASK                                          DELIVERABLE
───────────────────────────────────────────────────────────────
 1   Project scaffold + template setup              Repo, layout, navigation working
 2   Food CSV creation (100 items)                  indian_foods_seed.csv
 3   Food DB ingestion + embeddings + search API    /api/foods/search working
 4   Auth backend + onboarding screens              Login/register + profile setup
 5   Auth frontend + protected routes               Onboarding flow complete
 6   LLM meal parser service                        MealParserService tested
 7   Meal logging endpoint (full chain)             POST /api/meals/log working
 8   Voice input UI + text input                    Log Meal page functional
 9   Review/edit flow + confirm/undo                Full logging flow end-to-end
10   Food CSV expansion (200 items) + parser tuning  Better accuracy
11   Dashboard: calorie ring + macro pills          Dashboard top section
12   Dashboard: today's meals + 7-day trend         Dashboard complete
13   History page: date nav + meal cards            History browsable
14   History: edit/delete + weekly summary           Phase 1 complete

Effort: ~14 working days for a solo developer
Buffer: add 3 days for bugs, edge cases, polish
Total Phase 1: ~17 days / 3.5 weeks
```

---

*Phase 1 Deep Dive — NutriTrack India*
*Ready for vibe coding session-by-session execution*
