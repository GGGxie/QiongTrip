package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/qiongtrip/api-gateway/internal/client"
)

// PolicyHandler 政策处理器
type PolicyHandler struct {
	aiClient *client.AIClient
}

// NewPolicyHandler 创建政策处理器
func NewPolicyHandler(aiClient *client.AIClient) *PolicyHandler {
	return &PolicyHandler{aiClient: aiClient}
}

// QueryPolicyRequest 政策查询请求
type QueryPolicyRequest struct {
	Query string `json:"query" binding:"required"` // 查询内容
	Type  string `json:"type"`                     // 类型：tax_free, reservation, traffic, hotel
}

// QueryPolicy 查询政策
func (h *PolicyHandler) QueryPolicy(c *gin.Context) {
	var req QueryPolicyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request: " + err.Error()})
		return
	}

	// 调用 AI 服务
	resp, err := h.aiClient.QueryPolicy(&client.PolicyRequest{
		Query: req.Query,
		Type:  req.Type,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "AI service error: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}
