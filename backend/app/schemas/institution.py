from pydantic import BaseModel
from typing import Optional, List
from datetime import time

class InstitutionBase(BaseModel):
    name: str
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    opening_time: Optional[time] = None
    closing_time: Optional[time] = None
    is_active: bool = True

class InstitutionResponse(InstitutionBase):
    id: int
    
    class Config:
        from_attributes = True

class InstitutionDistanceResponse(InstitutionResponse):
    distance_km: float
    available_slots_today: Optional[int] = 0
    current_queue_length: Optional[int] = 0
    estimated_wait_minutes: Optional[int] = 0
    rating: Optional[float] = 4.2 # Mock
