import { motion } from 'framer-motion'
import { Droplets } from 'lucide-react'

interface ProgressRingProps {
  progress: number    // 0 to 1
  currentMl: number
  goalMl: number
  size?: number
  trackColor?: string
}

export default function ProgressRing({ progress, currentMl, goalMl, size = 220, trackColor = '#E5E7EB' }: ProgressRingProps) {
  // 固定 viewBox 使得内圈能通过外部 CSS 平滑缩放
  const viewBoxSize = 250
  const strokeWidth = 16
  const radius = (viewBoxSize - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const clampedProgress = Math.min(Math.max(progress, 0), 1)
  const strokeDashoffset = circumference * (1 - clampedProgress)
  const percentage = Math.round(clampedProgress * 100)

  // 根据当前总进度决定中心元素的颜色（对应进度环当前停留在的颜色区块）
  const getColor = () => {
    if (percentage < 25) return '#ef4444'     // 0-24%：红色
    if (percentage < 50) return '#f97316'     // 25-49%：橙色
    if (percentage < 75) return '#eab308'     // 50-74%：黄色
    return '#22c55e'                          // 75-100%：绿色
  }

  return (
    <div 
      className="ring-container relative flex items-center justify-center transition-all duration-300 ease-in-out" 
      style={{ width: size, height: size }}
    >
      <svg viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`} className="transform -rotate-90 relative z-10 w-full h-full transition-all duration-300 ease-in-out">
        <defs>
          {/* 发光效果 */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          
          {/* 用作裁剪渐变背景的动态遮罩 */}
          <mask id="progressMask">
            <motion.circle
              cx={viewBoxSize / 2}
              cy={viewBoxSize / 2}
              r={radius}
              fill="none"
              stroke="white"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </mask>
        </defs>

        {/* 底部灰色静态背景环 */}
        <circle
          cx={viewBoxSize / 2}
          cy={viewBoxSize / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* 真正的渐变色环：使用外接 DIV 渲染最完美的 conic-gradient 扫光渐变，并通过 Mask 裁剪出进度 */}
        <foreignObject x="0" y="0" width={viewBoxSize} height={viewBoxSize} mask="url(#progressMask)" filter="url(#glow)">
          <div 
            className="w-full h-full rounded-full"
            style={{
              // 外层 svg 有 -rotate-90 旋转，因此通过 from 90deg 把 0% 进度对准视觉的 12 点方向
              // 为了防止圆角起始端点（向后延伸约 1.1%）漏出结尾的绿色，我们将绿色到红色的过渡提前，确保 98.5% 到 100% 是纯红色
              background: 'conic-gradient(from 90deg, #ef4444 0%, #ef4444 15%, #f97316 35%, #f97316 40%, #eab308 60%, #eab308 65%, #22c55e 80%, #22c55e 96%, #ef4444 98.5%, #ef4444 100%)'
            }}
          />
        </foreignObject>

      </svg>

      <div 
        className="absolute inset-0 flex flex-col items-center justify-center transition-colors duration-500"
        style={{ color: getColor() }}
      >
        <Droplets className="ring-icon mb-1" />
        <motion.span
          className="ring-amount font-bold"
          key={currentMl}
          initial={{ scale: 1.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          {currentMl}ml
        </motion.span>
        <span className="ring-percent mt-1 opacity-80 font-medium">
          {percentage}%
        </span>
      </div>
    </div>
  )
}
