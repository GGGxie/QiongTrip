#!/bin/bash

# QiongTrip 服务管理脚本
# 用法: ./ctl.sh [start|stop|restart|status|logs]

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 项目根目录
PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"
PID_DIR="$PROJECT_ROOT/.pids"
LOG_DIR="$PROJECT_ROOT/.logs"

# 服务配置
GO_API_DIR="$PROJECT_ROOT/api-gateway"
PYTHON_AI_DIR="$PROJECT_ROOT/ai-service"
FRONTEND_DIR="$PROJECT_ROOT/frontend"

# 加载环境变量
if [ -f "$PROJECT_ROOT/.env" ]; then
    export $(grep -v '^#' "$PROJECT_ROOT/.env" | xargs)
fi

# 端口默认值
GO_API_PORT=${GO_API_PORT:-8080}
PYTHON_AI_PORT=${PYTHON_AI_PORT:-8000}
FRONTEND_PORT=${FRONTEND_PORT:-3000}

# 初始化目录
init_dirs() {
    mkdir -p "$PID_DIR" "$LOG_DIR"
}

# 打印带颜色的消息
print_msg() {
    local color=$1
    local msg=$2
    echo -e "${color}${msg}${NC}"
}

# 检查端口是否被占用
check_port() {
    local port=$1
    if lsof -i:$port >/dev/null 2>&1; then
        return 0  # 端口被占用
    else
        return 1  # 端口空闲
    fi
}

# 启动 Go API 服务
start_go_api() {
    print_msg "$BLUE" "Starting Go API service..."
    
    if [ -f "$PID_DIR/go-api.pid" ] && kill -0 $(cat "$PID_DIR/go-api.pid") 2>/dev/null; then
        print_msg "$YELLOW" "Go API is already running"
        return
    fi
    
    cd "$GO_API_DIR"
    
    # 检查是否需要构建
    if [ ! -f "bin/api-gateway" ] || [ "cmd/server/main.go" -nt "bin/api-gateway" ]; then
        print_msg "$BLUE" "Building Go API..."
        go build -o bin/api-gateway cmd/server/main.go
    fi
    
    nohup ./bin/api-gateway > "$LOG_DIR/go-api.log" 2>&1 &
    echo $! > "$PID_DIR/go-api.pid"
    
    sleep 1
    if check_port $GO_API_PORT; then
        print_msg "$GREEN" "✓ Go API started on port $GO_API_PORT"
    else
        print_msg "$RED" "✗ Failed to start Go API"
    fi
}

# 启动 Python AI 服务
start_python_ai() {
    print_msg "$BLUE" "Starting Python AI service..."
    
    if [ -f "$PID_DIR/python-ai.pid" ] && kill -0 $(cat "$PID_DIR/python-ai.pid") 2>/dev/null; then
        print_msg "$YELLOW" "Python AI is already running"
        return
    fi
    
    cd "$PYTHON_AI_DIR"
    
    nohup python -m uvicorn app.main:app --host 0.0.0.0 --port $PYTHON_AI_PORT > "$LOG_DIR/python-ai.log" 2>&1 &
    echo $! > "$PID_DIR/python-ai.pid"
    
    sleep 2
    if check_port $PYTHON_AI_PORT; then
        print_msg "$GREEN" "✓ Python AI started on port $PYTHON_AI_PORT"
    else
        print_msg "$RED" "✗ Failed to start Python AI"
    fi
}

# 启动前端服务
start_frontend() {
    print_msg "$BLUE" "Starting Frontend service..."
    
    if [ -f "$PID_DIR/frontend.pid" ] && kill -0 $(cat "$PID_DIR/frontend.pid") 2>/dev/null; then
        print_msg "$YELLOW" "Frontend is already running"
        return
    fi
    
    cd "$FRONTEND_DIR"
    
    nohup npm run dev > "$LOG_DIR/frontend.log" 2>&1 &
    echo $! > "$PID_DIR/frontend.pid"
    
    sleep 3
    if check_port $FRONTEND_PORT; then
        print_msg "$GREEN" "✓ Frontend started on port $FRONTEND_PORT"
    else
        print_msg "$RED" "✗ Failed to start Frontend"
    fi
}

# 停止服务
stop_service() {
    local name=$1
    local pid_file="$PID_DIR/${name}.pid"
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if kill -0 $pid 2>/dev/null; then
            kill $pid
            rm -f "$pid_file"
            print_msg "$GREEN" "✓ Stopped $name (PID: $pid)"
        else
            rm -f "$pid_file"
            print_msg "$YELLOW" "$name was not running"
        fi
    else
        print_msg "$YELLOW" "$name is not running"
    fi
}

# 查看服务状态
show_status() {
    echo ""
    print_msg "$BLUE" "=== QiongTrip Service Status ==="
    echo ""
    
    # Go API
    if [ -f "$PID_DIR/go-api.pid" ] && kill -0 $(cat "$PID_DIR/go-api.pid") 2>/dev/null; then
        print_msg "$GREEN" "● Go API      : Running (PID: $(cat $PID_DIR/go-api.pid), Port: $GO_API_PORT)"
    else
        print_msg "$RED" "○ Go API      : Stopped"
    fi
    
    # Python AI
    if [ -f "$PID_DIR/python-ai.pid" ] && kill -0 $(cat "$PID_DIR/python-ai.pid") 2>/dev/null; then
        print_msg "$GREEN" "● Python AI   : Running (PID: $(cat $PID_DIR/python-ai.pid), Port: $PYTHON_AI_PORT)"
    else
        print_msg "$RED" "○ Python AI   : Stopped"
    fi
    
    # Frontend
    if [ -f "$PID_DIR/frontend.pid" ] && kill -0 $(cat "$PID_DIR/frontend.pid") 2>/dev/null; then
        print_msg "$GREEN" "● Frontend    : Running (PID: $(cat $PID_DIR/frontend.pid), Port: $FRONTEND_PORT)"
    else
        print_msg "$RED" "○ Frontend    : Stopped"
    fi
    
    echo ""
}

# 查看日志
show_logs() {
    local service=$1
    
    if [ -z "$service" ]; then
        print_msg "$BLUE" "Available logs: go-api, python-ai, frontend"
        print_msg "$YELLOW" "Usage: ./ctl.sh logs <service>"
        return
    fi
    
    local log_file="$LOG_DIR/${service}.log"
    
    if [ -f "$log_file" ]; then
        tail -f "$log_file"
    else
        print_msg "$RED" "Log file not found: $log_file"
    fi
}

# 启动所有服务
start_all() {
    init_dirs
    print_msg "$BLUE" "=== Starting QiongTrip Services ==="
    echo ""
    start_python_ai
    start_go_api
    start_frontend
    echo ""
    show_status
}

# 停止所有服务
stop_all() {
    print_msg "$BLUE" "=== Stopping QiongTrip Services ==="
    echo ""
    stop_service "frontend"
    stop_service "go-api"
    stop_service "python-ai"
    echo ""
}

# 重启所有服务
restart_all() {
    stop_all
    sleep 2
    start_all
}

# 显示帮助
show_help() {
    echo ""
    print_msg "$BLUE" "QiongTrip 服务管理脚本"
    echo ""
    echo "用法: ./ctl.sh <command> [options]"
    echo ""
    echo "命令:"
    echo "  start       启动所有服务"
    echo "  stop        停止所有服务"
    echo "  restart     重启所有服务"
    echo "  status      查看服务状态"
    echo "  logs <svc>  查看服务日志 (go-api|python-ai|frontend)"
    echo "  help        显示帮助信息"
    echo ""
}

# 主入口
case "$1" in
    start)
        start_all
        ;;
    stop)
        stop_all
        ;;
    restart)
        restart_all
        ;;
    status)
        show_status
        ;;
    logs)
        show_logs "$2"
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        show_help
        exit 1
        ;;
esac
