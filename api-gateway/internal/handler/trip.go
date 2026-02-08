package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/qiongtrip/api-gateway/internal/client"
)

// TripHandler 行程处理器
type TripHandler struct {
	aiClient *client.AIClient
}

// NewTripHandler 创建行程处理器
func NewTripHandler(aiClient *client.AIClient) *TripHandler {
	return &TripHandler{aiClient: aiClient}
}

// PlanTripRequest 行程规划请求
type PlanTripRequest struct {
	Destination string   `json:"destination" binding:"required"` // 三亚 / 海口
	Days        int      `json:"days" binding:"required,min=1,max=14"`
	Budget      int      `json:"budget"`                      // 预算（元）
	Preferences []string `json:"preferences"`                 // 偏好：beach, food, culture, family
}

// PlanTrip 生成行程规划
func (h *TripHandler) PlanTrip(c *gin.Context) {
	var req PlanTripRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request: " + err.Error()})
		return
	}

	// 调用 AI 服务
	resp, err := h.aiClient.PlanTrip(&client.PlanRequest{
		Destination: req.Destination,
		Days:        req.Days,
		Budget:      req.Budget,
		Preferences: req.Preferences,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "AI service error: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}

// GetTrip 获取行程详情
func (h *TripHandler) GetTrip(c *gin.Context) {
	tripID := c.Param("id")

	// TODO: 从数据库获取已保存的行程
	c.JSON(http.StatusOK, gin.H{
		"id":      tripID,
		"message": "Trip retrieval not implemented yet",
	})
}
