"""
对话 Agent - 处理用户的一般性旅游咨询
"""

import uuid
from typing import Dict, List, Optional, TypedDict, Annotated
from langgraph.graph import StateGraph, END
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage

from app.agents.base import get_llm, HAINAN_SYSTEM_PROMPT


class ChatState(TypedDict):
    """对话状态"""
    messages: List[dict]
    session_id: str
    reply: str


class ChatAgent:
    """对话 Agent"""
    
    def __init__(self):
        self.llm = get_llm()
        self.graph = self._build_graph()
    
    def _build_graph(self) -> StateGraph:
        """构建 LangGraph 图"""
        
        # 定义节点
        def chat_node(state: ChatState) -> ChatState:
            """对话节点"""
            messages = [SystemMessage(content=HAINAN_SYSTEM_PROMPT)]
            
            # 添加历史消息
            for msg in state["messages"]:
                if msg["role"] == "user":
                    messages.append(HumanMessage(content=msg["content"]))
                else:
                    messages.append(AIMessage(content=msg["content"]))
            
            # 调用 LLM
            response = self.llm.invoke(messages)
            
            return {
                **state,
                "reply": response.content,
            }
        
        # 构建图
        workflow = StateGraph(ChatState)
        workflow.add_node("chat", chat_node)
        workflow.set_entry_point("chat")
        workflow.add_edge("chat", END)
        
        return workflow.compile()
    
    async def run(
        self,
        message: str,
        session_id: Optional[str] = None,
        history: Optional[List[dict]] = None,
    ) -> Dict:
        """运行对话"""
        
        # 生成会话 ID
        if not session_id:
            session_id = str(uuid.uuid4())
        
        # 构建消息列表
        messages = history or []
        messages.append({"role": "user", "content": message})
        
        # 运行图
        result = self.graph.invoke({
            "messages": messages,
            "session_id": session_id,
            "reply": "",
        })
        
        return {
            "reply": result["reply"],
            "session_id": session_id,
        }
