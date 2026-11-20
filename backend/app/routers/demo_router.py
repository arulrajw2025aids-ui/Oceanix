from fastapi import APIRouter, Query, HTTPException
from app.services.demo_vessel_service import demo_vessel_service
import logging

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/demo",
    tags=["Demo"],
    responses={404: {"description": "Not found"}},
)

@router.get("/vessels")
async def get_demo_vessels(
    north: float = Query(..., description="North bound latitude"),
    south: float = Query(..., description="South bound latitude"),
    east: float = Query(..., description="East bound longitude"),
    west: float = Query(..., description="West bound longitude")
):
    """
    Fetch synthetic demo vessels for the given viewport.
    """
    try:
        vessels = demo_vessel_service.get_vessels(north, south, east, west)
        return {
            "source": "OCEANIX DEMO DATA",
            "synthetic": True,
            "total": len(vessels),
            "vessels": vessels
        }
    except Exception as e:
        logger.error(f"Error fetching demo vessels: {e}")
        raise HTTPException(status_code=500, detail="Error fetching demo vessel data.")

@router.get("/vessels/search")
async def search_demo_vessels(query: str = Query(..., description="MMSI or Name to search")):
    """
    Search synthetic demo vessels by MMSI or Name.
    """
    try:
        # We don't have bounds for search, so just pass a massive bounding box to get all updated vessels
        vessels = demo_vessel_service.get_vessels(north=90, south=-90, east=180, west=-180)
        query = query.lower().strip()
        for v in vessels:
            if v["mmsi"] == query or query in v["name"].lower():
                return v
        
        raise HTTPException(status_code=404, detail="Demo vessel not found.")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error searching demo vessels: {e}")
        raise HTTPException(status_code=500, detail="Error searching demo vessel data.")

@router.get("/landing-stats")
async def get_landing_stats():
    """
    Fetch dynamic stats for the landing page.
    """
    import random
    return [
        { "id": "vessels", "label": "Live Vessels", "value": str(random.randint(110, 160)), "trend": f"+{random.randint(5, 25)} Active", "color": "text-white" },
        { "id": "tuna", "label": "Tuna Forecast", "value": f"{random.randint(75, 95)}%", "trend": "High Probability", "color": "text-emerald-400" },
        { "id": "market", "label": "Market Rate", "value": f"₹{random.randint(390, 450)}", "suffix": "/kg", "trend": f"+₹{random.randint(10, 30)} Today", "color": "text-sky-300" },
        { "id": "pressure", "label": "Pressure Zones", "value": str(random.randint(1, 6)), "trend": "Conservation Alert", "color": "text-rose-400" }
    ]

