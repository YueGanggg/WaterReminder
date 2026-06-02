import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from '../shared/constants'
import type { ElectronAPI } from '../shared/types'

const electronAPI: ElectronAPI = {
  // 喝水记录
  addWater: (amount, source) =>
    ipcRenderer.invoke(IPC_CHANNELS.WATER_ADD, amount, source),
  getTodayRecords: () =>
    ipcRenderer.invoke(IPC_CHANNELS.WATER_TODAY_RECORDS),
  getTodayStats: () =>
    ipcRenderer.invoke(IPC_CHANNELS.WATER_TODAY_STATS),
  deleteRecord: (id) =>
    ipcRenderer.invoke(IPC_CHANNELS.WATER_DELETE, id),

  // 统计
  getDailyStats: (date) =>
    ipcRenderer.invoke(IPC_CHANNELS.STATS_DAILY, date),
  getWeeklyStats: (startDate) =>
    ipcRenderer.invoke(IPC_CHANNELS.STATS_WEEKLY, startDate),
  getMonthlyStats: (yearMonth) =>
    ipcRenderer.invoke(IPC_CHANNELS.STATS_MONTHLY, yearMonth),

  // 设置
  getSettings: () =>
    ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET),
  updateSettings: (settings) =>
    ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SET, settings),

  // 备份
  createBackup: () =>
    ipcRenderer.invoke(IPC_CHANNELS.BACKUP_CREATE),
  listBackups: () =>
    ipcRenderer.invoke(IPC_CHANNELS.BACKUP_LIST),
  restoreBackup: (filename) =>
    ipcRenderer.invoke(IPC_CHANNELS.BACKUP_RESTORE, filename),

  // 提醒事件监听
  snoozeReminder: () =>
    ipcRenderer.invoke(IPC_CHANNELS.REMINDER_SNOOZE),
  onReminderTriggered: (callback) => {
    const handler = () => callback()
    ipcRenderer.on(IPC_CHANNELS.REMINDER_TRIGGERED, handler)
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.REMINDER_TRIGGERED, handler)
    }
  },

  // 久坐提醒事件监听
  snoozeSedentary: () =>
    ipcRenderer.invoke(IPC_CHANNELS.SEDENTARY_SNOOZE),
  onSedentaryTriggered: (callback) => {
    const handler = () => callback()
    ipcRenderer.on(IPC_CHANNELS.SEDENTARY_TRIGGERED, handler)
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.SEDENTARY_TRIGGERED, handler)
    }
  },

  // 窗口固定
  togglePin: () =>
    ipcRenderer.invoke(IPC_CHANNELS.WINDOW_PIN_TOGGLE),
  getPinState: () =>
    ipcRenderer.invoke(IPC_CHANNELS.WINDOW_PIN_STATE),

  // 窗口控制
  checkEdgeFocus: () =>
    ipcRenderer.invoke(IPC_CHANNELS.WINDOW_IS_EDGE_FOCUS),
  windowMinimize: () =>
    ipcRenderer.send(IPC_CHANNELS.WINDOW_MINIMIZE),
  windowMaximize: () =>
    ipcRenderer.send(IPC_CHANNELS.WINDOW_MAXIMIZE),
  windowClose: () =>
    ipcRenderer.send(IPC_CHANNELS.WINDOW_CLOSE)
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)
