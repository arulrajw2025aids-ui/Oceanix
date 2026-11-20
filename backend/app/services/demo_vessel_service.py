import random
from datetime import datetime, timezone
import math

class DemoVesselService:
    def __init__(self):
        self.start_time = datetime.now(timezone.utc)
        self.vessels = self._generate_vessels()

    def _generate_vessels(self):
        vessels = []
        
        # Distribution: 70 Arabian Sea, 80 Bay of Bengal, 50 Indian Ocean
        # Distribution: 70 Arabian Sea, 80 Bay of Bengal, 50 Indian Ocean
        # Sub-divided into safe offshore rectangles to avoid landmasses
        regions = [
            # Arabian Sea
            {"name": "Arabian Sea", "boxes": [
                {"lat_range": (15.0, 20.0), "lon_range": (68.0, 71.0)}, # West of MH/GJ
                {"lat_range": (10.0, 15.0), "lon_range": (70.0, 73.0)}  # West of KA/KL
            ], "count": 70},
            
            # Bay of Bengal
            {"name": "Bay of Bengal", "boxes": [
                {"lat_range": (11.0, 16.0), "lon_range": (81.0, 85.0)}, # East of TN/AP
                {"lat_range": (16.0, 19.0), "lon_range": (85.0, 88.0)}  # East of AP/OD
            ], "count": 80},
            
            # Indian Ocean
            {"name": "Indian Ocean", "boxes": [
                {"lat_range": (2.0, 5.0), "lon_range": (75.0, 78.0)},   # Between Maldives & SL
                {"lat_range": (-2.0, 3.0), "lon_range": (80.0, 85.0)}   # South of SL
            ], "count": 50},
        ]
        
        vessel_types = ["Fishing Vessel", "Trawler", "Cargo Vessel", "Container Ship", "Tanker", "Research Vessel", "Patrol Vessel"]
        flags = ["IN", "MV", "LK", "ID", "SG", "MY"]
        
        mmsi_base = 900000001
        
        for region in regions:
            for _ in range(region["count"]):
                box = random.choice(region["boxes"])
                v_id = f"DEMO-VESSEL-{mmsi_base}"
                vessels.append({
                    "id": v_id,
                    "name": f"Oceanix Demo Vessel {mmsi_base - 900000000:03d}",
                    "mmsi": str(mmsi_base),
                    "imo": None,
                    "vessel_type": random.choice(vessel_types),
                    "flag": random.choice(flags),
                    "initial_latitude": random.uniform(box["lat_range"][0], box["lat_range"][1]),
                    "initial_longitude": random.uniform(box["lon_range"][0], box["lon_range"][1]),
                    "speed": random.uniform(3.0, 25.0), # knots
                    "heading": random.uniform(0.0, 360.0),
                    "source": "OCEANIX DEMO DATA",
                    "synthetic": True,
                    "region": region["name"],
                    "start_time": datetime.now(timezone.utc).timestamp(),
                    "bounds": region # for movement constraint
                })
                mmsi_base += 1
                
        return vessels

    def get_vessels(self, north: float, south: float, east: float, west: float):
        current_time = datetime.now(timezone.utc)
        elapsed_seconds = (current_time - self.start_time).total_seconds()
        
        # 1 knot = 1.852 km/h. 
        # 1 degree of latitude is ~111 km.
        # So 1 knot is roughly 1.852 / 111 = 0.0166 degrees per hour = 0.0000046 degrees per second.
        
        active_vessels = []
        for v in self.vessels:
            elapsed_seconds = current_time.timestamp() - v["start_time"]
            
            # Calculate current position based on speed, heading and elapsed time
            dist_deg = v["speed"] * 0.0000046 * elapsed_seconds
            
            # Simple displacement (ignoring projection for demo purposes)
            delta_lat = dist_deg * math.cos(math.radians(v["heading"]))
            delta_lon = dist_deg * math.sin(math.radians(v["heading"]))
            
            current_lat = v["initial_latitude"] + delta_lat
            current_lon = v["initial_longitude"] + delta_lon
            
            # Constrain movement to bounce back if it goes too far to prevent hitting land
            # Max displacement 0.2 degrees (~22km) to stay within safe offshore bounds
            if abs(delta_lat) > 0.2 or abs(delta_lon) > 0.2:
                # Reverse heading
                v["heading"] = (v["heading"] + 180) % 360
                v["initial_latitude"] = current_lat
                v["initial_longitude"] = current_lon
                v["start_time"] = current_time.timestamp()
                dist_deg = 0
                delta_lat = 0
                delta_lon = 0
            
            # Check viewport
            if south <= current_lat <= north and west <= current_lon <= east:
                active_vessels.append({
                    "id": v["id"],
                    "vessel_id": v["id"], # Alias for frontend compatibility
                    "name": v["name"],
                    "mmsi": v["mmsi"],
                    "imo": v["imo"],
                    "vessel_type": v["vessel_type"],
                    "flag": v["flag"],
                    "latitude": current_lat,
                    "longitude": current_lon,
                    "speed": v["speed"],
                    "course": v["heading"], # Frontend uses course
                    "heading": v["heading"],
                    "timestamp": current_time.isoformat(),
                    "source": v["source"],
                    "synthetic": v["synthetic"],
                    "region": v["region"]
                })
                
        return active_vessels

# Global instance
demo_vessel_service = DemoVesselService()
