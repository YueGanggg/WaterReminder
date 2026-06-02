import { ipcMain, BrowserWindow, screen } from "electron";
import { WaterService } from "../services/water";
import { StatsService } from "../services/stats";
import { SettingsService } from "../services/settings";
import { createBackup, listBackups, restoreBackup } from "../database/backup";
import { IPC_CHANNELS } from "../../shared/constants";
import { restartReminder, snoozeReminder } from "../scheduler/reminder";
import { restartSedentaryReminder, snoozeSedentaryReminder } from "../scheduler/sedentary";

export function registerIpcHandlers(): void {
  const waterService = new WaterService();
  const statsService = new StatsService();
  const settingsService = new SettingsService();

  // 喝水记录
  ipcMain.handle(
    IPC_CHANNELS.WATER_ADD,
    (_, amount: number, source?: string) => {
      const record = waterService.addRecord(amount, source);
      // 用户主动喝水后重置提醒定时器，避免刚喝完水又很快被提醒
      restartReminder();
      return record;
    }
  );

  ipcMain.handle(IPC_CHANNELS.WATER_TODAY_RECORDS, () => {
    return waterService.getTodayRecords();
  });

  ipcMain.handle(IPC_CHANNELS.WATER_TODAY_STATS, () => {
    return waterService.getTodayStats();
  });

  ipcMain.handle(IPC_CHANNELS.WATER_DELETE, (_, id: number) => {
    return waterService.deleteRecord(id);
  });

  // 统计
  ipcMain.handle(IPC_CHANNELS.STATS_DAILY, (_, date: string) => {
    return waterService.getDailyStatsForDate(date);
  });

  ipcMain.handle(IPC_CHANNELS.STATS_WEEKLY, (_, startDate: string) => {
    return statsService.getWeeklyStats(startDate);
  });

  ipcMain.handle(IPC_CHANNELS.STATS_MONTHLY, (_, yearMonth: string) => {
    return statsService.getMonthlyStats(yearMonth);
  });

  // 设置
  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, () => {
    return settingsService.getSettings();
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SET, (_, settings) => {
    const result = settingsService.updateSettings(settings);
    // 设置变更后重启提醒调度器
    restartReminder();
    restartSedentaryReminder();
    return result;
  });

  // 提醒控制
  ipcMain.handle(IPC_CHANNELS.REMINDER_SNOOZE, () => {
    return snoozeReminder(5);
  });

  // 久坐提醒控制
  ipcMain.handle(IPC_CHANNELS.SEDENTARY_SNOOZE, () => {
    return snoozeSedentaryReminder(10);
  });

  // 备份
  ipcMain.handle(IPC_CHANNELS.BACKUP_CREATE, () => {
    return createBackup();
  });

  ipcMain.handle(IPC_CHANNELS.BACKUP_LIST, () => {
    return listBackups();
  });

  ipcMain.handle(IPC_CHANNELS.BACKUP_RESTORE, (_, filename: string) => {
    return restoreBackup(filename);
  });

  // 窗口固定（迷你模式）
  ipcMain.handle(IPC_CHANNELS.WINDOW_PIN_TOGGLE, (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return false;
    return togglePinMode(win);
  });

  ipcMain.handle(IPC_CHANNELS.WINDOW_PIN_STATE, () => {
    return isPinned;
  });

  // 边缘判定 (用于阻止改变尺寸时无意激活按钮焦点)
  ipcMain.handle(IPC_CHANNELS.WINDOW_IS_EDGE_FOCUS, (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return false;
    const bounds = win.getBounds();
    const cursor = screen.getCursorScreenPoint();
    const EDGE_THICKNESS = 3;

    // 如果鼠标大范围远离窗口（例如通过任务栏点击或Alt+Tab获取焦点），算作正常焦点激活
    const isOverWindow = 
      cursor.x >= bounds.x - 10 && cursor.x <= bounds.x + bounds.width + 10 &&
      cursor.y >= bounds.y - 10 && cursor.y <= bounds.y + bounds.height + 10;
      
    if (!isOverWindow) return false;

    // 仅当鼠标准确停留在窗口自身的极边缘（3像素内）时，才判定为边缘修饰操作
    return (
      cursor.x <= bounds.x + EDGE_THICKNESS ||
      cursor.x >= bounds.x + bounds.width - EDGE_THICKNESS ||
      cursor.y <= bounds.y + EDGE_THICKNESS ||
      cursor.y >= bounds.y + bounds.height - EDGE_THICKNESS
    );
  });

  // 窗口控制（无边框自定义标题栏）
  ipcMain.on(IPC_CHANNELS.WINDOW_MINIMIZE, (event) => {
    BrowserWindow.fromWebContents(event.sender)?.minimize();
  });

  ipcMain.on(IPC_CHANNELS.WINDOW_MAXIMIZE, (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) {
      win.isMaximized() ? win.unmaximize() : win.maximize();
    }
  });

  ipcMain.on(IPC_CHANNELS.WINDOW_CLOSE, (event) => {
    BrowserWindow.fromWebContents(event.sender)?.close();
  });
}

// ---- 迷你模式状态管理 ----
let isPinned = false;
let savedBounds: Electron.Rectangle | null = null;
let miniBounds: Electron.Rectangle | null = null;

function togglePinMode(win: BrowserWindow): boolean {
  isPinned = !isPinned;

  if (isPinned) {
    // 进入迷你模式
    savedBounds = win.getBounds();
    win.setAlwaysOnTop(true, "screen-saver");
    // 顺序很重要：先解除旧的最小尺寸限制，再缩小，最后锁定
    win.setMinimumSize(160, 160); // 设置迷你模式的最小尺寸
    win.setResizable(true); // 允许在迷你模式下调整窗口大小

    if (miniBounds) {
      win.setBounds({ ...miniBounds }); // 恢复上次在这个模式下的坐标和大小
    } else {
      win.setSize(250, 250);
    }
    // 移除 setMaximumSize 和 setResizable(false) 限制以允许放大
  } else {
    // 退出迷你模式
    miniBounds = win.getBounds();
    win.setAlwaysOnTop(false);
    win.setResizable(true);
    win.setMinimumSize(380, 600);
    win.setMaximumSize(0, 0);
    if (savedBounds) {
      win.setBounds(savedBounds);
    }
  }

  return isPinned;
}

export function getIsPinned(): boolean {
  return isPinned;
}
