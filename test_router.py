import asyncio
from backend.app.routers.environment_router import get_weather_forecast

async def test_router():
    res = await get_weather_forecast(lat=13.0, lon=80.0, locationName="Test")
    print(res["ai_safety"])

asyncio.run(test_router())
