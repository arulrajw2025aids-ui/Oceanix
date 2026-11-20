import os
import httpx
import logging
import math
import mapbox_vector_tile
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException
from cachetools import TTLCache
from fastapi import HTTPException

logger = logging.getLogger(__name__)

# Fallback base URL for GFW if not in .env
GFW_BASE_URL = os.getenv("GFW_BASE_URL", "https://gateway.api.globalfishingwatch.org")

class GFWService:
    def __init__(self):
        self.api_token = os.getenv("GFW_API_TOKEN")
        # Cache for viewport queries to prevent excessive API calls
        # 100 items, expires in 5 minutes
        self.viewport_cache = TTLCache(maxsize=100, ttl=300)

    def _get_headers(self) -> dict:
        if not self.api_token:
            logger.error("GFW API token is missing")
            raise HTTPException(status_code=500, detail="Global Fishing Watch is temporarily unavailable.")
        return {
            "Authorization": f"Bearer {self.api_token}",
            "Accept": "application/json",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36"
        }

    def _handle_error(self, e: httpx.HTTPStatusError):
        status = e.response.status_code
        logger.warning(f"GFW request failed with status: {status}. Response: {e.response.text}")

        if status == 422:
            raise HTTPException(status_code=422, detail="Invalid Global Fishing Watch request. Check required dataset parameters.")
        elif status == 403:
            raise HTTPException(status_code=403, detail="Global Fishing Watch access is not authorized for this dataset.")
        elif status == 401:
            raise HTTPException(status_code=401, detail="Global Fishing Watch authentication failed.")
        elif status == 429:
            raise HTTPException(status_code=429, detail="Global Fishing Watch request limit reached. Please try again later.")
        else:
            raise HTTPException(status_code=500, detail="Global Fishing Watch is temporarily unavailable.")

    def _handle_network_error(self, e: Exception):
        logger.error(f"Network error connecting to GFW: {str(e)}")
        raise HTTPException(status_code=503, detail="Unable to connect to Global Fishing Watch.")

    def get_gfw_vessel_date_range(self) -> dict:
        """
        Calculate a safe default date range for GFW vessel queries.
        Uses the last 7 days from the current UTC date.
        """
        end_date = datetime.now(timezone.utc)
        start_date = end_date - timedelta(days=7)
        return {
            "start": start_date.strftime("%Y-%m-%d"),
            "end": end_date.strftime("%Y-%m-%d")
        }

    def _validate_date_range(self, start_str: str, end_str: str, interval: str) -> None:
        """Validate that the date range does not exceed the interval limit."""
        try:
            start_date = datetime.strptime(start_str, "%Y-%m-%d")
            end_date = datetime.strptime(end_str, "%Y-%m-%d")
            duration_days = (end_date - start_date).days

            if interval == "HOUR" and duration_days > 20:
                # Limit for HOUR is technically 10-20 days, capping at 20.
                raise ValueError("Date range exceeds the maximum duration for HOUR interval (20 days).")
            elif interval == "DAY" and duration_days > 366:
                raise ValueError("Date range exceeds the maximum duration for DAY interval (366 days).")
        except ValueError as e:
            if "does not match format" in str(e):
                raise ValueError("Invalid date format. Expected YYYY-MM-DD.")
            raise e

    async def search_vessels(self, query: str, limit: int = 10, offset: int = 0) -> dict:
        """
        Search for vessels in the Global Fishing Watch API using the 
        public-global-vessel-identity:latest dataset.
        """
        url = f"{GFW_BASE_URL}/v3/vessels/search"
        params = [
            ("query", query),
            ("limit", limit),
            ("datasets[0]", "public-global-vessel-identity:latest")
        ]
        if offset > 0:
            params.append(("offset", offset))
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    url, 
                    headers=self._get_headers(), 
                    params=params,
                    timeout=10.0
                )
                response.raise_for_status()
                logger.info(f"GFW request: endpoint=/v3/vessels/search status=200")
                return response.json()
        except httpx.HTTPStatusError as e:
            self._handle_error(e)
        except Exception as e:
            self._handle_network_error(e)

    async def check_health(self) -> dict:
        """
        Check the connection and authentication to GFW.
        """
        if not self.api_token:
             return {
                "provider": "Global Fishing Watch",
                "status": "error",
                "message": "Missing API token"
             }

        try:
            url = f"{GFW_BASE_URL}/v3/vessels/search"
            params = [
                ("query", "mmsi:123456789"),
                ("limit", 1),
                ("datasets[0]", "public-global-vessel-identity:latest")
            ]
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    url,
                    headers=self._get_headers(),
                    params=params,
                    timeout=10.0
                )
                if response.status_code == 403:
                     return {
                        "provider": "Global Fishing Watch",
                        "status": "permission_error",
                        "message": "The current API token does not have permission for this dataset."
                    }
                response.raise_for_status()
                return {
                    "provider": "Global Fishing Watch",
                    "status": "connected"
                }
        except httpx.HTTPStatusError as e:
            if e.response.status_code == 403:
                return {
                    "provider": "Global Fishing Watch",
                    "status": "permission_error",
                    "message": "The current API token does not have permission for this dataset."
                }
            return {
                "provider": "Global Fishing Watch",
                "status": "error",
                "message": f"API returned status {e.response.status_code}"
            }
        except Exception as e:
            return {
                "provider": "Global Fishing Watch",
                "status": "error",
                "message": "Network error"
            }

    async def get_vessel_presence_tile(self, z: int, x: int, y: int, start_date: str = None, end_date: str = None, interval: str = "DAY") -> bytes:
        """
        Proxy requests to the GFW Heatmap API to get vessel presence map tiles.
        """
        url = f"{GFW_BASE_URL}/v3/4wings/tile/heatmap/{z}/{x}/{y}"
        
        if not start_date or not end_date:
            dates = self.get_gfw_vessel_date_range()
            start_date = dates["start"]
            end_date = dates["end"]
            
        try:
            self._validate_date_range(start_date, end_date, interval)
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

        date_range = f"{start_date},{end_date}"
        
        params = [
            ("datasets[0]", "public-global-presence:latest"),
            ("interval", interval),
            ("date-range", date_range),
            ("format", "MVT")
        ]
        
        logger.info(f"GFW vessel tile request: z={z} x={x} y={y} interval={interval} dataset=public-global-presence:latest date_range={date_range}")
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    url,
                    headers=self._get_headers(),
                    params=params,
                    timeout=10.0
                )
                response.raise_for_status()
                return response.content
        except httpx.HTTPStatusError as e:
            self._handle_error(e)
        except Exception as e:
            self._handle_network_error(e)

    async def get_fishing_effort_tile(self, z: int, x: int, y: int, start_date: str = None, end_date: str = None, interval: str = "DAY") -> bytes:
        """
        Proxy requests to the GFW Heatmap API to get fishing effort map tiles.
        """
        url = f"{GFW_BASE_URL}/v3/4wings/tile/heatmap/{z}/{x}/{y}"
        
        if not start_date or not end_date:
            dates = self.get_gfw_vessel_date_range()
            start_date = dates["start"]
            end_date = dates["end"]
            
        try:
            self._validate_date_range(start_date, end_date, interval)
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

        date_range = f"{start_date},{end_date}"
        
        params = [
            ("datasets[0]", "public-global-fishing-effort:latest"),
            ("interval", interval),
            ("date-range", date_range),
            ("format", "MVT")
        ]
        
        logger.info(f"GFW fishing effort tile request: z={z} x={x} y={y} interval={interval} dataset=public-global-fishing-effort:latest date_range={date_range}")
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    url,
                    headers=self._get_headers(),
                    params=params,
                    timeout=10.0
                )
                response.raise_for_status()
                return response.content
        except httpx.HTTPStatusError as e:
            self._handle_error(e)
        except Exception as e:
            self._handle_network_error(e)

    async def get_vessel_interaction(self, z: int, x: int, y: int, cells: str, start_date: str = None, end_date: str = None, interval: str = "DAY") -> dict:
        """
        Proxy requests to the GFW Interaction API when a user clicks on a cell.
        """
        url = f"{GFW_BASE_URL}/v3/4wings/interaction/{z}/{x}/{y}/{cells}"
        
        if not start_date or not end_date:
            dates = self.get_gfw_vessel_date_range()
            start_date = dates["start"]
            end_date = dates["end"]
            
        try:
            self._validate_date_range(start_date, end_date, interval)
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

        date_range = f"{start_date},{end_date}"
        
        params = [
            ("datasets[0]", "public-global-presence:latest"),
            ("date-range", date_range)
        ]
        
        logger.info(f"GFW vessel interaction request: z={z} x={x} y={y} cells={cells} dataset=public-global-presence:latest date_range={date_range}")
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    url,
                    headers=self._get_headers(),
                    params=params,
                    timeout=10.0
                )
                response.raise_for_status()
                return response.json()
        except httpx.HTTPStatusError as e:
            self._handle_error(e)
        except Exception as e:
            self._handle_network_error(e)

    def get_tiles_for_viewport(self, north: float, south: float, east: float, west: float, zoom: int) -> list:
        """Calculate the Mercator tiles (z, x, y) that cover a given lat/lon bounding box."""
        def lat_lon_to_tile(lat, lon, zoom):
            lat_rad = math.radians(lat)
            n = 2.0 ** zoom
            x_tile = int((lon + 180.0) / 360.0 * n)
            y_tile = int((1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n)
            return x_tile, y_tile

        # Clamp values
        north = max(-89.9, min(89.9, north))
        south = max(-89.9, min(89.9, south))
        east = max(-180, min(180, east))
        west = max(-180, min(180, west))

        x_min, y_min = lat_lon_to_tile(north, west, zoom)
        x_max, y_max = lat_lon_to_tile(south, east, zoom)
        
        # Ensure correct ordering
        x_start, x_end = min(x_min, x_max), max(x_min, x_max)
        y_start, y_end = min(y_min, y_max), max(y_min, y_max)
        
        tiles = []
        # Limit to a reasonable number of tiles to avoid abuse/overloading
        max_tiles = 25
        count = 0
        
        for x in range(x_start, x_end + 1):
            for y in range(y_start, y_end + 1):
                if count >= max_tiles:
                    return tiles
                tiles.append((zoom, x, y))
                count += 1
                
        return tiles

    async def get_vessels_in_viewport(self, north: float, south: float, east: float, west: float, zoom: int) -> list:
        """
        Fetch vessel identities present within the given viewport.
        Uses MVT parsing to find cell interactions, then fetches vessel details.
        Does not return fake coordinates.
        """
        cache_key = f"{north},{south},{east},{west},{zoom}"
        if cache_key in self.viewport_cache:
            return self.viewport_cache[cache_key]
            
        tiles = self.get_tiles_for_viewport(north, south, east, west, zoom)
        
        # Dates
        dates = self.get_gfw_vessel_date_range()
        start_date = dates["start"]
        end_date = dates["end"]
        
        all_vessel_ids = set()
        
        # Step 1: For each tile, fetch MVT and extract cell IDs
        for z, x, y in tiles:
            try:
                tile_bytes = await self.get_vessel_presence_tile(z, x, y, start_date, end_date, "DAY")
                if not tile_bytes: continue
                
                decoded_data = mapbox_vector_tile.decode(tile_bytes)
                if not decoded_data: continue
                
                first_layer = list(decoded_data.keys())[0]
                features = decoded_data[first_layer].get('features', [])
                
                # Extract cell IDs
                cell_ids = [f['properties']['cell'] for f in features if 'properties' in f and 'cell' in f['properties']]
                
                # Step 2: Fetch interaction for those cells
                if cell_ids:
                    # GFW interaction API might fail if we send too many cells at once. Batch to first 50.
                    cells_str = ','.join(map(str, cell_ids[:50]))
                    
                    interaction_data = await self.get_vessel_interaction(z, x, y, cells_str, start_date, end_date, "DAY")
                    
                    vessels = interaction_data.get('data', []) if isinstance(interaction_data, dict) else interaction_data
                    if isinstance(vessels, dict) and 'features' in vessels:
                         vessels = vessels['features']
                    elif isinstance(vessels, dict):
                         vessels = [vessels]
                         
                    for v in vessels:
                        vid = v.get('properties', v).get('id')
                        if vid:
                            all_vessel_ids.add(vid)
                            
            except Exception as e:
                logger.warning(f"Failed processing tile {z}/{x}/{y} for viewport vessels: {e}")
                continue

        # Step 3: Fetch identity details for the unique vessel IDs
        final_vessels = []
        total_detected = len(all_vessel_ids)
        for vid in list(all_vessel_ids)[:20]: # Limit to 20 to prevent excessive API calls
            try:
                # We use the search endpoint to get basic info.
                search_res = await self.search_vessels(query=f"id:{vid}", limit=1)
                entries = search_res.get("entries", [])
                if not entries: continue
                
                entry = entries[0]
                self_reported = entry.get('selfReportedInfo', [{}])[0]
                
                mmsi = self_reported.get("ssvid")
                
                vessel_info = {
                    "vessel_id": vid,
                    "name": self_reported.get("shipname", f"Vessel {mmsi}" if mmsi else "Unknown"),
                    "mmsi": mmsi,
                    "imo": self_reported.get("imo"),
                    "flag": self_reported.get("flag"),
                    "vessel_type": self_reported.get("shiptype"),
                    "speed": None,
                    "course": None,
                    "latitude": None,
                    "longitude": None,
                    "timestamp": self_reported.get("transmissionDateTo")
                }
                final_vessels.append(vessel_info)
            except Exception as e:
                logger.warning(f"Failed fetching details for vessel {vid}: {e}")
                continue
                
        # Cache and return
        result = (final_vessels, total_detected)
        self.viewport_cache[cache_key] = result
        return result
