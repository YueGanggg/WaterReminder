// 喝水记录
export interface WaterRecord {
  id: number
  date: string        // YYYY-MM-DD
  time: string        // HH:mm:ss
  amount_ml: number
  source: 'manual' | 'reminder'
  created_at: string
}

// 每日统计
export interface DailyStats {
  date: string
  total_ml: number
  goal_ml: number
  cup_count: number
  achieved: boolean
  achievement_rate: number
  records: WaterRecord[]
}

// 周统计
export interface WeeklyStats {
  startDate: string
  endDate: string
  days: DailyStats[]
  totalMl: number
  avgMl: number
  achievedDays: number
  achievementRate: number
}

// 月统计
export interface MonthlyStats {
  yearMonth: string
  days: DailyStats[]
  totalMl: number
  avgMl: number
  achievedDays: number
  achievementRate: number
}

// 设置
export interface Settings {
  dailyGoalMl: number
  reminderIntervalMin: number
  workHoursStart: string    // "HH:mm"
  workHoursEnd: string      // "HH:mm"

  reminderEnabled: boolean
  soundEnabled: boolean

  sedentaryEnabled: boolean       // 久坐提醒开关
  sedentaryIntervalMin: number    // 久坐提醒间隔（分钟）
}

// 备份文件
export interface BackupFile {
  filename: string
  path: string
  size: number
  createdAt: string
}

// 日期范围
export interface DateRange {
  start: string   // YYYY-MM-DD
  end: string     // YYYY-MM-DD
}

// IPC API 接口 (用于 preload 暴露给渲染进程)
export interface ElectronAPI {
  // 喝水记录
  addWater: (amount: number, source?: string) => Promise<WaterRecord>
  getTodayRecords: () => Promise<WaterRecord[]>
  getTodayStats: () => Promise<DailyStats>
  deleteRecord: (id: number) => Promise<void>

  // 统计
  getDailyStats: (date: string) => Promise<DailyStats>
  getWeeklyStats: (startDate: string) => Promise<WeeklyStats>
  getMonthlyStats: (yearMonth: string) => Promise<MonthlyStats>

  // 设置
  getSettings: () => Promise<Settings>
  updateSettings: (settings: Partial<Settings>) => Promise<void>

  // 备份
  createBackup: () => Promise<string>
  listBackups: () => Promise<BackupFile[]>
  restoreBackup: (filename: string) => Promise<void>

  // 提醒事件
  onReminderTriggered: (callback: () => void) => () => void
  snoozeReminder: () => Promise<void>

  // 久坐提醒事件
  onSedentaryTriggered: (callback: () => void) => () => void
  snoozeSedentary: () => Promise<void>

  // 窗口固定
  togglePin: () => Promise<boolean>
  getPinState: () => Promise<boolean>

  // 窗口控制
  checkEdgeFocus: () => Promise<boolean>
  windowMinimize: () => void
  windowMaximize: () => void
  windowClose: () => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
