import os
import json
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    APP_NAME: str = "MimoChat"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./data/mimochat.db"

    # MiMo free API
    MIMO_API_BASE: str = "https://api.xiaomimimo.com/api/free-ai"
    MIMO_BOOTSTRAP_ENDPOINT: str = "/bootstrap"
    MIMO_CHAT_ENDPOINT: str = "/openai/chat"
    MIMO_SOURCE: str = "mimocode-cli-free"

    # Custom providers: JSON string like {"openai": {"base_url": "...", "api_key": "..."}}
    PROVIDERS: dict = {}

    # Default provider name
    DEFAULT_PROVIDER: str = "mimo"
    DEFAULT_MODEL: str = "mimo-auto"

    # Security
    ACCESS_CODE: Optional[str] = None

    # File upload
    MAX_FILE_SIZE: int = 10 * 1024 * 1024
    UPLOAD_DIR: str = "./uploads"

    # CORS
    CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:3001"]

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
