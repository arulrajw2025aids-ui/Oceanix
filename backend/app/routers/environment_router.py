import os
import httpx
from groq import Groq
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from .. import models, database, auth

router = APIRouter(prefix="/api/environment", tags=["environment"])

@router.get("/pollution")
def get_pollution_data(db: Session = Depends(database.get_db), current_user = Depends(auth.get_current_user)):
    """Returns pollution hotspots for the 3D map."""
    data = db.query(models.PollutionData).limit(100).all()
    return [{
        "id": p.id,
        "latitude": p.latitude,
        "longitude": p.longitude,
        "pollution_risk": p.pollution_risk,
        "affected_area_sqkm": p.affected_area_sqkm,
        "pollution_type": p.pollution_type,
        "date": p.date.isoformat() if p.date else None
    } for p in data]

@router.get("/marine-grid")
def get_marine_grid(
    species: str = Query(None),
    min_depth: float = Query(None),
    max_depth: float = Query(None),
    db: Session = Depends(database.get_db),
    current_user = Depends(auth.get_current_user)
):
    """Returns the 3D marine grid containing fish availability, depth, and environmental factors."""
    query = db.query(models.MarineGrid)
    if species and species != "All":
        query = query.filter(models.MarineGrid.species == species)
    if min_depth is not None:
        query = query.filter(models.MarineGrid.depth >= min_depth)
    if max_depth is not None:
        query = query.filter(models.MarineGrid.depth <= max_depth)
        
    data = query.limit(500).all()
    return [{
        "cell_id": g.cell_id,
        "latitude": g.latitude,
        "longitude": g.longitude,
        "species": g.species,
        "availability_index": g.availability_index,
        "fishing_pressure": g.fishing_pressure,
        "sea_temperature": g.sea_temperature,
        "chlorophyll": g.chlorophyll,
        "depth": g.depth
    } for g in data]

@router.get("/migration-paths")
def get_migration_paths(
    species: str = Query(None),
    db: Session = Depends(database.get_db),
    current_user = Depends(auth.get_current_user)
):
    """Returns migration vectors for the 3D map."""
    query = db.query(models.MigrationPrediction)
    if species and species != "All":
        query = query.filter(models.MigrationPrediction.species == species)
        
    data = query.limit(200).all()
    return [{
        "id": m.id,
        "species": m.species,
        "source": [m.source_lon, m.source_lat],
        "target": [m.dest_lon, m.dest_lat],
        "prediction_date": m.prediction_date.isoformat() if m.prediction_date else None,
        "confidence": m.confidence
    } for m in data]

def calculate_fallback_safety(wave_height, wind_speed, rain):
    try:
        wave = float(wave_height) if wave_height not in ["Unknown", None] else 0.0
        wind = float(wind_speed) if wind_speed not in ["Unknown", None] else 0.0
        r = float(rain) if rain not in ["Unknown", None] else 0.0
        
        if wave > 2.5 or wind > 35 or r > 50:
            reasons = []
            if wave > 2.5: reasons.append("Wave height exceeds 2.5m")
            if wind > 35: reasons.append("Wind speed exceeds 35 km/h")
            if r > 50: reasons.append("Heavy rainfall")
            return {
                "status": "UNSAFE",
                "confidence": 90,
                "riskLevel": "HIGH",
                "summary": "Fallback Safety Analysis: Severe weather conditions detected.",
                "reasons": reasons,
                "recommendations": ["Do not proceed with fishing activities", "Seek shelter immediately"]
            }
        elif wave > 1.5 or wind > 20 or r > 20:
            reasons = []
            if wave > 1.5: reasons.append("Wave height exceeds 1.5m")
            if wind > 20: reasons.append("Wind speed exceeds 20 km/h")
            if r > 20: reasons.append("Moderate rainfall")
            return {
                "status": "CAUTION",
                "confidence": 85,
                "riskLevel": "MEDIUM",
                "summary": "Fallback Safety Analysis: Moderate risks present.",
                "reasons": reasons,
                "recommendations": ["Exercise caution", "Monitor conditions closely"]
            }
        else:
            return {
                "status": "SAFE",
                "confidence": 80,
                "riskLevel": "LOW",
                "summary": "Fallback Safety Analysis: Conditions are favorable.",
                "reasons": ["Low wave height", "Low wind speed", "Minimal rainfall"],
                "recommendations": ["Suitable for normal fishing activity", "Standard safety protocols apply"]
            }
    except Exception:
        return {
            "status": "CAUTION",
            "confidence": 50,
            "riskLevel": "MEDIUM",
            "summary": "Fallback Safety Analysis: Could not parse environmental data.",
            "reasons": ["Missing or invalid data"],
            "recommendations": ["Manually verify conditions before departure"]
        }

@router.get("/weather-forecast")
async def get_weather_forecast(
    lat: float = Query(13.0827),
    lon: float = Query(80.2707),
    locationName: str = Query("Chennai Port"),
    fishAvailability: float = Query(None),
    fishingPressure: str = Query(None),
    activeBoats: int = Query(None)
):
    """Fetches real-time weather and marine data and uses Groq AI for safety prediction."""
    
    # 1. Fetch Marine Data
    marine_url = f"https://marine-api.open-meteo.com/v1/marine?latitude={lat}&longitude={lon}&current=wave_height,wave_direction,wave_period,ocean_current_velocity,ocean_current_direction"
    # 2. Fetch Weather Data
    weather_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,wind_speed_10m,wind_direction_10m,precipitation,weather_code&hourly=temperature_2m,wind_speed_10m,precipitation,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto"
    
    async with httpx.AsyncClient() as client:
        try:
            marine_res = await client.get(marine_url)
            weather_res = await client.get(weather_url)
            marine_res.raise_for_status()
            weather_res.raise_for_status()
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to fetch environmental data: {str(e)}")

        marine_data = marine_res.json()
        weather_data = weather_res.json()
        
    current_marine = marine_data.get("current", {})
    current_weather = weather_data.get("current", {})
    
    # Prepare prompt for Groq
    wave_height = current_marine.get("wave_height", "Unknown")
    wave_period = current_marine.get("wave_period", "Unknown")
    wind_speed = current_weather.get("wind_speed_10m", "Unknown")
    temperature = current_weather.get("temperature_2m", "Unknown")
    rain = current_weather.get("precipitation", "Unknown")
    
    prompt = f"""
    You are an expert Marine Safety AI for a fishing dashboard analyzing {locationName}.
    Current conditions:
    - Wave Height: {wave_height} meters
    - Wave Period: {wave_period} seconds
    - Wind Speed: {wind_speed} km/h
    - Temperature: {temperature} °C
    - Rain: {rain} mm
    - Active Boats nearby: {activeBoats if activeBoats is not None else 'Unknown'}
    - Fishing Pressure: {fishingPressure if fishingPressure else 'Unknown'}
    - Fish Availability: {fishAvailability if fishAvailability is not None else 'Unknown'}%
    
    Analyze these conditions for commercial fishing vessels.
    Respond with ONLY a raw JSON object (no markdown formatting or backticks) in exactly this format:
    {{
      "status": "SAFE" | "CAUTION" | "UNSAFE",
      "confidence": <number 0-100>,
      "riskLevel": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      "summary": "One sentence summary of fishing conditions",
      "reasons": ["reason 1", "reason 2"],
      "recommendations": ["recommendation 1", "recommendation 2"]
    }}
    """
    
    groq_api_key = os.getenv("GROQ_API_KEY")
    groq_model = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
    
    ai_response_json = None
    
    if groq_api_key:
        try:
            groq_client = Groq(api_key=groq_api_key)
            completion = groq_client.chat.completions.create(
                model=groq_model,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.1,
                max_tokens=250
            )
            response_text = completion.choices[0].message.content.strip()
            
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
                
            import json
            ai_response_json = json.loads(response_text)
        except Exception as e:
            print(f"Groq API or parsing failed: {e}")
            ai_response_json = None
            
    if not ai_response_json:
        ai_response_json = calculate_fallback_safety(wave_height, wind_speed, rain)
            
    return {
        "marine": marine_data,
        "weather": weather_data,
        "ai_safety": ai_response_json
    }
