import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv("backend/.env")

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
try:
    res = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[{"role": "user", "content": "hi"}],
        max_tokens=10
    )
    print("Success with openai/gpt-oss-120b:", res.choices[0].message.content)
except Exception as e:
    print("Error with openai/gpt-oss-120b:", str(e))
    
try:
    res2 = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": "hi"}],
        max_tokens=10
    )
    print("Success with llama-3.1-8b-instant:", res2.choices[0].message.content)
except Exception as e:
    print("Error with llama:", str(e))
