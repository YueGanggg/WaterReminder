import { create } from 'zustand'
import type { WaterRecord, DailyStats } from '../../../shared/types'

interface WaterState {
  todayStats: DailyStats | null
  todayRecords: WaterRecord[]
  loading: boolean

  fetchTodayData: () => Promise<void>
  addWater: (amount: number) => Promise<void>
  deleteRecord: (id: number) => Promise<void>
}

export const useWaterStore = create<WaterState>((set) => ({
  todayStats: null,
  todayRecords: [],
  loading: false,

  fetchTodayData: async () => {
    set({ loading: true })
    try {
      const [stats, records] = await Promise.all([
        window.electronAPI.getTodayStats(),
        window.electronAPI.getTodayRecords()
      ])
      set({ todayStats: stats, todayRecords: records, loading: false })
    } catch (error) {
      console.error('Failed to fetch today data:', error)
      set({ loading: false })
    }
  },

  addWater: async (amount: number) => {
    try {
      await window.electronAPI.addWater(amount)
      // 刷新今日数据
      const [stats, records] = await Promise.all([
        window.electronAPI.getTodayStats(),
        window.electronAPI.getTodayRecords()
      ])
      set({ todayStats: stats, todayRecords: records })
    } catch (error) {
      console.error('Failed to add water:', error)
    }
  },

  deleteRecord: async (id: number) => {
    try {
      await window.electronAPI.deleteRecord(id)
      const [stats, records] = await Promise.all([
        window.electronAPI.getTodayStats(),
        window.electronAPI.getTodayRecords()
      ])
      set({ todayStats: stats, todayRecords: records })
    } catch (error) {
      console.error('Failed to delete record:', error)
    }
  }
}))

// 设置定时器，每天0点自动刷新数据
let lastCheckedDate = new Date().toDateString()

setInterval(() => {
  const currentDate = new Date().toDateString()
  // 当日期发生变化（即跨过0点）时，重新获取当日数据以清零进度
  if (lastCheckedDate !== currentDate) {
    lastCheckedDate = currentDate
    useWaterStore.getState().fetchTodayData()
  }
}, 600000) // 每10分钟检查一次
