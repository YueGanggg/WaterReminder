import { Notification, BrowserWindow } from 'electron'
import { SettingsService } from '../services/settings'
import { IPC_CHANNELS } from '../../shared/constants'
import { startTrayFlash } from '../trayManager'

let sedentaryTimer: ReturnType<typeof setInterval> | null = null
let snoozeTimer: ReturnType<typeof setTimeout> | null = null
const settingsService = new SettingsService()

function isInWorkHours(): boolean {
  const settings = settingsService.getSettings()
  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  return currentTime >= settings.workHoursStart && currentTime <= settings.workHoursEnd
}

function sendSedentaryReminder(): void {
  const settings = settingsService.getSettings()

  if (!settings.sedentaryEnabled) return
  if (!isInWorkHours()) return

  // 发送系统通知
  if (Notification.isSupported()) {
    const notification = new Notification({
      title: '🧘 该起来活动一下了！',
      body: '久坐不利于健康，站起来走走吧~',
      silent: !settings.soundEnabled
    })
    notification.show()
  }

  // 通知渲染进程显示弹窗，并闪烁任务栏图标
  const windows = BrowserWindow.getAllWindows()
  for (const win of windows) {
    win.webContents.send(IPC_CHANNELS.SEDENTARY_TRIGGERED)
    // 如果窗口不在前台，闪烁任务栏图标和托盘图标
    if (!win.isFocused() || win.isMinimized() || !win.isVisible()) {
      win.flashFrame(true)
      startTrayFlash()
    }
  }
}

export function startSedentaryReminder(): void {
  stopSedentaryReminder()

  const settings = settingsService.getSettings()
  if (!settings.sedentaryEnabled) return

  const intervalMs = settings.sedentaryIntervalMin * 60 * 1000

  sedentaryTimer = setInterval(() => {
    sendSedentaryReminder()
  }, intervalMs)
}

export function stopSedentaryReminder(): void {
  if (sedentaryTimer) {
    clearInterval(sedentaryTimer)
    sedentaryTimer = null
  }
  if (snoozeTimer) {
    clearTimeout(snoozeTimer)
    snoozeTimer = null
  }
}

export function snoozeSedentaryReminder(delayMinutes: number = 10): void {
  if (snoozeTimer) clearTimeout(snoozeTimer)
  snoozeTimer = setTimeout(() => {
    sendSedentaryReminder()
  }, delayMinutes * 60 * 1000)
}

export function restartSedentaryReminder(): void {
  startSedentaryReminder()
}
