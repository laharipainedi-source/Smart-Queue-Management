from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.institution import Institution
from app.schemas.institution import InstitutionDistanceResponse
from app.services.location_service import get_nearby_institutions_logic

router = APIRouter()

@router.get("/nearby", response_model=List[InstitutionDistanceResponse])
def get_nearby_institutions(
    lat: float = Query(...), 
    lon: float = Query(...), 
    service_id: int = Query(None),
    radius: float = Query(10.0),
    db: Session = Depends(get_db)
):
    # Base query for active institutions
    query = db.query(Institution).filter(Institution.is_active == True)
    
    # If a specific service is requested, filter via join (Mocked for simplicity for now, assuming all serve all if not filtered)
    # real implementation would join with InstitutionService
    db_insts = query.all()
    
    return get_nearby_institutions_logic(db_insts, lat, lon, radius)
