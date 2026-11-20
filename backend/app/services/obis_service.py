import httpx
import asyncio
from datetime import datetime, timezone

class ObisService:
    BASE_URL = "https://api.obis.org/v3"
    
    async def get_species_locations(self, north: float, south: float, east: float, west: float):
        """
        Fetches up to 100 recent species occurrences within the bounding box.
        """
        # Create a WKT POLYGON for the bounding box
        # OBIS expects: POLYGON ((min_lon min_lat, min_lon max_lat, max_lon max_lat, max_lon min_lat, min_lon min_lat))
        wkt_polygon = f"POLYGON (({west} {south}, {west} {north}, {east} {north}, {east} {south}, {west} {south}))"
        
        params = {
            "geometry": wkt_polygon,
            "size": 100,
            "hasextensions": "MeasurementOrFact" # Filter to get higher quality data if needed, or just remove
        }
        
        async with httpx.AsyncClient() as client:
            try:
                # Need a long timeout since OBIS can be slow for large polygons
                response = await client.get(f"{self.BASE_URL}/occurrence", params=params, timeout=20.0)
                response.raise_for_status()
                data = response.json()
            except Exception as e:
                print(f"OBIS API Error: {e}")
                raise Exception("Species data temporarily unavailable")
                
        results = []
        for record in data.get("results", []):
            if "decimalLatitude" not in record or "decimalLongitude" not in record:
                continue
                
            results.append({
                "id": record.get("id"),
                "scientific_name": record.get("scientificName", "Unknown"),
                "common_name": record.get("vernacularName", "Unknown"),
                "taxon_id": record.get("taxonID", ""),
                "latitude": record["decimalLatitude"],
                "longitude": record["decimalLongitude"],
                "observation_date": record.get("eventDate", ""),
                "basis_of_record": record.get("basisOfRecord", "Unknown")
            })
            
        return {
            "source": "OBIS",
            "updated_at": datetime.now(timezone.utc).isoformat(),
            "data": results
        }
        
    async def get_availability_heatmap(self, north: float, south: float, east: float, west: float):
        """
        Fetches gridded occurrence data (density) to render a heatmap.
        """
        wkt_polygon = f"POLYGON (({west} {south}, {west} {north}, {east} {north}, {east} {south}, {west} {south}))"
        
        params = {
            "geometry": wkt_polygon
        }
        
        # Grid level 5 or 6 is usually good for regional view
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(f"{self.BASE_URL}/occurrence/grid/5", params=params, timeout=20.0)
                response.raise_for_status()
                data = response.json()
            except Exception as e:
                print(f"OBIS Grid API Error: {e}")
                raise Exception("Availability heatmap data temporarily unavailable")
                
        # The grid API returns GeoJSON features (hexagons or squares) with properties like "n" (number of records)
        results = []
        for feature in data.get("features", []):
            geom = feature.get("geometry", {})
            props = feature.get("properties", {})
            
            # Since it's a grid, we can just take the centroid for Leaflet Heatmap Layer
            # Or pass back the polygon for vector rendering.
            # HeatmapLayer expects lat, lon, intensity
            if geom.get("type") == "Polygon":
                # Rough centroid
                coords = geom["coordinates"][0]
                lons = [c[0] for c in coords]
                lats = [c[1] for c in coords]
                avg_lon = sum(lons) / len(lons)
                avg_lat = sum(lats) / len(lats)
                
                results.append({
                    "latitude": avg_lat,
                    "longitude": avg_lon,
                    "intensity": props.get("n", 1)
                })
                
        return {
            "source": "OBIS",
            "updated_at": datetime.now(timezone.utc).isoformat(),
            "data": results
        }

obis_service = ObisService()
