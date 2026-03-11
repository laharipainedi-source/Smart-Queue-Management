from pydantic_settings import BaseSettings
import os
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    PROJECT_NAME: str = "Smart Queue Management API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # DB
    MYSQL_USER: str = os.getenv("MYSQL_USER", "sq_user")
    MYSQL_PASSWORD: str = os.getenv("MYSQL_PASSWORD", "sq_pass")
    MYSQL_HOST: str = os.getenv("MYSQL_HOST", "localhost")
    MYSQL_PORT: str = os.getenv("MYSQL_PORT", "3306")
    MYSQL_DATABASE: str = os.getenv("MYSQL_DATABASE", "smart_queue")
    
    @property
    def DATABASE_URL(self) -> str:
        return f"mysql+pymysql://{self.MYSQL_USER}:{self.MYSQL_PASSWORD}@{self.MYSQL_HOST}:{self.MYSQL_PORT}/{self.MYSQL_DATABASE}"
    
    # JWT Auth
    SECRET_KEY: str = os.getenv("SECRET_KEY", "b3310087796030cc46700c25d81b1d287afacdbcb28ed6f7344be982ec883216")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 # 24 hrs
    
    # Twilio (Optional / Mocked)
    TWILIO_ACCOUNT_SID: str = os.getenv("TWILIO_ACCOUNT_SID", "")
    TWILIO_AUTH_TOKEN: str = os.getenv("TWILIO_AUTH_TOKEN", "")
    TWILIO_PHONE_NUMBER: str = os.getenv("TWILIO_PHONE_NUMBER", "")

settings = Settings()
