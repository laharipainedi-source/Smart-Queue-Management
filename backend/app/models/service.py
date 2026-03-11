from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base

class Service(Base):
    __tablename__ = "services"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    icon = Column(String(50))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class InstitutionService(Base):
    __tablename__ = "institution_services"
    
    institution_id = Column(Integer, ForeignKey('institutions.id', ondelete="CASCADE"), primary_key=True)
    service_id = Column(Integer, ForeignKey('services.id', ondelete="CASCADE"), primary_key=True)
    avg_service_time_minutes = Column(Integer, default=15)
    max_daily_tokens = Column(Integer, default=100)
