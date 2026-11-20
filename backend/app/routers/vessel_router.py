from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import schemas, models, database, auth

router = APIRouter(prefix="/api/vessels", tags=["vessels"])

@router.get("", response_model=list[schemas.VesselResponse])
def get_vessels(db: Session = Depends(database.get_db), current_user = Depends(auth.get_current_user)):
    vessels = db.query(models.Vessel).limit(200).all()
    return vessels

@router.get("/{mmsi}", response_model=schemas.VesselResponse)
def get_vessel(mmsi: str, db: Session = Depends(database.get_db), current_user = Depends(auth.get_current_user)):
    vessel = db.query(models.Vessel).filter(models.Vessel.mmsi == mmsi).first()
    if not vessel:
        raise HTTPException(status_code=404, detail="Vessel not found")
    return vessel
