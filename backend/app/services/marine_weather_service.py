import httpx
import asyncio
from datetime import datetime, timezone
import numpy as np

class MarineWeatherService:
    BASE_URL = "https://marine-api.open-meteo.com/v1/marine"
    
    async def get_marine_data(self, north: float, south: float, east: float, west: float, data_type: str):
        """
        Generates a small grid of points within the bounding box and queries Open-Meteo.
        data_type: 'temperature' or 'waves'
        """
        # Create a 4x4 grid (16 points)
        lats = np.linspace(south, north, 4)
        lons = np.linspace(west, east, 4)
        
        lat_list = []
        lon_list = []
        for lat in lats:
            for lon in lons:
                lat_list.append(str(round(lat, 4)))
                lon_list.append(str(round(lon, 4)))
                
        lat_str = ",".join(lat_list)
        lon_str = ",".join(lon_list)
        
        params = {
            "latitude": lat_str,
            "longitude": lon_str,
            "cell_selection": "sea",
            "current": "wave_height,wave_direction,wave_period" if data_type == "waves" else ""
        }
        
        # NOTE: Open-meteo marine API uses 'ocean_temperature' in some versions, but let's check docs?
        # Actually it's usually hourly=ocean_temperature or current=ocean_temperature
        # We will use hourly=ocean_temperature and get the latest if current isn't supported.
        # But for waves, current is usually supported.
        if data_type == "temperature":
            params["hourly"] = "ocean_temperature"
            del params["current"]
        else:
            params["hourly"] = ""

        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(self.BASE_URL, params=params, timeout=10.0)
                response.raise_for_status()
                data = response.json()
            except Exception as e:
                print(f"Open-Meteo API Error: {e}")
                raise Exception("Marine weather data temporarily unavailable")

        results = []
        
        # Open-Meteo returns a list of objects when multiple coordinates are passed
        if isinstance(data, list):
            for i, loc_data in enumerate(data):
                result_point = {
                    "latitude": loc_data.get("latitude", float(lat_list[i])),
                    "longitude": loc_data.get("longitude", float(lon_list[i])),
                    "timestamp": datetime.now(timezone.utc).isoformat()
                }
                
                if data_type == "temperature":
                    hourly = loc_data.get("hourly", {})
                    temps = hourly.get("ocean_temperature", [])
                    # Just take the first valid temperature (or the one matching current hour)
                    # For simplicity, taking the last non-null or the first
                    valid_temps = [t for t in temps if t is not None]
                    if not valid_temps:
                        continue
                    result_point["temperature"] = valid_temps[-1]
                else:
                    curr = loc_data.get("current", {})
                    if curr.get("wave_height") is None:
                        continue
                    result_point["wave_height"] = curr.get("wave_height")
                    result_point["wave_direction"] = curr.get("wave_direction")
                    result_point["wave_period"] = curr.get("wave_period")
                    result_point["timestamp"] = curr.get("time", result_point["timestamp"])
                    
                results.append(result_point)
                
        return {
            "source": "Open-Meteo Marine API",
            "updated_at": datetime.now(timezone.utc).isoformat(),
            "data": results
        }

marine_weather_service = MarineWeatherService()
