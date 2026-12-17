from pydantic_settings import BaseSettings,SettingsConfigDict

class Settings(BaseSettings):
    database_url: str = "sqlite:///./library.db"
    secret_key: str # no default: the app refuses to start without it
    access_token_minutes: int = 60
    loan_days: int = 14
    max_active_loans: int = 3
    fine_per_day: int = 5 # rupees per late day
    librarian_email: str = "librarian@librarydesk.com"
    librarian_password: str = "Librarian@123" # dev default, override it in .env
    model_config = SettingsConfigDict(env_file=".env")

    @property
    def sqlalchemy_url(self)->str:
        # Neon gives postgresql://... SQLAlchemy + psycopg 3 wants postgresql+psycopg://
        if self.database_url.startswith("postgresql://"):
            return self.database_url.replace("postgresql://", "postgresql+psycopg://", 1)
        return self.database_url

settings=Settings()