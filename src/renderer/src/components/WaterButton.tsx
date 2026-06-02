import { useState } from 'react'
import { motion } from 'framer-motion'
import { Droplets, PenLine } from 'lucide-react'
import { useWaterStore } from '../stores/waterStore'

export default function WaterButton() {
  const addWater = useWaterStore((s) => s.addWater)
  const [customAmount, setCustomAmount] = useState('')
  const [showCustom, setShowCustom] = useState(false)
  const [clickedId, setClickedId] = useState<number | null>(null)

  const handleQuickAdd = async (amount: number) => {
    setClickedId(amount)
    await addWater(amount)
    setTimeout(() => setClickedId(null), 500)
  }

  const handleCustomAdd = async () => {
    const amount = parseInt(customAmount, 10)
    if (amount > 0 && amount <= 5000) {
      await addWater(amount)
      setCustomAmount('')
      setShowCustom(false)
    }
  }

  const quickButtons = [
    { amount: 50, gradient: 'linear-gradient(135deg, #60A5FA, #93C5FD)', shadow: 'rgba(96, 165, 250, 0.4)' },
    { amount: 100, gradient: 'linear-gradient(135deg, #3B82F6, #60A5FA)', shadow: 'rgba(59, 130, 246, 0.4)' },
    { amount: 200, gradient: 'linear-gradient(135deg, #06B6D4, #22D3EE)', shadow: 'rgba(6, 182, 212, 0.4)' }
  ]

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-1.5">
        {quickButtons.map(({ amount, gradient, shadow }) => (
          <motion.button
            key={amount}
            onClick={() => handleQuickAdd(amount)}
            className="flex-1 relative overflow-hidden flex flex-col items-center justify-center py-2.5 rounded-xl text-white shadow-md cursor-pointer whitespace-nowrap"
            style={{ background: gradient }}
            whileHover={{ scale: 1.05, boxShadow: `0 6px 20px ${shadow}` }}
            whileTap={{ scale: 0.95 }}
          >
            {clickedId === amount && (
              <motion.span
                className="absolute inset-0 bg-white/30 rounded-xl"
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 3, opacity: 0 }}
                transition={{ duration: 0.5 }}
              />
            )}
            <span className="text-base font-bold">{amount}</span>
            <span className="text-xs opacity-90 font-medium">ml</span>
          </motion.button>
        ))}

        <motion.button
          onClick={() => setShowCustom(!showCustom)}
          className="flex-1 flex flex-col items-center justify-center py-2.5 rounded-xl font-semibold border-2 border-primary text-primary bg-white cursor-pointer whitespace-nowrap"
          whileHover={{ scale: 1.05, backgroundColor: '#EFF6FF' }}
          whileTap={{ scale: 0.95 }}
        >
          <PenLine size={16} className="mb-0.5" />
          <span className="text-xs">自定义</span>
        </motion.button>
      </div>

      {showCustom && (
        <motion.div
          className="flex gap-2"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <input
            type="number"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            placeholder="输入ml"
            className="flex-1 px-3 py-2.5 rounded-xl border border-gray-300 text-center text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            min="1"
            max="5000"
            onKeyDown={(e) => e.key === 'Enter' && handleCustomAdd()}
          />
          <motion.button
            onClick={handleCustomAdd}
            className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-medium cursor-pointer whitespace-nowrap"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            确定
          </motion.button>
        </motion.div>
      )}
    </div>
  )
}
