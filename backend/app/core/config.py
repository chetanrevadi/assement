from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # App
    APP_NAME: str = "FormBuilder API"
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "change-this-secret-key-in-production"

    # Database
    DATABASE_URL: str = "postgresql://formbuilder:formbuilder_secret@localhost:5432/formbuilder_db"

    # JWT
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    JWT_REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # NIA AI (OpenAI-compatible)
    NIA_API_KEY: str = "nia_sk_placeholder"
    NIA_BASE_URL: str = "https://nia.naslabs.ai/api/v1"
    NIA_MODEL: str = "nia-a-1.0"

    # CORS
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    # Admin seed
    ADMIN_EMAIL: str = "admin@formbuilder.com"
    ADMIN_PASSWORD: str = "Admin@123"

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",")]

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
