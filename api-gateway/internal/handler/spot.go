package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/qiongtrip/api-gateway/internal/client"
)

// SpotHandler 景点处理器
type SpotHandler struct {
	aiClient *client.AIClient
}

// NewSpotHandler 创建景点处理器
func NewSpotHandler(aiClient *client.AIClient) *SpotHandler {
	return &SpotHandler{aiClient: aiClient}
}

// Spot 景点信息
type Spot struct {
	ID          string   `json:"id"`
	Name        string   `json:"name"`
	Type        string   `json:"type"`        // beach, culture, nature, entertainment
	Location    string   `json:"location"`    // 位置
	City        string   `json:"city"`        // 三亚 / 海口
	Price       int      `json:"price"`       // 门票价格
	OpenTime    string   `json:"open_time"`   // 开放时间
	Rating      float64  `json:"rating"`      // 评分
	Description string   `json:"description"` // 描述
	Tags        []string `json:"tags"`        // 标签
}

// 模拟景点数据
var spotData = []Spot{
	{
		ID:          "1",
		Name:        "蜈支洲岛",
		Type:        "beach",
		Location:    "三亚市海棠区",
		City:        "三亚",
		Price:       144,
		OpenTime:    "08:00-17:30",
		Rating:      4.7,
		Description: "被誉为中国的马尔代夫，海水清澈，适合潜水和各种水上运动",
		Tags:        []string{"海岛", "潜水", "网红打卡"},
	},
	{
		ID:          "2",
		Name:        "亚龙湾",
		Type:        "beach",
		Location:    "三亚市亚龙湾国家旅游度假区",
		City:        "三亚",
		Price:       0,
		OpenTime:    "全天开放",
		Rating:      4.6,
		Description: "天下第一湾，沙滩细腻，海水清澈",
		Tags:        []string{"沙滩", "度假", "免费"},
	},
	{
		ID:          "3",
		Name:        "南山文化旅游区",
		Type:        "culture",
		Location:    "三亚市崖州区",
		City:        "三亚",
		Price:       129,
		OpenTime:    "08:00-17:30",
		Rating:      4.5,
		Description: "108米海上观音像，佛教文化圣地",
		Tags:        []string{"文化", "祈福", "观音"},
	},
	{
		ID:          "4",
		Name:        "骑楼老街",
		Type:        "culture",
		Location:    "海口市龙华区",
		City:        "海口",
		Price:       0,
		OpenTime:    "全天开放",
		Rating:      4.4,
		Description: "海口最具特色的历史文化街区，南洋骑楼建筑群",
		Tags:        []string{"历史", "建筑", "美食", "免费"},
	},
	{
		ID:          "5",
		Name:        "假日海滩",
		Type:        "beach",
		Location:    "海口市秀英区",
		City:        "海口",
		Price:       0,
		OpenTime:    "全天开放",
		Rating:      4.3,
		Description: "海口最大的公共海滩，适合休闲度假",
		Tags:        []string{"沙滩", "免费", "日落"},
	},
}

// ListSpots 获取景点列表
func (h *SpotHandler) ListSpots(c *gin.Context) {
	city := c.Query("city")
	spotType := c.Query("type")

	result := make([]Spot, 0)
	for _, spot := range spotData {
		if city != "" && spot.City != city {
			continue
		}
		if spotType != "" && spot.Type != spotType {
			continue
		}
		result = append(result, spot)
	}

	c.JSON(http.StatusOK, gin.H{
		"spots": result,
		"total": len(result),
	})
}

// GetSpot 获取景点详情
func (h *SpotHandler) GetSpot(c *gin.Context) {
	spotID := c.Param("id")

	for _, spot := range spotData {
		if spot.ID == spotID {
			c.JSON(http.StatusOK, spot)
			return
		}
	}

	c.JSON(http.StatusNotFound, gin.H{"error": "Spot not found"})
}

// AnalyzeSpot 分析景点（避坑）
func (h *SpotHandler) AnalyzeSpot(c *gin.Context) {
	spotID := c.Param("id")

	// 查找景点
	var spotName string
	for _, spot := range spotData {
		if spot.ID == spotID {
			spotName = spot.Name
			break
		}
	}

	if spotName == "" {
		c.JSON(http.StatusNotFound, gin.H{"error": "Spot not found"})
		return
	}

	// 调用 AI 服务进行分析
	analysis, err := h.aiClient.AnalyzeSpot(spotID, spotName)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "AI service error: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, analysis)
}
