import pandas as pd
from fastapi import APIRouter, HTTPException, Query, Request
from pydantic import BaseModel
import os
from app.llm_service import generate_researcher_migration_analysis
from typing import List, Optional

router = APIRouter(prefix="/api/v1/migration", tags=["Migration"])

class LocationInfo(BaseModel):
    lat: float
    lon: float
    temp: float
    zone: str

class ForecastInfo(BaseModel):
    days_ahead: int
    lat: float
    lon: float
    expected_temp: float
    predicted_zone: str

class MigrationPredictionResponse(BaseModel):
    species_id: str
    common_name: str
    past_location: Optional[LocationInfo]
    current_location: LocationInfo
    forecast: List[ForecastInfo]

# Determine path to the dataset
# Backend runs from root or backend folder, let's make it robust
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DATASET_PATH = os.path.join(PROJECT_ROOT, "data", "fish_migration_200_species_dataset.csv")

@router.get("/predict", response_model=MigrationPredictionResponse)
def get_migration_prediction(
    species_id: Optional[str] = None,
    common_name: Optional[str] = None,
    forecast_days: int = Query(14, description="Days ahead to forecast (e.g., 7 or 14)")
):
    if not os.path.exists(DATASET_PATH):
        raise HTTPException(status_code=404, detail="Dataset not found")

    df = pd.read_csv(DATASET_PATH)
    
    # Filter by species_id or common_name
    if species_id:
        species_df = df[df["species_id"] == species_id]
    elif common_name:
        species_df = df[df["common_name"].str.lower() == common_name.lower()]
    else:
        raise HTTPException(status_code=400, detail="Must provide species_id or common_name")

    if species_df.empty:
        raise HTTPException(status_code=404, detail="Species not found in dataset")

    # Sort by timestamp
    species_df = species_df.sort_values(by="timestamp")

    # Get current and past location (last two historical records)
    historical = species_df[species_df["data_type"] == "Historical"]
    if historical.empty:
        raise HTTPException(status_code=404, detail="No historical data found for species")
    
    current_record = historical.iloc[-1]
    past_record = historical.iloc[-2] if len(historical) > 1 else None
    
    past_location = None
    if past_record is not None:
        past_location = LocationInfo(
            lat=past_record["latitude"],
            lon=past_record["longitude"],
            temp=past_record["sea_surface_temp_c"],
            zone=past_record["migration_zone"]
        )
    
    # Get predictions
    predictions = species_df[species_df["data_type"] == "Predicted_AI"]
    
    forecasts = []
    days_counter = 7
    for _, row in predictions.iterrows():
        if days_counter > forecast_days:
            break
        forecasts.append(
            ForecastInfo(
                days_ahead=days_counter,
                lat=row["latitude"],
                lon=row["longitude"],
                expected_temp=row["sea_surface_temp_c"],
                predicted_zone=row["migration_zone"]
            )
        )
        days_counter += 7
        
    return MigrationPredictionResponse(
        species_id=current_record["species_id"],
        common_name=current_record["common_name"],
        past_location=past_location,
        current_location=LocationInfo(
            lat=current_record["latitude"],
            lon=current_record["longitude"],
            temp=current_record["sea_surface_temp_c"],
            zone=current_record["migration_zone"]
        ),
        forecast=forecasts
    )

@router.post("/analyze")
async def analyze_migration(request: Request):
    try:
        payload = await request.json()
        analysis = generate_researcher_migration_analysis(payload)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

