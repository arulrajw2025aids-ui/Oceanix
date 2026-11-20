from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, List
from datetime import datetime

# --- User Schemas ---
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    user_type: str

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# --- Vessel Schemas ---
class VesselBase(BaseModel):
    mmsi: str
    name: str
    vessel_type: str
    latitude: float
    longitude: float
    speed: float
    heading: float
    status: str
    is_simulated: bool = True

class VesselResponse(VesselBase):
    id: int
    last_update: datetime
    model_config = ConfigDict(from_attributes=True)

# --- Analytics & ML Schemas ---
class FishAvailabilityPredictionReq(BaseModel):
    species: str
    latitude: float
    longitude: float
    days_ahead: int

class FishAvailabilityPredictionRes(BaseModel):
    species: str
    current_availability: float
    predicted_availability: float
    change_percentage: float
    confidence_score: float
    prediction_horizon_days: int
    message: str

class FishMigrationPredictionReq(BaseModel):
    species: str
    current_lat: float
    current_lon: float

class MigrationPath(BaseModel):
    lat: float
    lon: float
    order: int

class FishMigrationPredictionRes(BaseModel):
    species: str
    path: List[MigrationPath]
    estimated_distance_km: float
    expected_arrival_days: int
    confidence: float

class RecommendationRes(BaseModel):
    zone_id: str
    latitude: float
    longitude: float
    score: float
    availability_level: str
    fishing_pressure_level: str
    species: str
