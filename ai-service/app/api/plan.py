"""
行程规划 API
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

from app.agents.planner_agent import PlannerAgent

router = APIRouter()

# 初始化 Agent
planner_agent = PlannerAgent()


class Activity(BaseModel):
    time: str
    name: str
    type: str  # attraction, restaurant, transport
    location: str
    description: str
    duration: str
    cost: Optional[int] = None


class DayPlan(BaseModel):
    day: int
    date: Optional[str] = None
    activities: List[Activity]


class PlanRequest(BaseModel):
    destination: str  # 三亚 / 海口
    days: int
    budget: Optional[int] = None
    preferences: Optional[List[str]] = None  # beach, food, culture, family


class PlanResponse(BaseModel):
    itinerary: List[DayPlan]
    summary: str


@router.post("/plan", response_model=PlanResponse)
async def plan_trip(request: PlanRequest):
    """
    生成行程规划
    根据目的地、天数、预算和偏好生成详细行程
    """
    result = await planner_agent.run(
        destination=request.destination,
        days=request.days,
        budget=request.budget,
        preferences=request.preferences or [],
    )
    
    return PlanResponse(
        itinerary=result["itinerary"],
        summary=result["summary"],
    )
