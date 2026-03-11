from sqlalchemy import Column, Integer, String, Text, Float, Time, Boolean, DateTime
from sqlalchemy.sql import func
from app.database import Base

class Institution(Base):
    __tablename__ = "institutions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(200), nullable=False)
    address = Column(Text)
    city = Column(String(100))
    state = Column(String(100))
    pincode = Column(String(10))
    latitude = Column(Float)
    longitude = Column(Float)
    phone = Column(String(15))
    email = Column(String(150))
    opening_time = Column(Time)
    closing_time = Column(Time)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
