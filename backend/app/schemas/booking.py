from pydantic import BaseModel
from typing import Optional, List
from datetime import date, time, datetime

class TimeSlotBase(BaseModel):
    institution_id: int
    service_id: int
    slot_date: date
    start_time: time
    end_time: time
    max_capacity: int = 5

class TimeSlotResponse(TimeSlotBase):
    id: int
    booked_count: int
    is_active: bool
    predicted_wait_minutes: Optional[int] = 0
    recommendation: Optional[str] = "unknown"
    
    class Config:
        from_attributes = True

class BookingBase(BaseModel):
    institution_id: int
    service_id: int
    slot_id: int
    booking_date: date

class BookingCreateResponse(BaseModel):
    booking_id: int
    token_number: str
    service_name: str
    institution_name: str
    appointment_date: date
    appointment_time: time
    predicted_wait_minutes: int
    qr_code: str # base64

class BookingResponse(BaseModel):
    id: int
    user_id: int
    institution_id: int
    service_id: int
    slot_id: int
    token_number: str
    booking_date: date
    appointment_time: time
    status: str
    predicted_wait_minutes: int
    actual_wait_minutes: Optional[int] = None
    created_at: datetime
    
    class Config:
        from_attributes = True
