from fastapi import APIRouter, HTTPException, Query
import httpx
import os
from typing import Optional
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/vessels", tags=["Data Docked Vessels"])

BASE_URL = "https://datadocked.com/api/vessels_operations"

def get_headers():
    api_key = os.getenv("DATADOCKED_API_KEY")
    if not api_key or api_key == "your_api_key":
        raise HTTPException(status_code=401, detail="Invalid/missing API key")
    return {
        "accept": "application/json",
        "x-api-key": api_key
    }

def normalize_vessel(v: dict) -> dict:
    # Ensure numerical types where possible
    def safe_float(val):
        try:
            return float(val) if val is not None else 0.0
        except ValueError:
            return 0.0

    mmsi = str(v.get("mmsi", ""))
    imo = str(v.get("imo", ""))
    vessel_id = mmsi if mmsi else imo

    return {
        "id": vessel_id,
        "name": v.get("name", "Unknown"),
        "imo": imo,
        "mmsi": mmsi,
        "latitude": safe_float(v.get("latitude")),
        "longitude": safe_float(v.get("longitude")),
        "speed": safe_float(v.get("speed")),
        "course": safe_float(v.get("course")),
        "heading": safe_float(v.get("heading")),
        "destination": v.get("destination", "Unknown"),
        "lastPort": v.get("lastPort", "Unknown"),
        "shipType": v.get("typeSpecific", v.get("shipType", "Other")),
        "navigationalStatus": v.get("navigationalStatus", "Unknown"),
        "dataSource": v.get("dataSource", "Unknown"),
        "positionReceived": v.get("positionReceived", ""),
        "updateTime": v.get("updateTime", "")
    }

@router.get("")
async def get_vessels_by_area(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
    radius: int = Query(50, description="Radius in km (max 50)")
):
    radius = min(radius, 50)
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{BASE_URL}/get-vessels-by-area",
                params={"latitude": lat, "longitude": lon, "circle_radius": radius},
                headers=get_headers(),
                timeout=15.0
            )
            
            if response.status_code == 401 or response.status_code == 403:
                raise HTTPException(status_code=403, detail="Insufficient credits or invalid key")
            elif response.status_code == 429:
                raise HTTPException(status_code=429, detail="Rate limit exceeded")
            
            response.raise_for_status()
            data = response.json()
            
            # Assuming the API returns a list or an object containing a list
            vessels_raw = data.get("vessels", []) if isinstance(data, dict) else data
            if not isinstance(vessels_raw, list):
                vessels_raw = [vessels_raw] # Fallback
                
            return [normalize_vessel(v) for v in vessels_raw if isinstance(v, dict)]
            
    except httpx.HTTPStatusError as e:
        logger.error(f"HTTP error from Data Docked: {e}")
        raise HTTPException(status_code=e.response.status_code, detail="Data Docked API error")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to fetch vessels by area: {e}")
        raise HTTPException(status_code=500, detail="Data Docked server error")

@router.get("/location")
async def get_vessel_location(imo_or_mmsi: str = Query(...)):
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{BASE_URL}/get-vessel-location",
                params={"imo_or_mmsi": imo_or_mmsi},
                headers=get_headers(),
                timeout=10.0
            )
            
            if response.status_code == 404:
                raise HTTPException(status_code=404, detail="Vessel not found")
            elif response.status_code == 403:
                raise HTTPException(status_code=403, detail="Insufficient credits")
            elif response.status_code == 429:
                raise HTTPException(status_code=429, detail="Rate limit exceeded")
                
            response.raise_for_status()
            data = response.json()
            
            detail = data.get("detail")
            if not detail:
                raise HTTPException(status_code=404, detail="Vessel not found in response")
                
            return normalize_vessel(detail)
            
    except httpx.HTTPStatusError as e:
        if e.response.status_code == 404:
             raise HTTPException(status_code=404, detail="Vessel not found")
        raise HTTPException(status_code=e.response.status_code, detail="Data Docked API error")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to fetch vessel location: {e}")
        raise HTTPException(status_code=500, detail="Data Docked server error")

@router.get("/credits")
async def get_credits():
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{BASE_URL}/my-credits",
                headers=get_headers(),
                timeout=5.0
            )
            
            if response.status_code == 401 or response.status_code == 403:
                raise HTTPException(status_code=403, detail="Invalid key or insufficient credits")
                
            response.raise_for_status()
            return response.json()
            
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail="Data Docked API error")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to fetch credits: {e}")
        raise HTTPException(status_code=500, detail="Data Docked server error")
