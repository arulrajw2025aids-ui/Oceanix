import asyncio
import httpx

async def test_weather():
    url = "http://localhost:8000/api/environment/weather-forecast"
    # Test a port in Chennai
    res = await httpx.AsyncClient().get(f"{url}?lat=13.0827&lon=80.2707&locationName=Chennai")
    print("Chennai:", res.json()["ai_safety"])
    
    # Test a port in Antarctica or somewhere with extreme weather
    res2 = await httpx.AsyncClient().get(f"{url}?lat=-60.0&lon=80.0&locationName=Extreme")
    print("Extreme:", res2.json()["ai_safety"])

asyncio.run(test_weather())
