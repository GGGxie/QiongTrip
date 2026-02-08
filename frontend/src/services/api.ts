import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 60000, // AI 请求可能较慢
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 可以在这里添加 token 等
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// 对话 API
export const chatApi = {
  send: (data: {
    message: string
    session_id?: string
    history?: Array<{ role: string; content: string }>
  }): Promise<{ reply: string; session_id: string }> => {
    return api.post('/chat', data)
  },
}

// 行程规划 API
export const planApi = {
  create: (data: {
    destination: string
    days: number
    budget?: number
    preferences?: string[]
  }): Promise<{
    itinerary: Array<{
      day: number
      activities: Array<{
        time: string
        name: string
        type: string
        location: string
        description: string
        duration: string
        cost?: number
      }>
    }>
    summary: string
  }> => {
    return api.post('/trip/plan', data)
  },
}

// 政策查询 API
export const policyApi = {
  query: (data: {
    query: string
    type?: string
  }): Promise<{ answer: string; sources?: string[] }> => {
    return api.post('/policy/query', data)
  },
}

// 景点 API
export const spotsApi = {
  list: (
    city?: string
  ): Promise<{
    spots: Array<{
      id: string
      name: string
      type: string
      location: string
      city: string
      price: number
      open_time: string
      rating: number
      description: string
      tags: string[]
    }>
    total: number
  }> => {
    const params = city ? { city } : {}
    return api.get('/spots', { params })
  },

  get: (id: string) => {
    return api.get(`/spots/${id}`)
  },

  analyze: (
    id: string
  ): Promise<{
    spot_id: string
    name: string
    rating: number
    price_rating: number
    highlights: string[]
    pitfalls: string[]
    best_time: string
    tips: string[]
  }> => {
    return api.get(`/spots/${id}/analysis`)
  },
}

export default api
