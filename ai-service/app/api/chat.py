"""
对话 API
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

from app.agents.chat_agent import ChatAgent

router = APIRouter()

# 初始化 Agent
chat_agent = ChatAgent()


class Message(BaseModel):
    role: str  # user / assistant
    content: str


class ChatRequest(BaseModel):
    session_id: Optional[str] = None
    message: str
    history: Optional[List[Message]] = None


class ChatResponse(BaseModel):
    reply: str
    session_id: str


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    对话接口
    支持多轮对话，可传入历史消息
    """
    # 转换历史消息格式
    history = []
    if request.history:
        history = [{"role": m.role, "content": m.content} for m in request.history]
    
    # 调用 Agent
    result = await chat_agent.run(
        message=request.message,
        session_id=request.session_id,
        history=history,
    )
    
    return ChatResponse(
        reply=result["reply"],
        session_id=result["session_id"],
    )
