from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # .env is read from the current folder or one level up (backend/ or the repo root)
    model_config = SettingsConfigDict(env_file=(".env", "../.env"), extra="ignore")

    # Any OpenAI-compatible endpoint. Default: Groq free tier, Llama 3.3 70B (open weights).
    llm_base_url: str = "https://api.groq.com/openai/v1"
    llm_model: str = "llama-3.3-70b-versatile"
    llm_api_key: str
    llm_timeout: float = 60

    # Web search: Tavily free plan (1,000 credits a month, no card)
    tavily_api_key: str

    # Comma-separated origins of the frontend, e.g. "http://localhost:3000,https://leadpilot.vercel.app"
    cors_origins: str = "http://localhost:3000"

    # Upper limit of companies per research run: keeps one run inside the free rate limits
    max_leads: int = 5


settings = Settings()
