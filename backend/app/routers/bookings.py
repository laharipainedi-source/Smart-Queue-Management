from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import date
from app.database import get_db
from app.models.booking import TimeSlot, Booking
from app.models.institution import Institution
from app.models.service import Service
from app.schemas.booking import TimeSlotResponse, BookingCreateResponse, BookingBase
from app.middleware.auth_middleware import get_current_active_user
from app.models.user import User
from app.services.token_generator import generate_token_number, generate_qr_code_base64
from app.services.sms_service import send_booking_confirmation
from app.ml.predict import recommend_slots, predict_wait_time

router = APIRouter()

@router.get("/slots", response_model=List[TimeSlotResponse])
def get_available_slots(
    institution_id: int = Query(...),
    service_id: int = Query(...),
    slot_date: date = Query(...),
    db: Session = Depends(get_db)
):
    slots = db.query(TimeSlot).filter(
        TimeSlot.institution_id == institution_id,
        TimeSlot.service_id == service_id,
        TimeSlot.slot_date == slot_date,
        TimeSlot.is_active == True
    ).all()
    
    if not slots:
        return []
    
    # Prep data for ML
    slots_data = []
    for s in slots:
        slots_data.append({
            "slot_id": s.id,
            "start_time": s.start_time,
            "hour_of_day": s.start_time.hour,
            "day_of_week": s.slot_date.weekday(),
            "month": s.slot_date.month,
            "is_holiday": 0, # Mock
            "is_month_start": 1 if s.slot_date.day <= 5 else 0,
            "is_month_end": 1 if s.slot_date.day >= 25 else 0,
            "institution_avg_service_time": 15, # Mock
            "current_queue_length": s.booked_count,
            "historical_avg_wait_for_slot": 20, # Mock
            "service_category_encoded": service_id
        })
        
    recommendations = recommend_slots(slots_data)
    
    result = []
    for s in slots:
        # Find recommendation
        rec_data = next((r for r in recommendations if r["slot_id"] == s.id), None)
        
        slot_resp = TimeSlotResponse.model_validate(s)
        if rec_data:
            slot_resp.predicted_wait_minutes = rec_data["predicted_wait_minutes"]
            slot_resp.recommendation = rec_data["recommendation"]
            
        result.append(slot_resp)
        
    return result


@router.post("/create", response_model=BookingCreateResponse)
def create_booking(
    booking_in: BookingBase, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Verify slot
    slot = db.query(TimeSlot).filter(TimeSlot.id == booking_in.slot_id).first()
    if not slot or slot.booked_count >= slot.max_capacity:
        raise HTTPException(status_code=400, detail="Slot unavailable or fully booked")
        
    # Get institution & service
    inst = db.query(Institution).filter(Institution.id == booking_in.institution_id).first()
    svc = db.query(Service).filter(Service.id == booking_in.service_id).first()
    
    # Generate token
    # Mock sequence: just use booked_count + 1
    seq = slot.booked_count + 1
    token_num = generate_token_number(svc.id, inst.id, booking_in.booking_date, seq)
    
    # AI wait prediction
    wait_time = predict_wait_time({
        "hour_of_day": slot.start_time.hour,
        "day_of_week": booking_in.booking_date.weekday(),
        "month": booking_in.booking_date.month,
        "current_queue_length": slot.booked_count,
        "service_category_encoded": svc.id
    })
    
    # Create DB record
    booking = Booking(
        user_id=current_user.id,
        institution_id=inst.id,
        service_id=svc.id,
        slot_id=slot.id,
        token_number=token_num,
        booking_date=booking_in.booking_date,
        appointment_time=slot.start_time,
        status='confirmed',
        predicted_wait_minutes=wait_time
    )
    
    db.add(booking)
    slot.booked_count += 1
    db.commit()
    db.refresh(booking)
    
    qr_data = f"TOKEN:{token_num}|ID:{booking.id}"
    qr_b64 = generate_qr_code_base64(qr_data)
    
    # Mock SMS
    send_booking_confirmation(current_user.mobile_number, {
        "token_number": token_num,
        "institution": inst.name,
        "date": booking_in.booking_date,
        "time": slot.start_time,
        "wait": wait_time
    })
    
    return {
        "booking_id": booking.id,
        "token_number": token_num,
        "service_name": svc.name,
        "institution_name": inst.name,
        "appointment_date": booking.booking_date,
        "appointment_time": booking.appointment_time,
        "predicted_wait_minutes": wait_time,
        "qr_code": qr_b64
    }
