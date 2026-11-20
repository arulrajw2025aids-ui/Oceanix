from fastapi import APIRouter, Query, Response, HTTPException
from typing import Optional
from app.services.marine_weather_service import marine_weather_service
from app.services.obis_service import obis_service
from app.services.port_service import port_service
from app.services.protected_area_service import protected_area_service
from app.services.gfw_service import GFWService

router = APIRouter(prefix="/api/marine", tags=["Marine"])

# We can reuse the GFWService instance logic here, or just instantiate it since it relies on env vars
gfw_service = GFWService()

@router.get("/fishing-zones/tiles/{z}/{x}/{y}")
async def get_fishing_zones_tile(z: int, x: int, y: int):
    """Returns MVT (or potentially PNG depending on client format param) tile for GFW fishing effort."""
    try:
        content = await gfw_service.get_fishing_effort_tile(z, x, y)
        return Response(content=content, media_type="application/vnd.mapbox-vector-tile")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/ports")
async def get_ports(
    north: float = Query(..., description="Northern latitude bound"),
    south: float = Query(..., description="Southern latitude bound"),
    east: float = Query(..., description="Eastern longitude bound"),
    west: float = Query(..., description="Western longitude bound")
):
    try:
        return await port_service.get_ports(north, south, east, west)
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e))

@router.get("/protected-areas")
async def get_protected_areas(
    north: float = Query(..., description="Northern latitude bound"),
    south: float = Query(..., description="Southern latitude bound"),
    east: float = Query(..., description="Eastern longitude bound"),
    west: float = Query(..., description="Western longitude bound")
):
    try:
        return await protected_area_service.get_protected_areas(north, south, east, west)
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e))

@router.get("/species")
async def get_species(
    north: float = Query(..., description="Northern latitude bound"),
    south: float = Query(..., description="Southern latitude bound"),
    east: float = Query(..., description="Eastern longitude bound"),
    west: float = Query(..., description="Western longitude bound")
):
    try:
        return await obis_service.get_species_locations(north, south, east, west)
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e))

@router.get("/availability")
async def get_availability(
    north: float = Query(..., description="Northern latitude bound"),
    south: float = Query(..., description="Southern latitude bound"),
    east: float = Query(..., description="Eastern longitude bound"),
    west: float = Query(..., description="Western longitude bound")
):
    try:
        return await obis_service.get_availability_heatmap(north, south, east, west)
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e))

@router.get("/temperature")
async def get_temperature(
    north: float = Query(..., description="Northern latitude bound"),
    south: float = Query(..., description="Southern latitude bound"),
    east: float = Query(..., description="Eastern longitude bound"),
    west: float = Query(..., description="Western longitude bound")
):
    try:
        return await marine_weather_service.get_marine_data(north, south, east, west, "temperature")
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e))

@router.get("/waves")
async def get_waves(
    north: float = Query(..., description="Northern latitude bound"),
    south: float = Query(..., description="Southern latitude bound"),
    east: float = Query(..., description="Eastern longitude bound"),
    west: float = Query(..., description="Western longitude bound")
):
    try:
        return await marine_weather_service.get_marine_data(north, south, east, west, "waves")
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e))
