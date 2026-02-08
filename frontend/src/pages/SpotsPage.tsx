import { useState, useEffect } from 'react'
import { MapPin, Star, Clock, Ticket, AlertTriangle, Loader2 } from 'lucide-react'
import { spotsApi } from '../services/api'
import clsx from 'clsx'

interface Spot {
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
}

interface SpotAnalysis {
  spot_id: string
  name: string
  rating: number
  price_rating: number
  highlights: string[]
  pitfalls: string[]
  best_time: string
  tips: string[]
}

const typeLabels: Record<string, string> = {
  beach: '🏖️ 海滩',
  culture: '🏛️ 文化',
  nature: '🌿 自然',
  entertainment: '🎢 娱乐',
}

export default function SpotsPage() {
  const [spots, setSpots] = useState<Spot[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCity, setSelectedCity] = useState<string>('')
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null)
  const [analysis, setAnalysis] = useState<SpotAnalysis | null>(null)
  const [analyzingId, setAnalyzingId] = useState<string | null>(null)

  useEffect(() => {
    loadSpots()
  }, [selectedCity])

  const loadSpots = async () => {
    setLoading(true)
    try {
      const response = await spotsApi.list(selectedCity)
      setSpots(response.spots)
    } catch (error) {
      console.error('Load spots error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAnalyze = async (spot: Spot) => {
    setSelectedSpot(spot)
    setAnalysis(null)
    setAnalyzingId(spot.id)

    try {
      const response = await spotsApi.analyze(spot.id)
      setAnalysis(response)
    } catch (error) {
      console.error('Analyze error:', error)
    } finally {
      setAnalyzingId(null)
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">景点探索</h1>
        <div className="flex space-x-2">
          {['', '三亚', '海口'].map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={clsx(
                'px-4 py-2 rounded-lg transition-colors',
                selectedCity === city
                  ? 'bg-primary-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              )}
            >
              {city || '全部'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-primary-500" size={40} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {spots.map((spot) => (
            <div
              key={spot.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* 图片占位 */}
              <div className="h-40 bg-gradient-to-br from-hainan-sea to-primary-400 flex items-center justify-center">
                <span className="text-4xl">
                  {spot.type === 'beach' ? '🏝️' : spot.type === 'culture' ? '🏛️' : '🌴'}
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-800">{spot.name}</h3>
                  <div className="flex items-center text-yellow-500">
                    <Star size={16} fill="currentColor" />
                    <span className="ml-1 text-sm">{spot.rating}</span>
                  </div>
                </div>

                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <MapPin size={14} className="mr-1" />
                  {spot.city} · {typeLabels[spot.type] || spot.type}
                </div>

                <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                  <span className="flex items-center">
                    <Ticket size={14} className="mr-1" />
                    {spot.price > 0 ? `¥${spot.price}` : '免费'}
                  </span>
                  <span className="flex items-center">
                    <Clock size={14} className="mr-1" />
                    {spot.open_time}
                  </span>
                </div>

                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {spot.description}
                </p>

                <div className="flex flex-wrap gap-1 mb-4">
                  {spot.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => handleAnalyze(spot)}
                  disabled={analyzingId === spot.id}
                  className="w-full bg-orange-500 text-white rounded-lg py-2 text-sm font-medium hover:bg-orange-600 disabled:opacity-50 transition-colors flex items-center justify-center"
                >
                  {analyzingId === spot.id ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    <>
                      <AlertTriangle size={16} className="mr-1" />
                      避坑分析
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 分析结果弹窗 */}
      {selectedSpot && analysis && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">{analysis.name}</h2>
                <button
                  onClick={() => {
                    setSelectedSpot(null)
                    setAnalysis(null)
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              {/* 评分 */}
              <div className="flex space-x-6 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-500">{analysis.rating}</div>
                  <div className="text-xs text-gray-500">综合评分</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500">{analysis.price_rating}</div>
                  <div className="text-xs text-gray-500">性价比</div>
                </div>
              </div>

              {/* 亮点 */}
              <div className="mb-4">
                <h3 className="font-semibold text-green-600 mb-2">✨ 亮点</h3>
                <ul className="space-y-1">
                  {analysis.highlights.map((h, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start">
                      <span className="text-green-500 mr-2">•</span>
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              {/* 坑点 */}
              <div className="mb-4">
                <h3 className="font-semibold text-red-600 mb-2">⚠️ 避坑提醒</h3>
                <ul className="space-y-1">
                  {analysis.pitfalls.map((p, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start">
                      <span className="text-red-500 mr-2">•</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              {/* 最佳时间 */}
              <div className="mb-4">
                <h3 className="font-semibold text-blue-600 mb-2">🕐 最佳时间</h3>
                <p className="text-sm text-gray-600">{analysis.best_time}</p>
              </div>

              {/* 小贴士 */}
              <div>
                <h3 className="font-semibold text-purple-600 mb-2">💡 小贴士</h3>
                <ul className="space-y-1">
                  {analysis.tips.map((t, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start">
                      <span className="text-purple-500 mr-2">•</span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
