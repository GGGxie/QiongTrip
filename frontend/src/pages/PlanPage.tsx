import { useState } from 'react'
import { Calendar, MapPin, Wallet, Heart, Loader2, Clock, Navigation } from 'lucide-react'
import { planApi } from '../services/api'
import clsx from 'clsx'

interface Activity {
  time: string
  name: string
  type: string
  location: string
  description: string
  duration: string
  cost?: number
}

interface DayPlan {
  day: number
  activities: Activity[]
}

interface PlanResult {
  itinerary: DayPlan[]
  summary: string
}

const destinations = [
  { value: '三亚', label: '三亚' },
  { value: '海口', label: '海口' },
  { value: '三亚+海口', label: '三亚+海口' },
]

const preferences = [
  { value: 'beach', label: '🏖️ 海滩度假', selected: false },
  { value: 'food', label: '🍜 美食探索', selected: false },
  { value: 'culture', label: '🏛️ 文化历史', selected: false },
  { value: 'family', label: '👨‍👩‍👧 亲子游玩', selected: false },
  { value: 'adventure', label: '🏄 水上运动', selected: false },
  { value: 'shopping', label: '🛍️ 免税购物', selected: false },
]

export default function PlanPage() {
  const [destination, setDestination] = useState('三亚')
  const [days, setDays] = useState(3)
  const [budget, setBudget] = useState<number | undefined>(undefined)
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<PlanResult | null>(null)

  const togglePreference = (value: string) => {
    setSelectedPrefs((prev) =>
      prev.includes(value) ? prev.filter((p) => p !== value) : [...prev, value]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const response = await planApi.create({
        destination,
        days,
        budget,
        preferences: selectedPrefs,
      })
      setResult(response)
    } catch (error) {
      console.error('Plan error:', error)
      alert('生成行程失败，请稍后再试')
    } finally {
      setLoading(false)
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'attraction':
        return <MapPin size={16} />
      case 'restaurant':
        return <span>🍽️</span>
      case 'transport':
        return <Navigation size={16} />
      default:
        return <MapPin size={16} />
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">智能行程规划</h1>

      {/* 表单 */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* 目的地 */}
          <div>
            <label className="flex items-center text-gray-700 font-medium mb-2">
              <MapPin size={18} className="mr-2 text-primary-500" />
              目的地
            </label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {destinations.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* 天数 */}
          <div>
            <label className="flex items-center text-gray-700 font-medium mb-2">
              <Calendar size={18} className="mr-2 text-primary-500" />
              出行天数
            </label>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <option key={d} value={d}>
                  {d}天
                </option>
              ))}
            </select>
          </div>

          {/* 预算 */}
          <div>
            <label className="flex items-center text-gray-700 font-medium mb-2">
              <Wallet size={18} className="mr-2 text-primary-500" />
              预算（元/人，可选）
            </label>
            <input
              type="number"
              value={budget || ''}
              onChange={(e) => setBudget(e.target.value ? Number(e.target.value) : undefined)}
              placeholder="不限"
              className="w-full border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* 偏好 */}
        <div className="mb-6">
          <label className="flex items-center text-gray-700 font-medium mb-3">
            <Heart size={18} className="mr-2 text-primary-500" />
            旅行偏好（可多选）
          </label>
          <div className="flex flex-wrap gap-2">
            {preferences.map((pref) => (
              <button
                key={pref.value}
                type="button"
                onClick={() => togglePreference(pref.value)}
                className={clsx(
                  'px-4 py-2 rounded-full border transition-colors',
                  selectedPrefs.includes(pref.value)
                    ? 'bg-primary-500 text-white border-primary-500'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-primary-500'
                )}
              >
                {pref.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary-500 text-white rounded-lg py-3 font-semibold hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin mr-2" size={20} />
              AI 正在规划中...
            </>
          ) : (
            '生成行程'
          )}
        </button>
      </form>

      {/* 结果 */}
      {result && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">你的专属行程</h2>
          
          {/* 摘要 */}
          {result.summary && (
            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <p className="text-blue-800">{result.summary}</p>
            </div>
          )}

          {/* 每日行程 */}
          <div className="space-y-6">
            {result.itinerary.map((day) => (
              <div key={day.day} className="border border-gray-100 rounded-lg overflow-hidden">
                <div className="bg-primary-500 text-white px-4 py-3 font-semibold">
                  Day {day.day}
                </div>
                <div className="p-4 space-y-4">
                  {day.activities.map((activity, idx) => (
                    <div
                      key={idx}
                      className="flex items-start space-x-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0"
                    >
                      <div className="flex-shrink-0 w-16 text-sm text-gray-500 flex items-center">
                        <Clock size={14} className="mr-1" />
                        {activity.time}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-primary-500">
                            {getActivityIcon(activity.type)}
                          </span>
                          <span className="font-medium text-gray-800">
                            {activity.name}
                          </span>
                          {activity.cost && activity.cost > 0 && (
                            <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                              ¥{activity.cost}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mb-1">
                          {activity.location}
                        </p>
                        <p className="text-sm text-gray-600">
                          {activity.description}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          预计时长：{activity.duration}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
