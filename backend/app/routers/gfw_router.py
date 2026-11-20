from fastapi import APIRouter, HTTPException, Query
from app.services.gfw_service import GFWService
import logging
import random

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/gfw", tags=["Global Fishing Watch"])

gfw_service = GFWService()

def normalize_gfw_vessel(entry: dict) -> dict:
    """Normalize GFW search response to Oceanix vessel format."""
    mmsi = str(entry.get("mmsi", ""))
    imo = str(entry.get("imo", ""))
    
    # Safe numerical parsing
    def safe_float(val):
        try:
            return float(val) if val is not None else None
        except ValueError:
            return None

    vessel_name = entry.get("shipname")
    if not vessel_name and mmsi:
        vessel_name = f"Vessel {mmsi}"
    elif not vessel_name:
        vessel_name = "Unknown Vessel"

    return {
        "id": entry.get("id", mmsi or imo or str(random.randint(100000, 999999))),
        "name": vessel_name,
        "mmsi": mmsi or None,
        "imo": imo or None,
        "flag": entry.get("flag") or None,
        "type": entry.get("vesselType") or None,
        "source": "Global Fishing Watch",
        # Sometimes GFW basic search doesn't return coordinates directly.
        # We will extract them if they are present.
        "latitude": safe_float(entry.get("latitude")),
        "longitude": safe_float(entry.get("longitude")),
    }

@router.get("/vessels/search")
async def search_gfw_vessels(
    query: str = Query(..., description="Search query, e.g. mmsi:123456789 or shipname:TUNA"),
    limit: int = Query(10, description="Result limit"),
    offset: int = Query(0, description="Pagination offset")
):
    try:
        data = await gfw_service.search_vessels(query=query, limit=limit, offset=offset)
        entries = data.get("entries", [])
        
        normalized = [normalize_gfw_vessel(e) for e in entries]
        
        return {
            "success": True,
            "total": data.get("total", len(normalized)),
            "vessels": normalized
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in search_gfw_vessels: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/health")
async def gfw_health_check():
    """Check connection and authentication to GFW API."""
    return await gfw_service.check_health()

@router.get("/test/vessel")
async def test_gfw_vessel_search():
    """
    Diagnostic endpoint that makes ONE safe vessel identity API request 
    using public-global-vessel-identity:latest.
    """
    try:
        data = await gfw_service.search_vessels(query="mmsi:123456789", limit=1)
        return {
            "success": True,
            "status_code": 200,
            "provider": "Global Fishing Watch",
            "message": "GFW token is authenticated and has permission for this dataset."
        }
    except HTTPException as e:
        if e.status_code == 403:
            return {
                "success": False,
                "status_code": 403,
                "error_type": "permission",
                "message": "GFW token is authenticated but does not have permission for this dataset."
            }
        return {
            "success": False,
            "status_code": e.status_code,
            "error_type": "api_error",
            "message": e.detail
        }
    except Exception as e:
        return {
            "success": False,
            "status_code": 500,
            "error_type": "internal_error",
            "message": str(e)
        }

from fastapi import Response, Query
from typing import Optional

@router.get("/tiles/{z}/{x}/{y}")
async def get_gfw_tile(
    z: int, 
    x: int, 
    y: int,
    start_date: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date (YYYY-MM-DD)"),
    interval: Optional[str] = Query("DAY", description="Temporal interval (e.g., DAY, HOUR)")
):
    """Proxy image tiles from GFW 4Wings Heatmap API."""
    try:
        content = await gfw_service.get_vessel_presence_tile(z, x, y, start_date, end_date, interval)
        # GFW API returns MVT (Mapbox Vector Tile) if format=MVT is requested.
        # However, if it returns an image or an empty tile (due to Leaflet compatibility), 
        # we try to maintain functionality. The request sets format=MVT.
        return Response(content=content, media_type="application/vnd.mapbox-vector-tile")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching tile {z}/{x}/{y}: {e}")
        raise HTTPException(status_code=500, detail="Error fetching map tile.")

@router.get("/interaction/{z}/{x}/{y}/{cells}")
async def get_gfw_interaction(
    z: int, 
    x: int, 
    y: int, 
    cells: str,
    start_date: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date (YYYY-MM-DD)"),
    interval: Optional[str] = Query("DAY", description="Temporal interval (e.g., DAY, HOUR)")
):
    """Proxy interaction data from GFW 4Wings Interaction API and normalize it."""
    try:
        raw_data = await gfw_service.get_vessel_interaction(z, x, y, cells, start_date, end_date, interval)
        
        # 4Wings interaction data is usually a list of features/vessels
        vessels_list = []
        
        # Try to parse based on common GFW interaction formats
        # Sometimes it's a list directly, sometimes it's under 'data' or 'features'
        items = raw_data if isinstance(raw_data, list) else raw_data.get('data', raw_data.get('features', []))
        
        if isinstance(items, dict): # if it's a single object
            items = [items]
            
        for item in items:
            props = item.get('properties', item) if isinstance(item, dict) else item
            if not isinstance(props, dict): continue
            
            mmsi = str(props.get('mmsi', props.get('id', '')))
            
            # Safe numerical parsing
            def safe_float(val):
                try:
                    return float(val) if val is not None else None
                except ValueError:
                    return None
            
            vessels_list.append({
                "vessel_id": props.get("id", mmsi or str(random.randint(100000, 999999))),
                "mmsi": mmsi or None,
                "imo": props.get("imo") or None,
                "name": props.get("shipname", f"Vessel {mmsi}" if mmsi else "Unknown Vessel"),
                "latitude": None,
                "longitude": None,
                "speed": safe_float(props.get("speed") or props.get("sog")),
                "course": safe_float(props.get("course") or props.get("cog")),
                "vessel_type": props.get("vesselType") or None,
                "flag": props.get("flag") or None,
                "timestamp": props.get("timestamp") or None
            })

        return {
            "source": "global_fishing_watch",
            "dataset": "public-global-presence:latest",
            "data_type": "ais_vessel_presence",
            "vessels": vessels_list
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching interaction for {z}/{x}/{y} cells {cells}: {e}")
        raise HTTPException(status_code=500, detail="Error fetching interaction data.")

@router.get("/vessels/markers")
async def get_gfw_vessel_markers(
    north: float = Query(..., description="North bound latitude"),
    south: float = Query(..., description="South bound latitude"),
    east: float = Query(..., description="East bound longitude"),
    west: float = Query(..., description="West bound longitude"),
    zoom: int = Query(..., description="Map zoom level")
):
    """
    Fetch vessel markers for the given viewport by aggregating GFW MVT tiles 
    and querying the Interaction and Vessel APIs.
    """
    try:
        vessels, total_detected = await gfw_service.get_vessels_in_viewport(north, south, east, west, zoom)
        total_with_coords = sum(1 for v in vessels if v.get("latitude") is not None and v.get("longitude") is not None)
        return {
            "vessels": vessels,
            "total_detected": total_detected,
            "total_with_coordinates": total_with_coords,
            "source": "Global Fishing Watch"
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching viewport vessel markers: {e}")
        raise HTTPException(status_code=500, detail="Error fetching vessel markers for viewport.")

@router.get("/test/presence")
async def test_gfw_presence():
    """
    Test endpoint to verify access to public-global-presence:latest.
    We test by requesting tile 0/0/0.
    """
    try:
        await gfw_service.get_vessel_presence_tile(0, 0, 0)
        return {
            "success": True,
            "status": 200,
            "message": "Successfully accessed public-global-presence:latest"
        }
    except HTTPException as e:
        if e.status_code == 403:
            return {
                "success": False,
                "status": 403,
                "message": "GFW token is not authorized for this resource"
            }
        return {
            "success": False,
            "status": e.status_code,
            "message": e.detail
        }
    except Exception as e:
        return {
            "success": False,
            "status": 500,
            "message": str(e)
        }
