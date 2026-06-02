import { useState, useEffect } from 'react'
import { HashRouter, Routes, Route, NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home as HomeIcon, BarChart3, Settings as SettingsIcon, Pin, Minus, Square, X } from 'lucide-react'
import Home from './pages/Home'
import Statistics from './pages/Statistics'
import Settings from './pages/Settings'
import ReminderModal from './components/ReminderModal'
import MiniWidget from './components/MiniWidget'

const navItems = [
  { path: '/', label: '主页', icon: HomeIcon },
  { path: '/statistics', label: '统计', icon: BarChart3 },
  { path: '/settings', label: '设置', icon: SettingsIcon }
]

export default function App() {
  const [isPinned, setIsPinned] = useState(false)

  // 初始化时获取固定状态
  useEffect(() => {
    window.electronAPI.getPinState().then(setIsPinned)
  }, [])

  const handleTogglePin = async () => {
    const newState = await window.electronAPI.togglePin()
    setIsPinned(newState)
  }

  // 迷你模式
  if (isPinned) {
    return <MiniWidget onUnpin={handleTogglePin} />
  }

  // 正常模式
  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col bg-bg-secondary">
        {/* 自定义标题栏 */}
        <div className="titlebar">
          <div className="titlebar-title">今天喝水了吗</div>
          <div className="titlebar-controls">
            <button
              className="titlebar-btn titlebar-btn-pin"
              onClick={handleTogglePin}
              title="固定到桌面"
            >
              <Pin size={13} />
            </button>
            <button
              className="titlebar-btn"
              onClick={() => window.electronAPI.windowMinimize()}
              title="最小化"
            >
              <Minus size={14} />
            </button>
            <button
              className="titlebar-btn"
              onClick={() => window.electronAPI.windowMaximize()}
              title="最大化"
            >
              <Square size={11} />
            </button>
            <button
              className="titlebar-btn titlebar-btn-close"
              onClick={() => window.electronAPI.windowClose()}
              title="关闭"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* 标题栏占位（因为标题栏是 fixed 定位） */}
        <div style={{ height: 32, flexShrink: 0 }} />

        {/* 页面内容 */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>

        {/* 底部导航栏 */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg z-40">
          <div className="flex">
            {navItems.map(({ path, label, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                className="flex-1"
              >
                {({ isActive }) => (
                  <motion.div
                    className={`flex flex-col items-center py-2 cursor-pointer transition-colors
                      ${isActive ? 'text-primary' : 'text-text-secondary'}`}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Icon size={20} className="mb-0.5" />
                    <span className="text-xs font-medium">{label}</span>
                    {isActive && (
                      <motion.div
                        className="absolute bottom-0 w-8 h-0.5 bg-primary rounded-t"
                        layoutId="navIndicator"
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    )}
                  </motion.div>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* 提醒弹窗 */}
        <ReminderModal />
      </div>
    </HashRouter>
  )
}
