from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/nutritrack"
    REDIS_URL: str = "redis://localhost:6379/0"
    QDRANT_URL: str = "http://localhost:6333"

    # LLM provider config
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
    JWT_SECRET: str = "change-this-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 10080


settings = Settings()
