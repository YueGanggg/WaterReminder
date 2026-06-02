import type { Settings } from './types'

export const DEFAULT_SETTINGS: Settings = {
  dailyGoalMl: 2000,
  reminderIntervalMin: 30,
  workHoursStart: '08:00',
  workHoursEnd: '22:00',

  reminderEnabled: true,
  soundEnabled: true,

  sedentaryEnabled: true,
  sedentaryIntervalMin: 60
}

export const QUICK_AMOUNTS = [250, 500] as const

export const IPC_CHANNELS = {
  WATER_ADD: 'water:add',
  WATER_TODAY_RECORDS: 'water:today-records',
  WATER_TODAY_STATS: 'water:today-stats',
  WATER_DELETE: 'water:delete',
  STATS_DAILY: 'stats:daily',
  STATS_WEEKLY: 'stats:weekly',
  STATS_MONTHLY: 'stats:monthly',
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set',
  BACKUP_CREATE: 'backup:create',
  BACKUP_LIST: 'backup:list',
  BACKUP_RESTORE: 'backup:restore',
  REMINDER_TRIGGERED: 'reminder:triggered',
  REMINDER_RESTART: 'reminder:restart',
  REMINDER_SNOOZE: 'reminder:snooze',
  WINDOW_PIN_TOGGLE: 'window:pin-toggle',
  WINDOW_PIN_STATE: 'window:pin-state',
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_MAXIMIZE: 'window:maximize',
  WINDOW_CLOSE: 'window:close',
  WINDOW_IS_EDGE_FOCUS: 'window:is-edge-focus',
  SEDENTARY_TRIGGERED: 'sedentary:triggered',
  SEDENTARY_SNOOZE: 'sedentary:snooze'
} as const
