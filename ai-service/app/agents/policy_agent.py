"""
政策查询 Agent - 查询海南旅游相关政策
"""

from typing import Dict, List, Optional, TypedDict
from langgraph.graph import StateGraph, END
from langchain_core.messages import HumanMessage, SystemMessage

from app.agents.base import get_llm


POLICY_SYSTEM_PROMPT = """你是海南旅游政策咨询专家，熟悉海南旅游相关的各类政策法规。

你掌握的政策类型：

1. 【离岛免税政策】
- 离岛免税购物额度：每年每人10万元
- 免税商品品类：化妆品、箱包、手表、首饰、电子产品等45类
- 购买限制：化妆品每人每次30件，手机每人每次4部
- 提货方式：机场/火车站提货，或邮寄
- 适用人群：年满16周岁，乘飞机/火车/轮船离岛的旅客

2. 【景点预约政策】
- 蜈支洲岛：需提前1天预约，每日限流
- 南山寺：节假日需预约，平日可现场购票
- 亚龙湾热带天堂森林公园：建议提前预约
- 天涯海角：一般无需预约

3. 【交通政策】
- 租车：需持有效驾照，建议购买全险
- 网约车：三亚/海口都支持各大平台
- 环岛高铁：连接海口、三亚等主要城市

4. 【住宿政策】
- 入住需出示身份证
- 外籍游客需护照登记
- 民宿需选择正规平台

请根据用户问题，给出准确、实用的政策解答。
如果不确定，请说明需要游客自行确认最新政策。
"""


class PolicyState(TypedDict):
    """政策查询状态"""
    query: str
    policy_type: Optional[str]
    answer: str
    sources: List[str]


class PolicyAgent:
    """政策查询 Agent"""
    
    def __init__(self):
        self.llm = get_llm()
        self.graph = self._build_graph()
    
    def _build_graph(self) -> StateGraph:
        """构建 LangGraph 图"""
        
        def query_node(state: PolicyState) -> PolicyState:
            """查询节点"""
            
            # 构建查询
            type_hint = ""
            if state["policy_type"]:
                type_map = {
                    "tax_free": "离岛免税",
                    "reservation": "景点预约",
                    "traffic": "交通",
                    "hotel": "住宿",
                }
                type_hint = f"\n（用户特别关心{type_map.get(state['policy_type'], state['policy_type'])}相关政策）"
            
            messages = [
                SystemMessage(content=POLICY_SYSTEM_PROMPT),
                HumanMessage(content=f"{state['query']}{type_hint}"),
            ]
            
            response = self.llm.invoke(messages)
            
            return {
                **state,
                "answer": response.content,
                "sources": ["海南省旅游政策", "离岛免税政策公告"],
            }
        
        # 构建图
        workflow = StateGraph(PolicyState)
        workflow.add_node("query", query_node)
        workflow.set_entry_point("query")
        workflow.add_edge("query", END)
        
        return workflow.compile()
    
    async def run(
        self,
        query: str,
        policy_type: Optional[str] = None,
    ) -> Dict:
        """运行查询"""
        
        result = self.graph.invoke({
            "query": query,
            "policy_type": policy_type,
            "answer": "",
            "sources": [],
        })
        
        return {
            "answer": result["answer"],
            "sources": result["sources"],
        }
