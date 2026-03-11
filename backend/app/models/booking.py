from sqlalchemy import Column, Integer, String, Boolean, Enum, DateTime, Date, Time, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

class TimeSlot(Base):
    __tablename__ = "time_slots"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    institution_id = Column(Integer, ForeignKey('institutions.id', ondelete="CASCADE"), nullable=False)
    service_id = Column(Integer, ForeignKey('services.id', ondelete="CASCADE"), nullable=False)
    slot_date = Column(Date, index=True, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    max_capacity = Column(Integer, default=5)
    booked_count = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

class Booking(Base):
    __tablename__ = "bookings"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey('users.id', ondelete="CASCADE"), index=True, nullable=False)
    institution_id = Column(Integer, ForeignKey('institutions.id', ondelete="CASCADE"), nullable=False)
    service_id = Column(Integer, ForeignKey('services.id', ondelete="CASCADE"), nullable=False)
    slot_id = Column(Integer, ForeignKey('time_slots.id', ondelete="CASCADE"), nullable=False)
    
    token_number = Column(String(30), unique=True, index=True, nullable=False)
    booking_date = Column(Date, nullable=False)
    appointment_time = Column(Time, nullable=False)
    status = Column(Enum('confirmed', 'completed', 'cancelled', 'no_show'), default='confirmed', index=True)
    
    predicted_wait_minutes = Column(Integer, default=0)
    actual_wait_minutes = Column(Integer, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
