"""
景点分析 API
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

from app.agents.analyzer_agent import AnalyzerAgent

router = APIRouter()

# 初始化 Agent
analyzer_agent = AnalyzerAgent()


class AnalyzeRequest(BaseModel):
    spot_id: str
    name: str


class SpotAnalysis(BaseModel):
    spot_id: str
    name: str
    rating: float
    price_rating: float  # 性价比评分
    highlights: List[str]  # 亮点
    pitfalls: List[str]  # 坑点
    best_time: str  # 最佳游玩时间
    tips: List[str]  # 小贴士


@router.post("/analyze", response_model=SpotAnalysis)
async def analyze_spot(request: AnalyzeRequest):
    """
    景点避坑分析
    分析热门景点的真实评价，提供避坑建议
    """
    result = await analyzer_agent.run(
        spot_id=request.spot_id,
        name=request.name,
    )
    
    return SpotAnalysis(
        spot_id=result["spot_id"],
        name=result["name"],
        rating=result["rating"],
        price_rating=result["price_rating"],
        highlights=result["highlights"],
        pitfalls=result["pitfalls"],
        best_time=result["best_time"],
        tips=result["tips"],
    )
