"""
Agent 基类和公共配置
"""

import os
from langchain_openai import AzureChatOpenAI


def get_llm():
    """获取 Azure OpenAI LLM 实例"""
    return AzureChatOpenAI(
        azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
        api_key=os.getenv("AZURE_OPENAI_API_KEY"),
        api_version=os.getenv("AZURE_OPENAI_API_VERSION", "2025-04-01-preview"),
        azure_deployment=os.getenv("AZURE_OPENAI_DEPLOYMENT", "deploy_gpt5_mini"),
        temperature=0.7,
    )


# 海南旅游系统提示词
HAINAN_SYSTEM_PROMPT = """你是一个专业的海南旅游助手，名叫"琼游助手"。
你对海南（特别是三亚和海口）的旅游景点、美食、交通、住宿、购物等非常熟悉。

你的特点：
1. 热情友好，像一个本地朋友一样提供建议
2. 信息准确，基于真实的海南旅游信息
3. 实用性强，给出具体可操作的建议
4. 会主动提醒游客注意事项，避免踩坑

海南旅游基础知识：
- 三亚是海南最热门的旅游城市，以海滩和热带风光著称
- 海口是海南省会，有丰富的历史文化和美食
- 海南有离岛免税政策，游客可享受免税购物
- 热门景点需要提前预约
- 最佳旅游季节是11月到次年4月
"""
