from pydantic import BaseSettings


class Settings(BaseSettings):
    model_path: str = "model_artifacts/best_random_forest_model.pkl"
    api_v1_prefix: str = "/api/v1"
    cors_origins: list = ["http://localhost:3000"]

    class Config:
        env_file = ".env"


settings = Settings()
