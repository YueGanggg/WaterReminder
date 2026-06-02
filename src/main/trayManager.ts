import { Tray, Menu, nativeImage, BrowserWindow } from 'electron'
import path from 'path'

let tray: Tray | null = null
let trayFlashTimer: ReturnType<typeof setInterval> | null = null
let trayIconNormal: ReturnType<typeof nativeImage.createFromPath> | null = null
let trayIconEmpty: ReturnType<typeof nativeImage.createFromDataURL> | null = null
let trayFlashing = false

export function createTray(
  mainWindow: BrowserWindow | null,
  onQuit: () => void
): void {
  const iconPath = path.join(__dirname, '../../resources/icon.png')
  trayIconNormal = nativeImage.createFromPath(iconPath)
  // 创建一个 16x16 透明图标用于闪烁
  trayIconEmpty = nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAADklEQVQ4jWNgGAWDEwAAAhAAASMnGWEAAAAASUVORK5CYII='
  )

  tray = new Tray(trayIconNormal)
  tray.setToolTip('WaterReminder - 喝水提醒')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示主窗口',
      click: () => {
        stopTrayFlash()
        mainWindow?.show()
        mainWindow?.focus()
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: onQuit
    }
  ])

  tray.setContextMenu(contextMenu)

  tray.on('click', () => {
    stopTrayFlash()
    mainWindow?.show()
    mainWindow?.focus()
  })
}

export function startTrayFlash(): void {
  if (trayFlashing || !tray || !trayIconNormal || !trayIconEmpty) return
  trayFlashing = true
  let toggle = false
  trayFlashTimer = setInterval(() => {
    if (!tray) return
    toggle = !toggle
    tray.setImage(toggle ? trayIconEmpty : trayIconNormal)
  }, 500)
}

export function stopTrayFlash(): void {
  if (trayFlashTimer) {
    clearInterval(trayFlashTimer)
    trayFlashTimer = null
  }
  trayFlashing = false
  if (tray && trayIconNormal) {
    tray.setImage(trayIconNormal)
  }
}
