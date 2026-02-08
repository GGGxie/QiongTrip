package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/qiongtrip/api-gateway/internal/client"
)

// ChatHandler 对话处理器
type ChatHandler struct {
	aiClient *client.AIClient
}

// NewChatHandler 创建对话处理器
func NewChatHandler(aiClient *client.AIClient) *ChatHandler {
	return &ChatHandler{aiClient: aiClient}
}

// ChatRequest 对话请求
type ChatRequest struct {
	SessionID string           `json:"session_id"`
	Message   string           `json:"message" binding:"required"`
	History   []client.Message `json:"history"`
}

// Chat 处理对话请求
func (h *ChatHandler) Chat(c *gin.Context) {
	var req ChatRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request: " + err.Error()})
		return
	}

	// 调用 AI 服务
	resp, err := h.aiClient.Chat(&client.ChatRequest{
		SessionID: req.SessionID,
		Message:   req.Message,
		History:   req.History,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "AI service error: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}
