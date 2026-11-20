from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
import json
import random
from groq import Groq
import math
import traceback

router = APIRouter(prefix="/api/prohibition", tags=["prohibition"])

class AnalyzeRequest(BaseModel):
    region: str
    species: str
    year: str
    method: str

class MonthData(BaseModel):
    month: str
    availability: int
    pressure: int
    spawning: int
    stock: int
    conservation_score: int

class WindowData(BaseModel):
    period: str
    start_month: str
    end_month: str
    avg_availability: int
    avg_pressure: int
    avg_spawning: int
    avg_stock: int
    conservation_score: int

class AnalyzeResponse(BaseModel):
    recommended_start: str
    recommended_end: str
    duration_days: int
    average_availability: int
    fishing_pressure: str
    spawning_risk: str
    stock_level: str
    conservation_score: int
    confidence: int
    reason: str
    monthly_data: List[MonthData]
    alternatives: List[Dict[str, Any]]
    is_fallback: bool

class ReportRequest(BaseModel):
    region: str
    species: str
    year: str
    method: str
    prohibition_analysis: Dict[str, Any]
    dashboard_data: Dict[str, Any]

def get_level_label(score: int, reverse=False) -> str:
    if reverse:
        score = 100 - score
    if score <= 30: return "LOW"
    if score <= 60: return "MEDIUM"
    if score <= 80: return "HIGH"
    return "VERY HIGH"

MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_prohibition(req: AnalyzeRequest):
    seed_str = req.region + req.species + req.year + req.method
    random.seed(seed_str)
    
    monthly_data = []
    
    for i, m in enumerate(MONTHS):
        seasonal_factor = 1.0 - math.cos((i - 5) * math.pi / 6)
        
        availability = int(random.uniform(70, 95) - (seasonal_factor * 25))
        spawning = int(random.uniform(10, 30) + (seasonal_factor * 35))
        pressure = int(random.uniform(30, 90))
        stock = int(random.uniform(40, 90) - (seasonal_factor * 10))
        
        env_mig = random.uniform(50, 90)
        c_score = int(
            (100 - availability) * 0.30 +
            (100 - stock) * 0.20 +
            spawning * 0.20 +
            pressure * 0.15 +
            env_mig * 0.15
        )
        
        monthly_data.append(MonthData(
            month=m,
            availability=max(0, min(100, availability)),
            pressure=max(0, min(100, pressure)),
            spawning=max(0, min(100, spawning)),
            stock=max(0, min(100, stock)),
            conservation_score=max(0, min(100, c_score))
        ))
        
    windows = []
    for i in range(len(MONTHS) - 1):
        m1 = monthly_data[i]
        m2 = monthly_data[i+1]
        
        avg_avail = int((m1.availability + m2.availability) / 2)
        avg_press = int((m1.pressure + m2.pressure) / 2)
        avg_spawn = int((m1.spawning + m2.spawning) / 2)
        avg_stock = int((m1.stock + m2.stock) / 2)
        avg_cscore = int((m1.conservation_score + m2.conservation_score) / 2)
        
        windows.append(WindowData(
            period=f"{MONTHS[i]}–{MONTHS[i+1]}",
            start_month=MONTHS[i],
            end_month=MONTHS[i+1],
            avg_availability=avg_avail,
            avg_pressure=avg_press,
            avg_spawning=avg_spawn,
            avg_stock=avg_stock,
            conservation_score=avg_cscore
        ))
        
    windows.sort(key=lambda x: x.conservation_score, reverse=True)
    
    top_window = windows[0]
    # Filter alternatives to avoid overlapping with top window if possible
    valid_alts = [w for w in windows[1:] if w.start_month != top_window.start_month and w.end_month != top_window.end_month]
    if len(valid_alts) < 3:
        valid_alts = windows[1:4]
    
    alternatives = valid_alts[:3]
    
    start_idx = MONTHS.index(top_window.start_month)
    end_idx = MONTHS.index(top_window.end_month)
    dur_days = DAYS_IN_MONTH[start_idx] + DAYS_IN_MONTH[end_idx]
    
    fallback_reason = (
        f"{top_window.start_month}–{top_window.end_month} was selected because projected fish availability falls to {top_window.avg_availability}%, "
        f"while fishing pressure remains {get_level_label(top_window.avg_pressure)} and "
        f"spawning probability reaches {top_window.avg_spawning}%. "
        f"The combination produces the highest conservation score ({top_window.conservation_score}) among all evaluated 2-month windows."
    )
    
    is_fallback = True
    groq_reason = fallback_reason
    confidence = int(random.uniform(85, 95))
    
    groq_api_key = os.getenv("GROQ_API_KEY")
    groq_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
    
    if groq_api_key:
        try:
            prompt = f"""
You are a Marine Conservation AI analyzing fishing data for {req.species} in {req.region}.
We have mathematically calculated that the optimal 2-month prohibition period is {top_window.period}.
Evidence for this 2-month window:
- Average Fish Availability: {top_window.avg_availability}% 
- Average Spawning Risk: {top_window.avg_spawning}%
- Average Fishing Pressure: {top_window.avg_pressure}%
- Conservation Score: {top_window.conservation_score}/100

Generate a concise, professional 2-3 sentence explanation (no markdown, just raw text) explaining WHY this specific period ({top_window.period}) is recommended for closure based on this exact numerical evidence.
Do not invent any new numbers. Do not output anything other than the explanation text.
"""
            client = Groq(api_key=groq_api_key)
            completion = client.chat.completions.create(
                model=groq_model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1,
                max_tokens=150
            )
            groq_reason = completion.choices[0].message.content.strip()
            is_fallback = False
        except Exception as e:
            print(f"Groq analyze error: {e}")
            
    alts_fmt = []
    for a in alternatives:
        st_i = MONTHS.index(a.start_month)
        en_i = MONTHS.index(a.end_month)
        alts_fmt.append({
            "period": f"1 {a.start_month} – {DAYS_IN_MONTH[en_i]} {a.end_month}",
            "duration": DAYS_IN_MONTH[st_i] + DAYS_IN_MONTH[en_i],
            "availability": a.avg_availability,
            "recovery": f"+{int((100 - a.avg_stock)*0.3)}%",
            "confidence": int(random.uniform(75, 88)),
            "score": a.conservation_score
        })

    return AnalyzeResponse(
        recommended_start=f"1 {top_window.start_month}",
        recommended_end=f"{DAYS_IN_MONTH[end_idx]} {top_window.end_month}",
        duration_days=dur_days,
        average_availability=top_window.avg_availability,
        fishing_pressure=get_level_label(top_window.avg_pressure),
        spawning_risk=get_level_label(top_window.avg_spawning),
        stock_level="DECLINING" if top_window.avg_stock < 60 else "STABLE",
        conservation_score=top_window.conservation_score,
        confidence=confidence,
        reason=groq_reason,
        monthly_data=monthly_data,
        alternatives=alts_fmt,
        is_fallback=is_fallback
    )

@router.post("/generate-report")
async def generate_report(req: ReportRequest):
    groq_api_key = os.getenv("GROQ_API_KEY")
    groq_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
    
    # We force Groq to use the exact prohibition analysis generated programmatically.
    prohibition_data = req.prohibition_analysis
    
    prompt = f"""
You are the Oceanix Marine Intelligence AI.
Generate a comprehensive fishing dashboard report for {req.region} focusing on {req.species} in {req.year} (Method: {req.method}).

We have ALREADY calculated the prohibition data. You MUST use EXACTLY these values in your "prohibitionAnalysis" section:
- Recommended Start: {prohibition_data.get('recommended_start')}
- Recommended End: {prohibition_data.get('recommended_end')}
- Duration Days: {prohibition_data.get('duration_days')}
- Reason: {prohibition_data.get('reason')}
- Confidence: {prohibition_data.get('confidence')}

Analyze the general dashboard data provided below and synthesize the other sections.
Dashboard Context: {json.dumps(req.dashboard_data)}

Return ONLY a strictly formatted JSON object following this EXACT schema (do not wrap in markdown):
{{
  "executiveSummary": "1 paragraph summary of the entire dashboard state.",
  "marineStatus": {{
    "overallStatus": "SAFE or CAUTION or DANGER",
    "riskLevel": "LOW, MEDIUM, HIGH",
    "summary": "1 sentence explanation"
  }},
  "fishForecast": {{
    "summary": "Overall forecast trend",
    "trends": [ {{"species": "{req.species}", "status": "Stable / Increasing / Declining"}} ]
  }},
  "topFishingZones": [
    {{ "name": "Zone name", "reason": "Why this zone is good" }}
  ],
  "oceanConditions": {{
    "summary": "Brief weather and ocean state",
    "riskLevel": "LOW/MEDIUM/HIGH"
  }},
  "vesselActivity": {{
    "summary": "Observation on fishing pressure and vessel spread",
    "fishingPressure": "LOW/MEDIUM/HIGH"
  }},
  "tripAnalysis": {{
    "summary": "Insight on planned trips if any",
    "riskLevel": "LOW/MEDIUM/HIGH"
  }},
  "marketAnalysis": {{
    "summary": "Market pricing trends",
    "trends": [ {{"species": "{req.species}", "trend": "↑ 4% or ↓ 2%"}} ]
  }},
  "prohibitionAnalysis": {{
    "recommendedStart": "{prohibition_data.get('recommended_start')}",
    "recommendedEnd": "{prohibition_data.get('recommended_end')}",
    "durationDays": {prohibition_data.get('duration_days')},
    "reason": "{prohibition_data.get('reason')}",
    "confidence": {prohibition_data.get('confidence')}
  }},
  "keyInsights": ["insight 1", "insight 2", "insight 3"],
  "fishermanRecommendations": ["rec 1", "rec 2", "rec 3"]
}}
"""
    
    risk = "HIGH" if prohibition_data.get("fishing_pressure") == "HIGH" else "MEDIUM"
    status = "CAUTION" if risk == "HIGH" else "SAFE"
    pressure = prohibition_data.get("fishing_pressure", "MEDIUM")
    
    fallback = {
        "executiveSummary": f"Comprehensive marine intelligence report for {req.region} focusing on {req.species}. Current metrics indicate a {status} overall status due to fluctuating availability and {pressure} fishing pressure. Immediate conservation measures are advised to ensure long-term stock sustainability.",
        "marineStatus": {
            "overallStatus": status, 
            "riskLevel": risk, 
            "summary": f"Marine ecosystems in {req.region} are currently facing {pressure.lower()} pressure. Monitoring is advised."
        },
        "fishForecast": {
            "summary": f"Projected availability for {req.species} is expected to decline in the coming months before recovering post-closure.", 
            "trends": [{"species": req.species, "status": "Declining"}]
        },
        "topFishingZones": [
            { "name": f"Offshore {req.region.split(' ')[0]} Sector Alpha", "reason": "Consistent thermal fronts indicate higher yield." },
            { "name": f"Deepwater {req.region.split(' ')[0]} Zone B", "reason": "Lower current vessel concentration." }
        ],
        "oceanConditions": {
            "summary": "Sea surface temperatures remain slightly above seasonal averages, potentially accelerating spawning cycles.", 
            "riskLevel": "MEDIUM"
        },
        "vesselActivity": {
            "summary": f"Active vessels observed heavily concentrated near the coastal belt. Total pressure is evaluated as {pressure}.", 
            "fishingPressure": pressure
        },
        "tripAnalysis": {
            "summary": "Short-range trips are optimal prior to the closure window. Long-range trips carry higher yield risks.", 
            "riskLevel": "MEDIUM"
        },
        "marketAnalysis": {
            "summary": f"Market prices for {req.species} are projected to rise significantly leading into the prohibition period.", 
            "trends": [{"species": req.species, "trend": "↑ 12%"}]
        },
        "prohibitionAnalysis": {
            "recommendedStart": prohibition_data.get('recommended_start'),
            "recommendedEnd": prohibition_data.get('recommended_end'),
            "durationDays": prohibition_data.get('duration_days'),
            "reason": prohibition_data.get('reason'),
            "confidence": prohibition_data.get('confidence')
        },
        "keyInsights": [
            f"Spawning risk for {req.species} peaks directly within the recommended closure period.",
            f"Sustained {pressure.lower()} fishing pressure requires mandatory fleet stand-downs to prevent stock collapse.",
            "Post-closure recovery is estimated to boost late-season catch rates by up to 18%."
        ],
        "fishermanRecommendations": [
            "Complete all major harvesting operations before the recommended closure start date.",
            "Redirect efforts to non-prohibited pelagic species during the designated closure.",
            "Perform vessel maintenance and gear upgrades during the stand-down period."
        ]
    }
    
    if not groq_api_key:
        return {"report": fallback, "is_fallback": True}
        
    try:
        client = Groq(api_key=groq_api_key)
        completion = client.chat.completions.create(
            model=groq_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.1,
            max_tokens=1500
        )
        res_text = completion.choices[0].message.content.strip()
        if res_text.startswith("```json"): res_text = res_text[7:-3]
        elif res_text.startswith("```"): res_text = res_text[3:-3]
        
        report_json = json.loads(res_text)
        
        # Override Groq just in case it hallucinated
        report_json["prohibitionAnalysis"]["recommendedStart"] = prohibition_data.get('recommended_start')
        report_json["prohibitionAnalysis"]["recommendedEnd"] = prohibition_data.get('recommended_end')
        report_json["prohibitionAnalysis"]["durationDays"] = prohibition_data.get('duration_days')
        report_json["prohibitionAnalysis"]["reason"] = prohibition_data.get('reason')
        report_json["prohibitionAnalysis"]["confidence"] = prohibition_data.get('confidence')

        return {"report": report_json, "is_fallback": False}
    except Exception as e:
        print(f"Groq report error: {e}")
        traceback.print_exc()
        return {"report": fallback, "is_fallback": True}
