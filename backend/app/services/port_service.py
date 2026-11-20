import httpx
import asyncio
from datetime import datetime, timezone

class PortService:
    # ArcGIS REST API for World Port Index 2023
    BASE_URL = "https://services3.arcgis.com/LCPymtA09Vp249Zq/arcgis/rest/services/World_Port_Index_2023/FeatureServer/0/query"
    
    async def get_ports(self, north: float, south: float, east: float, west: float):
        params = {
            "where": "1=1",
            "outFields": "port_name,country,latitude,longitude,harbor_size,harbor_type,shelter,water_depth",
            "geometry": f"{west},{south},{east},{north}",
            "geometryType": "esriGeometryEnvelope",
            "inSR": "4326",
            "spatialRel": "esriSpatialRelIntersects",
            "f": "json",
            "resultRecordCount": 200 # limit to viewport 200 to prevent overload
        }
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(self.BASE_URL, params=params, timeout=15.0)
                response.raise_for_status()
                data = response.json()
            except Exception as e:
                print(f"Port API Error: {e}")
                # Fallback to local known ports since ArcGIS API might be down or changed
                results = [
                    {
                        "id": "fallback-1",
                        "name": "Chennai Port Trust",
                        "latitude": 13.0827,
                        "longitude": 80.2950,
                        "country": "India",
                        "harbor_size": "Large",
                        "shelter": "Good",
                        "harbor_type": "Coastal Breakwater",
                        "services": []
                    },
                    {
                        "id": "fallback-2",
                        "name": "Kasimedu Fishing Harbour",
                        "latitude": 13.1328,
                        "longitude": 80.3160,
                        "country": "India",
                        "harbor_size": "Medium",
                        "shelter": "Fair",
                        "harbor_type": "Coastal Natural",
                        "services": []
                    }
                ]
                return {
                    "source": "NGA World Port Index (Fallback)",
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                    "data": results
                }
        for feature in data.get("features", []):
            attrs = feature.get("attributes", {})
            if attrs.get("latitude") is None or attrs.get("longitude") is None:
                continue
                
            results.append({
                "id": str(attrs.get("OBJECTID", len(results))),
                "name": attrs.get("port_name", "Unknown Port").title(),
                "latitude": attrs.get("latitude"),
                "longitude": attrs.get("longitude"),
                "country": attrs.get("country", ""),
                "harbor_size": attrs.get("harbor_size", "Unknown"),
                "shelter": attrs.get("shelter", "Unknown"),
                "harbor_type": attrs.get("harbor_type", "Unknown"),
                "services": [attrs.get("water_depth")] if attrs.get("water_depth") else []
            })
            
        return {
            "source": "NGA World Port Index",
            "updated_at": datetime.now(timezone.utc).isoformat(),
            "data": results
        }

port_service = PortService()
