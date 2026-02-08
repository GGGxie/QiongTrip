package main

import (
	"log"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/qiongtrip/api-gateway/internal/client"
	"github.com/qiongtrip/api-gateway/internal/handler"
	"github.com/qiongtrip/api-gateway/internal/middleware"
)

func main() {
	// 获取端口
	port := os.Getenv("GO_API_PORT")
	if port == "" {
		port = "8080"
	}

	// AI 服务地址
	aiServiceURL := os.Getenv("PYTHON_AI_URL")
	if aiServiceURL == "" {
		aiServiceURL = "http://localhost:8000"
	}

	// 初始化 AI 客户端
	aiClient := client.NewAIClient(aiServiceURL)

	// 初始化 handlers
	chatHandler := handler.NewChatHandler(aiClient)
	tripHandler := handler.NewTripHandler(aiClient)
	policyHandler := handler.NewPolicyHandler(aiClient)
	spotHandler := handler.NewSpotHandler(aiClient)

	// 创建 Gin 引擎
	r := gin.Default()

	// 全局中间件
	r.Use(middleware.Cors())
	r.Use(middleware.Logger())
	r.Use(middleware.Recovery())

	// 健康检查
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok", "service": "api-gateway"})
	})

	// API v1 路由组
	v1 := r.Group("/api/v1")
	{
		// 对话
		v1.POST("/chat", chatHandler.Chat)

		// 行程规划
		trip := v1.Group("/trip")
		{
			trip.POST("/plan", tripHandler.PlanTrip)
			trip.GET("/:id", tripHandler.GetTrip)
		}

		// 政策查询
		v1.POST("/policy/query", policyHandler.QueryPolicy)

		// 景点
		spots := v1.Group("/spots")
		{
			spots.GET("", spotHandler.ListSpots)
			spots.GET("/:id", spotHandler.GetSpot)
			spots.GET("/:id/analysis", spotHandler.AnalyzeSpot)
		}
	}

	// 启动服务
	log.Printf("🚀 API Gateway starting on port %s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
