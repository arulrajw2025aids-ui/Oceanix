from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sklearn.tree import DecisionTreeClassifier
from .database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    user_type = Column(String) # Fisherman, Fisheries Officer, Exporter, Researcher, Administrator
    created_at = Column(DateTime, default=datetime.utcnow)

class Vessel(Base):
    __tablename__ = "vessels"
    id = Column(Integer, primary_key=True, index=True)
    mmsi = Column(String, unique=True, index=True)
    imo = Column(String, nullable=True)
    name = Column(String, index=True)
    vessel_type = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    speed = Column(Float)
    heading = Column(Float)
    course = Column(Float)
    status = Column(String) # UNDERWAY, FISHING, ANCHORED, MOORED, UNKNOWN
    destination = Column(String, nullable=True)
    last_update = Column(DateTime, default=datetime.utcnow)
    is_simulated = Column(Boolean, default=True)

class FishObservation(Base):
    __tablename__ = "fish_observations"
    id = Column(Integer, primary_key=True, index=True)
    species = Column(String, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    availability = Column(Float) # 0-100
    biomass = Column(Float) # estimated biomass in kg
    timestamp = Column(DateTime, default=datetime.utcnow)

class FishingActivity(Base):
    __tablename__ = "fishing_activity"
    id = Column(Integer, primary_key=True, index=True)
    vessel_id = Column(Integer, ForeignKey("vessels.id"))
    latitude = Column(Float)
    longitude = Column(Float)
    hours = Column(Float)
    catch_kg = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow)

    vessel = relationship("Vessel")

class MarineGrid(Base):
    __tablename__ = "marine_grid"
    id = Column(Integer, primary_key=True, index=True)
    cell_id = Column(String, unique=True, index=True)
    latitude = Column(Float) # centroid
    longitude = Column(Float) # centroid
    species = Column(String)
    availability_index = Column(Float)
    fishing_pressure = Column(Float)
    sea_temperature = Column(Float)
    chlorophyll = Column(Float)
    depth = Column(Float)
    date = Column(DateTime, default=datetime.utcnow)

class MigrationPrediction(Base):
    __tablename__ = "migration_predictions"
    id = Column(Integer, primary_key=True, index=True)
    species = Column(String, index=True)
    source_lat = Column(Float)
    source_lon = Column(Float)
    dest_lat = Column(Float)
    dest_lon = Column(Float)
    prediction_date = Column(DateTime)
    confidence = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)

class MarketRate(Base):
    __tablename__ = "market_rates"
    id = Column(Integer, primary_key=True, index=True)
    species = Column(String, index=True)
    date = Column(DateTime)
    price_per_kg = Column(Float)
    market = Column(String)
    demand = Column(Float) # 0-100
    supply = Column(Float) # 0-100
    is_prediction = Column(Boolean, default=False)

class ExportForecast(Base):
    __tablename__ = "export_forecasts"
    id = Column(Integer, primary_key=True, index=True)
    species = Column(String, index=True)
    month = Column(DateTime)
    export_quantity = Column(Float)
    export_price = Column(Float)
    destination = Column(String)
    is_prediction = Column(Boolean, default=False)

class PollutionData(Base):
    __tablename__ = "pollution_data"
    id = Column(Integer, primary_key=True, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    pollution_risk = Column(Float) # 0-100
    affected_area_sqkm = Column(Float)
    pollution_type = Column(String) # Plastic Pollution, Oil Pollution, Chemical Pollution
    date = Column(DateTime, default=datetime.utcnow)

class EnvironmentalData(Base):
    __tablename__ = "environmental_data"
    id = Column(Integer, primary_key=True, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    sea_surface_temp = Column(Float)
    salinity = Column(Float)
    ph = Column(Float)
    dissolved_oxygen = Column(Float)
    chlorophyll = Column(Float)
    turbidity = Column(Float)
    date = Column(DateTime, default=datetime.utcnow)
