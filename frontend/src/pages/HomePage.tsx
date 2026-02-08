import { Link } from 'react-router-dom'
import { MessageCircle, Calendar, MapPin, Shield } from 'lucide-react'

const features = [
  {
    icon: MessageCircle,
    title: '智能咨询',
    description: '24小时AI助手，解答你的海南旅游疑问',
    path: '/chat',
    color: 'bg-blue-500',
  },
  {
    icon: Calendar,
    title: '行程规划',
    description: '根据你的偏好，AI自动生成完美行程',
    path: '/plan',
    color: 'bg-green-500',
  },
  {
    icon: MapPin,
    title: '景点探索',
    description: '三亚、海口热门景点信息一网打尽',
    path: '/spots',
    color: 'bg-orange-500',
  },
  {
    icon: Shield,
    title: '避坑指南',
    description: '网红景点真实评价，帮你避开旅游陷阱',
    path: '/spots',
    color: 'bg-red-500',
  },
]

export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-hainan-sea via-primary-500 to-primary-600 rounded-2xl overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative px-6 py-16 md:py-24 text-center text-white">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            海南智能旅游助手
          </h1>
          <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            AI 驱动的一站式海南旅游服务，让你的三亚、海口之旅更加轻松愉快
          </p>
          <Link
            to="/chat"
            className="inline-flex items-center px-6 py-3 bg-white text-primary-600 rounded-full font-semibold hover:bg-gray-100 transition-colors"
          >
            <MessageCircle className="mr-2" size={20} />
            开始咨询
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section>
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          核心功能
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <Link
              key={feature.title}
              to={feature.path}
              className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group"
            >
              <div
                className={`${feature.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <feature.icon className="text-white" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm">{feature.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Tips */}
      <section className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800 mb-4">🌴 海南旅游小贴士</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="font-semibold text-blue-800 mb-2">最佳季节</h3>
            <p className="text-blue-700 text-sm">11月至次年4月，气候宜人，适合度假</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <h3 className="font-semibold text-green-800 mb-2">免税购物</h3>
            <p className="text-green-700 text-sm">每年每人10万额度，离岛时可享免税</p>
          </div>
          <div className="bg-orange-50 rounded-lg p-4">
            <h3 className="font-semibold text-orange-800 mb-2">景点预约</h3>
            <p className="text-orange-700 text-sm">热门景点建议提前预约，避免排队</p>
          </div>
        </div>
      </section>
    </div>
  )
}
