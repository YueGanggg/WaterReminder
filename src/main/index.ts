import { app, BrowserWindow, nativeImage } from 'electron'
import path from 'path'
import { initDatabase, closeDatabase } from './database'
import { registerIpcHandlers } from './ipc/handlers'
import { startReminder, stopReminder } from './scheduler/reminder'
import { startSedentaryReminder, stopSedentaryReminder } from './scheduler/sedentary'
import { createBackup } from './database/backup'
import { createTray, stopTrayFlash } from './trayManager'

let mainWindow: BrowserWindow | null = null

// 单实例锁
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
    }
  })

  app.whenReady().then(async () => {
    // 初始化数据库
    await initDatabase()

    // 注册 IPC 处理器
    registerIpcHandlers()

    // 创建主窗口
    createWindow()

    // 创建系统托盘
    createTray(mainWindow, () => {
      app.isQuitting = true
      app.quit()
    })

    // 启动提醒调度器
    startReminder()

    // 启动久坐提醒调度器
    startSedentaryReminder()

    // 启动时备份
    try {
      createBackup()
    } catch (e) {
      console.error('Startup backup failed:', e)
    }
  })
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 700,
    minWidth: 380,
    minHeight: 600,
    resizable: true,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    title: 'WaterReminder',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      sandbox: false
    },
    icon: path.join(__dirname, '../../resources/icon.png')
  })

  // 开发环境加载 dev server，生产环境加载打包文件
  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }

  // 获得焦点时停止任务栏闪烁和托盘闪烁
  mainWindow.on('focus', () => {
    mainWindow?.flashFrame(false)
    stopTrayFlash()
  })

  // 关闭时隐藏到托盘而不是退出
  mainWindow.on('close', (event: any) => {
    if (!app.isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
    }
  })
}

// 应用退出时清理
app.on('before-quit', () => {
  stopReminder()
  stopSedentaryReminder()
  try {
    createBackup()
  } catch (e) {
    console.error('Exit backup failed:', e)
  }
  closeDatabase()
})

app.on('window-all-closed', () => {
  // Windows: 不退出，保持托盘运行
})

// 声明 app.isQuitting 类型
declare module 'electron' {
  interface App {
    isQuitting: boolean
  }
}

app.isQuitting = false
