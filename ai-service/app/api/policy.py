"""
政策查询 API
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

from app.agents.policy_agent import PolicyAgent

router = APIRouter()

# 初始化 Agent
policy_agent = PolicyAgent()


class PolicyRequest(BaseModel):
    query: str
    type: Optional[str] = None  # tax_free, reservation, traffic, hotel


class PolicyResponse(BaseModel):
    answer: str
    sources: Optional[List[str]] = None


@router.post("/policy", response_model=PolicyResponse)
async def query_policy(request: PolicyRequest):
    """
    政策查询
    查询免税购物、景点预约、交通、住宿等政策
    """
    result = await policy_agent.run(
        query=request.query,
        policy_type=request.type,
    )
    
    return PolicyResponse(
        answer=result["answer"],
        sources=result.get("sources"),
    )
