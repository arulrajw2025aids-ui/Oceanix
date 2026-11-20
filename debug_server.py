import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

response = client.post("/api/auth/register", json={
    "email": "test_debug@test.com",
    "full_name": "Test Debug",
    "password": "password",
    "user_type": "Researcher"
})
print("STATUS CODE:", response.status_code)
print("RESPONSE TEXT:", response.text)
