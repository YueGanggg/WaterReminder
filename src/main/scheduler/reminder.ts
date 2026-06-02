import { Notification, BrowserWindow } from 'electron'
import { SettingsService } from '../services/settings'
import { IPC_CHANNELS } from '../../shared/constants'
import { startTrayFlash } from '../trayManager'

let reminderTimer: ReturnType<typeof setInterval> | null = null
let snoozeTimer: ReturnType<typeof setTimeout> | null = null
const settingsService = new SettingsService()

function isInWorkHours(): boolean {
  const settings = settingsService.getSettings()
  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  return currentTime >= settings.workHoursStart && currentTime <= settings.workHoursEnd
}

function sendReminder(): void {
  const settings = settingsService.getSettings()

  if (!settings.reminderEnabled) return
  if (!isInWorkHours()) return

  // 发送系统通知
  if (Notification.isSupported()) {
    const notification = new Notification({
      title: '💧 该喝水了！',
      body: '保持健康，来杯水吧~',
      silent: !settings.soundEnabled
    })
    notification.show()
  }

  // 通知渲染进程显示弹窗，并闪烁任务栏图标
  const windows = BrowserWindow.getAllWindows()
  for (const win of windows) {
    win.webContents.send(IPC_CHANNELS.REMINDER_TRIGGERED)
    // 如果窗口不在前台，闪烁任务栏图标和托盘图标
    if (!win.isFocused() || win.isMinimized() || !win.isVisible()) {
      win.flashFrame(true)
      startTrayFlash()
    }
  }
}

export function startReminder(): void {
  stopReminder()

  const settings = settingsService.getSettings()
  const intervalMs = settings.reminderIntervalMin * 60 * 1000

  reminderTimer = setInterval(() => {
    sendReminder()
  }, intervalMs)
}

export function stopReminder(): void {
  if (reminderTimer) {
    clearInterval(reminderTimer)
    reminderTimer = null
  }
  if (snoozeTimer) {
    clearTimeout(snoozeTimer)
    snoozeTimer = null
  }
}

export function snoozeReminder(delayMinutes: number = 5): void {
  if (snoozeTimer) clearTimeout(snoozeTimer)
  snoozeTimer = setTimeout(() => {
    sendReminder()
  }, delayMinutes * 60 * 1000)
}

export function restartReminder(): void {
  startReminder()
}
