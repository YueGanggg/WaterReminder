import { getDatabase, saveDatabase } from '../database'
import { DEFAULT_SETTINGS } from '../../shared/constants'
import type { Settings } from '../../shared/types'

export class SettingsService {
  getSettings(): Settings {
    const db = getDatabase()
    const result = db.exec('SELECT key, value FROM settings')

    const settings: Record<string, string> = {}
    if (result.length > 0) {
      for (const row of result[0].values) {
        settings[row[0] as string] = row[1] as string
      }
    }

    return {
      dailyGoalMl: settings.dailyGoalMl ? parseInt(settings.dailyGoalMl, 10) : DEFAULT_SETTINGS.dailyGoalMl,
      reminderIntervalMin: settings.reminderIntervalMin ? parseInt(settings.reminderIntervalMin, 10) : DEFAULT_SETTINGS.reminderIntervalMin,
      workHoursStart: settings.workHoursStart || DEFAULT_SETTINGS.workHoursStart,
      workHoursEnd: settings.workHoursEnd || DEFAULT_SETTINGS.workHoursEnd,

      reminderEnabled: settings.reminderEnabled ? settings.reminderEnabled === 'true' : DEFAULT_SETTINGS.reminderEnabled,
      soundEnabled: settings.soundEnabled ? settings.soundEnabled === 'true' : DEFAULT_SETTINGS.soundEnabled,

      sedentaryEnabled: settings.sedentaryEnabled ? settings.sedentaryEnabled === 'true' : DEFAULT_SETTINGS.sedentaryEnabled,
      sedentaryIntervalMin: settings.sedentaryIntervalMin ? parseInt(settings.sedentaryIntervalMin, 10) : DEFAULT_SETTINGS.sedentaryIntervalMin
    }
  }

  updateSettings(partial: Partial<Settings>): void {
    const db = getDatabase()

    for (const [key, value] of Object.entries(partial)) {
      db.run(`
        INSERT INTO settings (key, value, updated_at)
        VALUES (?, ?, datetime('now', 'localtime'))
        ON CONFLICT(key) DO UPDATE SET
          value = excluded.value,
          updated_at = excluded.updated_at
      `, [key, String(value)])
    }

    saveDatabase()
  }
}
