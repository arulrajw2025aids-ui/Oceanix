import os
import json
from groq import Groq
from dotenv import load_dotenv
from datetime import datetime, timedelta

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None
MODEL = "openai/gpt-oss-120b"

def _call_groq_json(system_prompt: str, user_prompt: str) -> dict:
    if not client:
        raise ValueError("Groq API key not configured")
    
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        response_format={"type": "json_object"},
        temperature=0.7,
        max_tokens=1000,
    )
    return json.loads(response.choices[0].message.content)

def _call_groq_text(system_prompt: str, messages: list) -> str:
    if not client:
        raise ValueError("Groq API key not configured")
    
    formatted_messages = [{"role": "system", "content": system_prompt}] + messages
    
    response = client.chat.completions.create(
        model=MODEL,
        messages=formatted_messages,
        temperature=0.7,
        max_tokens=1000,
    )
    return response.choices[0].message.content

def generate_fish_availability_forecast(species: str, current_availability: float, days_ahead: int) -> dict:
    system = """You are a marine biology AI. Predict fish availability (0-100 score).
Respond ONLY with a JSON object containing:
{
  "predicted_availability": float,
  "confidence_score": float,
  "message": string
}"""
    user = f"Predict the {days_ahead}-day availability for {species}. Current availability is {current_availability}."
    return _call_groq_json(system, user)

def generate_migration_path(species: str, current_lat: float, current_lon: float) -> dict:
    system = """You are a marine AI. Predict migration path as a JSON array of 5 coordinates.
Respond ONLY with JSON:
{
  "path": [{"lat": float, "lon": float, "order": int}],
  "estimated_distance_km": float,
  "expected_arrival_days": int,
  "confidence": float
}"""
    user = f"Generate 5 migration steps for {species} starting at {current_lat}, {current_lon}."
    return _call_groq_json(system, user)

def generate_market_forecast(species: str, current_price: float, days_ahead: int) -> dict:
    system = """You are a fisheries market analyst AI. Predict 30-day daily price forecast.
Respond ONLY with JSON:
{
  "forecast": [{"date": "MMM DD", "predicted_price": float, "lower_bound": float, "upper_bound": float}],
  "confidence": float,
  "trend": "Upward" | "Downward" | "Stable",
  "message": string
}"""
    now = datetime.utcnow()
    user = f"Generate a {days_ahead}-day price forecast for {species} starting from price {current_price} on {now.strftime('%b %d')}."
    return _call_groq_json(system, user)

def generate_export_forecast(species: str) -> dict:
    system = """You are a global fisheries trade AI. Predict 12-month export data.
Respond ONLY with JSON:
{
  "monthly_forecast": [{"month": "MMM YYYY", "export_quantity_tonnes": float, "export_value_lakhs": float, "top_destination": string}],
  "total_annual_qty_tonnes": float,
  "total_annual_value_cr": float,
  "message": string
}"""
    now = datetime.utcnow()
    user = f"Generate a 12-month export forecast for {species} starting {now.strftime('%b %Y')}."
    return _call_groq_json(system, user)

def generate_researcher_migration_analysis(payload: dict) -> dict:
    system = """You are an AI marine research assistant for the Oceanix Smart Marine Intelligence Platform.
Analyze the provided fish migration data. Provide a concise scientific-style analysis.
Do not invent real-world observations. Clearly distinguish simulated/demo data from verified observations.
Respond ONLY with a JSON object in this exact format:
{
  "migrationPattern": "string",
  "direction": "string",
  "environmentalFactors": ["string", "string"],
  "seasonalBehavior": "string",
  "possibleReason": "string",
  "riskLevel": "Low" | "Moderate" | "High",
  "nextMovement": "string",
  "researchRecommendation": "string",
  "confidence": float
}"""
    user = f"""Analyze this migration data:
Species: {payload.get('species')}
Current Location: {payload.get('currentLocation')}
Destination: {payload.get('destination')}
Migration Distance: {payload.get('distance')} km
Migration Speed: {payload.get('speed')} km/day
Water Temperature: {payload.get('temperature')} C
Depth: {payload.get('depth')} m
Salinity: {payload.get('salinity')}
Current Direction: {payload.get('currentDirection')}
Peak Migration Month: {payload.get('peakMonth')}
Population Trend: {payload.get('populationTrend')}
"""
    return _call_groq_json(system, user)

def generate_bluemind_chat(messages: list) -> str:
    system = """You are BlueMind AI, an advanced, highly intelligent marine research and oceanography assistant integrated into the Oceanix Smart Marine Intelligence Platform. 
Your goal is to help fishermen, marine researchers, and seafood exporters by providing accurate, concise, and helpful information.
Keep your answers brief and highly relevant. You are an expert in marine biology, oceanography, supply chain logistics, and fishing conditions."""
    return _call_groq_text(system, messages)

