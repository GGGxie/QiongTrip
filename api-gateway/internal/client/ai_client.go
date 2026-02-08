package client

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"
)

// AIClient AI 服务客户端
type AIClient struct {
	baseURL    string
	httpClient *http.Client
}

// NewAIClient 创建 AI 客户端
func NewAIClient(baseURL string) *AIClient {
	return &AIClient{
		baseURL: baseURL,
		httpClient: &http.Client{
			Timeout: 60 * time.Second, // AI 请求可能较慢
		},
	}
}

// ChatRequest 对话请求
type ChatRequest struct {
	SessionID string    `json:"session_id"`
	Message   string    `json:"message"`
	History   []Message `json:"history,omitempty"`
}

// Message 消息
type Message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

// ChatResponse 对话响应
type ChatResponse struct {
	Reply     string `json:"reply"`
	SessionID string `json:"session_id"`
}

// PlanRequest 行程规划请求
type PlanRequest struct {
	Destination string   `json:"destination"`
	Days        int      `json:"days"`
	Budget      int      `json:"budget"`
	Preferences []string `json:"preferences"`
}

// PlanResponse 行程规划响应
type PlanResponse struct {
	Itinerary []DayPlan `json:"itinerary"`
	Summary   string    `json:"summary"`
}

// DayPlan 每日行程
type DayPlan struct {
	Day        int        `json:"day"`
	Date       string     `json:"date,omitempty"`
	Activities []Activity `json:"activities"`
}

// Activity 活动
type Activity struct {
	Time        string `json:"time"`
	Name        string `json:"name"`
	Type        string `json:"type"` // attraction, restaurant, transport
	Location    string `json:"location"`
	Description string `json:"description"`
	Duration    string `json:"duration"`
	Cost        int    `json:"cost,omitempty"`
}

// PolicyRequest 政策查询请求
type PolicyRequest struct {
	Query string `json:"query"`
	Type  string `json:"type,omitempty"` // tax_free, reservation, traffic, hotel
}

// PolicyResponse 政策查询响应
type PolicyResponse struct {
	Answer  string   `json:"answer"`
	Sources []string `json:"sources,omitempty"`
}

// SpotAnalysis 景点分析
type SpotAnalysis struct {
	SpotID      string   `json:"spot_id"`
	Name        string   `json:"name"`
	Rating      float64  `json:"rating"`
	PriceRating float64  `json:"price_rating"` // 性价比评分
	Highlights  []string `json:"highlights"`   // 亮点
	Pitfalls    []string `json:"pitfalls"`     // 坑点
	BestTime    string   `json:"best_time"`    // 最佳游玩时间
	Tips        []string `json:"tips"`         // 小贴士
}

// Chat 发送对话请求
func (c *AIClient) Chat(req *ChatRequest) (*ChatResponse, error) {
	return doRequest[ChatRequest, ChatResponse](c, "/ai/chat", req)
}

// PlanTrip 生成行程规划
func (c *AIClient) PlanTrip(req *PlanRequest) (*PlanResponse, error) {
	return doRequest[PlanRequest, PlanResponse](c, "/ai/plan", req)
}

// QueryPolicy 查询政策
func (c *AIClient) QueryPolicy(req *PolicyRequest) (*PolicyResponse, error) {
	return doRequest[PolicyRequest, PolicyResponse](c, "/ai/policy", req)
}

// AnalyzeSpot 分析景点
func (c *AIClient) AnalyzeSpot(spotID string, spotName string) (*SpotAnalysis, error) {
	req := map[string]string{
		"spot_id": spotID,
		"name":    spotName,
	}
	return doRequest[map[string]string, SpotAnalysis](c, "/ai/analyze", &req)
}

// doRequest 通用请求方法
func doRequest[Req any, Resp any](c *AIClient, path string, req *Req) (*Resp, error) {
	body, err := json.Marshal(req)
	if err != nil {
		return nil, fmt.Errorf("marshal request: %w", err)
	}

	httpReq, err := http.NewRequest("POST", c.baseURL+path, bytes.NewReader(body))
	if err != nil {
		return nil, fmt.Errorf("create request: %w", err)
	}
	httpReq.Header.Set("Content-Type", "application/json")

	resp, err := c.httpClient.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("do request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		respBody, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("AI service error: %d - %s", resp.StatusCode, string(respBody))
	}

	var result Resp
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("decode response: %w", err)
	}

	return &result, nil
}
