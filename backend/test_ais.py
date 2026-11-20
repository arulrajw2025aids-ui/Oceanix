import asyncio
import websockets
import json
import os

async def test_ais():
    api_key = "10b5d44f906d5807f168e1d7412d5db416906b26"
    url = "wss://stream.aisstream.io/v0/stream"
    
    subscribe_message = {
        "APIKey": api_key,
        "BoundingBoxes": [[[-10, 60], [25, 100]]],
        "FilterMessageTypes": ["PositionReport"]
    }
    
    try:
        async with websockets.connect(url) as websocket:
            await websocket.send(json.dumps(subscribe_message))
            print("Connected to AISStream")
            
            async for message_json in websocket:
                message = json.loads(message_json)
                msg_type = message.get("MessageType")
                if msg_type == "PositionReport":
                    print("Received PositionReport:", message)
                    break
    except Exception as e:
        print("Error:", e)

asyncio.run(test_ais())
