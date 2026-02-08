"""
QiongTrip AI Service - FastAPI + LangGraph
海南智能旅游 AI 服务
"""

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.api import chat, plan, policy, analyze

# 加载环境变量
load_dotenv()

# 创建 FastAPI 应用
app = FastAPI(
    title="QiongTrip AI Service",
    description="海南智能旅游 AI 服务 - 提供对话、行程规划、政策查询、避坑分析",
    version="1.0.0",
)

# CORS 中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(chat.router, prefix="/ai", tags=["Chat"])
app.include_router(plan.router, prefix="/ai", tags=["Plan"])
app.include_router(policy.router, prefix="/ai", tags=["Policy"])
app.include_router(analyze.router, prefix="/ai", tags=["Analyze"])


@app.get("/health")
async def health_check():
    """健康检查"""
    return {"status": "ok", "service": "ai-service"}


@app.get("/")
async def root():
    """根路径"""
    return {
        "service": "QiongTrip AI Service",
        "version": "1.0.0",
        "endpoints": [
            "/ai/chat",
            "/ai/plan", 
            "/ai/policy",
            "/ai/analyze",
        ],
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PYTHON_AI_PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
