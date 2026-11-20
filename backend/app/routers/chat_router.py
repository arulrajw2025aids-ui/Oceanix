from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from typing import List, Dict
from app.llm_service import generate_bluemind_chat

router = APIRouter(prefix="/api/v1/chat", tags=["Chat"])

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]

@router.post("")
async def chat_with_bluemind(request: ChatRequest):
    try:
        # Format messages for groq
        messages = [{"role": msg.role, "content": msg.content} for msg in request.messages]
        response_text = generate_bluemind_chat(messages)
        return {"response": response_text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
