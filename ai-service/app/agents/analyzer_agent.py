"""
景点分析 Agent - 分析景点评价，提供避坑建议
"""

import json
from typing import Dict, List, TypedDict
from langgraph.graph import StateGraph, END
from langchain_core.messages import HumanMessage, SystemMessage

from app.agents.base import get_llm


ANALYZER_SYSTEM_PROMPT = """你是海南旅游避坑专家，专门帮助游客分析景点的真实情况，避免踩坑。

你的分析维度：
1. 综合评分（1-5分）
2. 性价比评分（1-5分）
3. 亮点（值得去的理由）
4. 坑点（需要注意的问题）
5. 最佳游玩时间
6. 实用小贴士

常见的坑点包括：
- 景区内物价过高
- 购物陷阱
- 拉客宰客
- 假冒伪劣
- 强制消费
- 排队时间过长
- 与宣传不符

请输出 JSON 格式：
{
    "rating": 4.5,
    "price_rating": 3.5,
    "highlights": ["亮点1", "亮点2"],
    "pitfalls": ["坑点1", "坑点2"],
    "best_time": "最佳游玩时间建议",
    "tips": ["小贴士1", "小贴士2"]
}
"""


class AnalyzerState(TypedDict):
    """分析状态"""
    spot_id: str
    name: str
    rating: float
    price_rating: float
    highlights: List[str]
    pitfalls: List[str]
    best_time: str
    tips: List[str]


class AnalyzerAgent:
    """景点分析 Agent"""
    
    def __init__(self):
        self.llm = get_llm()
        self.graph = self._build_graph()
    
    def _build_graph(self) -> StateGraph:
        """构建 LangGraph 图"""
        
        def analyze_node(state: AnalyzerState) -> AnalyzerState:
            """分析节点"""
            
            messages = [
                SystemMessage(content=ANALYZER_SYSTEM_PROMPT),
                HumanMessage(content=f"请分析海南景点「{state['name']}」，给出避坑建议。"),
            ]
            
            response = self.llm.invoke(messages)
            
            # 解析 JSON 响应
            try:
                content = response.content
                if "```json" in content:
                    content = content.split("```json")[1].split("```")[0]
                elif "```" in content:
                    content = content.split("```")[1].split("```")[0]
                
                result = json.loads(content.strip())
                return {
                    **state,
                    "rating": result.get("rating", 4.0),
                    "price_rating": result.get("price_rating", 3.5),
                    "highlights": result.get("highlights", []),
                    "pitfalls": result.get("pitfalls", []),
                    "best_time": result.get("best_time", "建议早上前往"),
                    "tips": result.get("tips", []),
                }
            except json.JSONDecodeError:
                # 如果解析失败，返回默认结构
                return {
                    **state,
                    "rating": 4.0,
                    "price_rating": 3.5,
                    "highlights": ["风景优美", "值得一去"],
                    "pitfalls": ["节假日人多", "注意防晒"],
                    "best_time": "建议早上或傍晚前往",
                    "tips": ["提前预约", "自备饮用水"],
                }
        
        # 构建图
        workflow = StateGraph(AnalyzerState)
        workflow.add_node("analyze", analyze_node)
        workflow.set_entry_point("analyze")
        workflow.add_edge("analyze", END)
        
        return workflow.compile()
    
    async def run(
        self,
        spot_id: str,
        name: str,
    ) -> Dict:
        """运行分析"""
        
        result = self.graph.invoke({
            "spot_id": spot_id,
            "name": name,
            "rating": 0,
            "price_rating": 0,
            "highlights": [],
            "pitfalls": [],
            "best_time": "",
            "tips": [],
        })
        
        return {
            "spot_id": result["spot_id"],
            "name": result["name"],
            "rating": result["rating"],
            "price_rating": result["price_rating"],
            "highlights": result["highlights"],
            "pitfalls": result["pitfalls"],
            "best_time": result["best_time"],
            "tips": result["tips"],
        }
