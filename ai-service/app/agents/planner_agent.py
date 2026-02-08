"""
行程规划 Agent - 生成个性化旅游行程
"""

import json
from typing import Dict, List, Optional, TypedDict
from langgraph.graph import StateGraph, END
from langchain_core.messages import HumanMessage, SystemMessage

from app.agents.base import get_llm


PLANNER_SYSTEM_PROMPT = """你是一个专业的海南旅游行程规划师。
根据用户的需求（目的地、天数、预算、偏好），生成详细的旅游行程。

输出格式要求（JSON）：
{
    "itinerary": [
        {
            "day": 1,
            "activities": [
                {
                    "time": "09:00",
                    "name": "景点名称",
                    "type": "attraction/restaurant/transport",
                    "location": "具体位置",
                    "description": "简短描述",
                    "duration": "2小时",
                    "cost": 100
                }
            ]
        }
    ],
    "summary": "行程总结，包含预估总花费"
}

规划原则：
1. 行程安排要合理，考虑景点之间的距离
2. 每天不要安排太多景点，留有休息时间
3. 考虑景点开放时间
4. 根据预算合理安排消费
5. 包含用餐建议
6. 三亚热门景点：蜈支洲岛、亚龙湾、南山寺、天涯海角、大小洞天
7. 海口热门景点：骑楼老街、假日海滩、火山口公园、海南省博物馆
"""


class PlannerState(TypedDict):
    """规划状态"""
    destination: str
    days: int
    budget: Optional[int]
    preferences: List[str]
    itinerary: List[dict]
    summary: str


class PlannerAgent:
    """行程规划 Agent"""
    
    def __init__(self):
        self.llm = get_llm()
        self.graph = self._build_graph()
    
    def _build_graph(self) -> StateGraph:
        """构建 LangGraph 图"""
        
        def plan_node(state: PlannerState) -> PlannerState:
            """规划节点"""
            
            # 构建用户需求描述
            preferences_str = "、".join(state["preferences"]) if state["preferences"] else "综合体验"
            budget_str = f"预算约 {state['budget']} 元" if state["budget"] else "预算不限"
            
            user_request = f"""请为我规划一个海南{state['destination']}的旅游行程：
- 天数：{state['days']}天
- {budget_str}
- 偏好：{preferences_str}

请生成详细的每日行程安排，以 JSON 格式输出。"""
            
            messages = [
                SystemMessage(content=PLANNER_SYSTEM_PROMPT),
                HumanMessage(content=user_request),
            ]
            
            response = self.llm.invoke(messages)
            
            # 解析 JSON 响应
            try:
                # 提取 JSON 部分
                content = response.content
                if "```json" in content:
                    content = content.split("```json")[1].split("```")[0]
                elif "```" in content:
                    content = content.split("```")[1].split("```")[0]
                
                result = json.loads(content.strip())
                return {
                    **state,
                    "itinerary": result.get("itinerary", []),
                    "summary": result.get("summary", ""),
                }
            except json.JSONDecodeError:
                # 如果解析失败，返回简单结构
                return {
                    **state,
                    "itinerary": [{
                        "day": 1,
                        "activities": [{
                            "time": "09:00",
                            "name": "自由安排",
                            "type": "attraction",
                            "location": state["destination"],
                            "description": response.content[:200],
                            "duration": "全天",
                            "cost": 0,
                        }]
                    }],
                    "summary": response.content[:500],
                }
        
        # 构建图
        workflow = StateGraph(PlannerState)
        workflow.add_node("plan", plan_node)
        workflow.set_entry_point("plan")
        workflow.add_edge("plan", END)
        
        return workflow.compile()
    
    async def run(
        self,
        destination: str,
        days: int,
        budget: Optional[int] = None,
        preferences: Optional[List[str]] = None,
    ) -> Dict:
        """运行规划"""
        
        result = self.graph.invoke({
            "destination": destination,
            "days": days,
            "budget": budget,
            "preferences": preferences or [],
            "itinerary": [],
            "summary": "",
        })
        
        return {
            "itinerary": result["itinerary"],
            "summary": result["summary"],
        }
