import { Outlet, Link, useLocation } from 'react-router-dom'
import { MessageCircle, Calendar, MapPin, Home } from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { path: '/', label: '首页', icon: Home },
  { path: '/chat', label: '智能咨询', icon: MessageCircle },
  { path: '/plan', label: '行程规划', icon: Calendar },
  { path: '/spots', label: '景点探索', icon: MapPin },
]

export default function Layout() {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-gradient-to-r from-hainan-sea to-primary-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">🏝️</span>
              <span className="text-xl font-bold">琼游助手</span>
            </Link>
            <nav className="hidden md:flex space-x-6">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={clsx(
                    'flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors',
                    location.pathname === item.path
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  )}
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* 主内容 */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>

      {/* 底部导航（移动端） */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2">
        <div className="flex justify-around">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={clsx(
                'flex flex-col items-center py-2 px-3',
                location.pathname === item.path
                  ? 'text-primary-600'
                  : 'text-gray-500'
              )}
            >
              <item.icon size={24} />
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* 底部留白（移动端） */}
      <div className="md:hidden h-20" />
    </div>
  )
}
