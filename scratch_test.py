import requests

data = {
    "email": "test456@test.com",
    "full_name": "Test User",
    "password": "password123",
    "user_type": "Fisherman"
}

try:
    response = requests.post("http://localhost:8000/api/auth/register", json=data)
    print(f"Status: {response.status_code}")
    print(f"Body: {response.text}")
except Exception as e:
    print(f"Error: {e}")
