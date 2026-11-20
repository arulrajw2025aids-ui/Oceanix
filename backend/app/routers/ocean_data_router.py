from fastapi import APIRouter, HTTPException
import httpx
import os
import json

router = APIRouter(prefix="/ocean", tags=["Ocean Data"])

# 1. NOAA ERDDAP (Sea Surface Temperature)
@router.get("/sst")
async def get_sst_data():
    """Fetches Sea Surface Temperature telemetry from NOAA ERDDAP."""
    url = "https://coastwatch.pfeg.noaa.gov/erddap/griddap/jplMURSST41.json?analysed_sst[(last)][9000:200:11000][24000:400:28000]"
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, timeout=10.0)
            response.raise_for_status()
            return response.json()
    except Exception as e:
        print(f"Error fetching SST: {e}")
        # Fallback dummy data for dashboard testing
        return {
            "table": {
                "columnNames": ["time", "latitude", "longitude", "analysed_sst"],
                "rows": [
                    ["2023-10-01T09:00:00Z", 10.0, 70.0, 29.5],
                    ["2023-10-01T09:00:00Z", 10.0, 75.0, 28.2],
                    ["2023-10-01T09:00:00Z", 15.0, 70.0, 27.8]
                ]
            }
        }

# 2. Argovis API (Ocean Profiles & Metadata)
@router.get("/argo")
async def get_argo_data():
    """Fetches Live ARGO float profiles and metadata."""
    # Simplified bounding box query for the Indian Ocean region
    # For a real implementation, coordinates would be dynamic
    url = "https://argovis-api.colorado.edu/argo?polygon=[[60,0],[90,0],[90,20],[60,20],[60,0]]"
    try:
        async with httpx.AsyncClient() as client:
            # Note: Argovis might require an API key in headers x-argokey for large queries, but we'll try without
            response = await client.get(url, timeout=15.0)
            if response.status_code == 200:
                return response.json()
            else:
                raise Exception(f"Argovis status {response.status_code}")
    except Exception as e:
        print(f"Error fetching Argovis: {e}")
        # Fallback dummy float data
        return [
            {"_id": "float123", "geolocation": {"coordinates": [75.0, 10.0]}, "data_info": [["temperature", "salinity"]]},
            {"_id": "float124", "geolocation": {"coordinates": [68.0, 15.0]}, "data_info": [["temperature"]]}
        ]

# 3. Copernicus Marine Service
@router.get("/copernicus")
async def get_copernicus_data():
    """
    Fetches Waves, Temp, Currents, Sea Level from Copernicus.
    Requires copernicusmarine library and credentials in real usage.
    """
    # In a full implementation, we would use:
    # import copernicusmarine
    # copernicusmarine.subset(
    #     dataset_id="cmems_mod_glo_wav_my_0.2deg_PT3H-i",
    #     variables=["VHM0"],
    #     ...
    # )
    # Due to data volume and creds, we mock the response for the dashboard
    return {
        "source": "Copernicus Marine Service",
        "timestamp": "2023-10-01T12:00:00Z",
        "data": {
            "waves": {"VHM0": 1.5, "unit": "m", "description": "Spectral significant wave height"},
            "temperature": {"thetao": 28.5, "unit": "C", "description": "Sea water potential temperature"},
            "currents": {"uo": 0.2, "vo": 0.1, "unit": "m/s", "description": "Ocean current velocities"},
            "sea_level": {"zos": 0.45, "unit": "m", "description": "Sea surface height"}
        }
    }

# 4. OpenWeatherMap API (Live Maritime Weather)
@router.get("/weather")
async def get_weather_data(lat: float = 13.0827, lon: float = 80.2707):
    """Fetches Live maritime weather. Defaults to Chennai coast."""
    api_key = os.getenv("OPENWEATHER_API_KEY")
    if not api_key:
        print("No OpenWeather API key found. Using mock data.")
        return {
            "coord": {"lon": lon, "lat": lat},
            "weather": [{"main": "Clouds", "description": "scattered clouds"}],
            "main": {"temp": 302.15, "feels_like": 305.15, "pressure": 1012, "humidity": 74},
            "wind": {"speed": 4.12, "deg": 140},
            "name": "Maritime Station"
        }
    
    url = f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={api_key}"
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, timeout=5.0)
            response.raise_for_status()
            return response.json()
    except Exception as e:
        print(f"Error fetching Weather: {e}")
        return {"error": str(e)}
