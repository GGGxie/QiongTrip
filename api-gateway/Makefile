.PHONY: build run clean test

# 变量
APP_NAME=api-gateway
BUILD_DIR=bin
MAIN_FILE=cmd/server/main.go

# 构建
build:
	@echo "Building $(APP_NAME)..."
	@go build -o $(BUILD_DIR)/$(APP_NAME) $(MAIN_FILE)

# 运行
run:
	@go run $(MAIN_FILE)

# 清理
clean:
	@rm -rf $(BUILD_DIR)

# 测试
test:
	@go test -v ./...

# 格式化
fmt:
	@go fmt ./...

# 检查
lint:
	@golangci-lint run

# 下载依赖
deps:
	@go mod download
	@go mod tidy
