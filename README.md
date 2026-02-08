# QiongTrip - 海南智能旅游AI助手

基于 AI 的海南旅游服务平台，为三亚/海口游客提供智能行程规划、政策查询、实时咨询和网红地点避坑分析。

## 技术架构

- **前端**: React + TailwindCSS + Vite
- **API网关**: Go + Gin
- **AI服务**: Python + FastAPI + LangGraph
- **数据库**: PostgreSQL + Redis + Chroma(向量库)
- **AI模型**: OpenAI GPT-4

## 项目结构

```
QiongTrip/
├── frontend/          # React 前端
├── api-gateway/       # Go API 服务
├── ai-service/        # Python AI 服务
├── data/              # 知识库数据
├── ctl.sh             # 服务管理脚本
└── .env               # 环境变量
```

## 快速开始

### 1. 环境准备

```bash
# 复制环境变量
cp .env.example .env

# 编辑 .env 填入你的 API Key
vim .env
```

### 2. 安装依赖

```bash
# Go 依赖
cd api-gateway && go mod download

# Python 依赖
cd ai-service && pip install -r requirements.txt

# 前端依赖
cd frontend && npm install
```

### 3. 启动服务

```bash
# 启动所有服务
./ctl.sh start

# 查看状态
./ctl.sh status

# 停止服务
./ctl.sh stop
```

### 4. 访问应用

打开浏览器访问: http://localhost:3000

## 核心功能

### 🗓️ 智能行程规划
输入目的地、天数、预算和偏好，AI 自动生成详细行程。

### 📋 合规查询
查询免税购物规则、景点预约政策、租车要求等。

### 💬 实时对话
海南旅游相关问题实时问答，支持多轮对话。

### ⚠️ 网红避坑分析
分析热门景点真实评价，提供性价比评分和避坑建议。

## API 文档

### 对外接口 (Go API :8080)

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/v1/chat | 对话 |
| POST | /api/v1/trip/plan | 生成行程 |
| GET | /api/v1/trip/:id | 获取行程 |
| POST | /api/v1/policy/query | 政策查询 |
| GET | /api/v1/spot/:id/analysis | 景点分析 |
| GET | /api/v1/spots | 景点列表 |

## License

MIT
