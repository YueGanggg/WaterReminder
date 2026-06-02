import { getDatabase, saveDatabase } from '../database'
import { DEFAULT_SETTINGS } from '../../shared/constants'
import type { WaterRecord, DailyStats, Settings } from '../../shared/types'
import { format } from 'date-fns'

export class WaterService {
  private getGoal(): number {
    const db = getDatabase()
    const row = db.exec("SELECT value FROM settings WHERE key = 'dailyGoalMl'")
    if (row.length > 0 && row[0].values.length > 0) {
      return parseInt(row[0].values[0][0] as string, 10)
    }
    return DEFAULT_SETTINGS.dailyGoalMl
  }

  addRecord(amountMl: number, source: string = 'manual'): WaterRecord {
    const db = getDatabase()
    const now = new Date()
    const date = format(now, 'yyyy-MM-dd')
    const time = format(now, 'HH:mm:ss')

    db.run(
      'INSERT INTO water_records (date, time, amount_ml, source) VALUES (?, ?, ?, ?)',
      [date, time, amountMl, source]
    )

    // 获取刚插入的记录ID
    const result = db.exec('SELECT last_insert_rowid()')
    const id = result[0].values[0][0] as number

    // 更新每日统计
    this.updateDailyStats(date)

    saveDatabase()

    return {
      id,
      date,
      time,
      amount_ml: amountMl,
      source: source as 'manual' | 'reminder',
      created_at: now.toISOString()
    }
  }

  getTodayRecords(): WaterRecord[] {
    const db = getDatabase()
    const today = format(new Date(), 'yyyy-MM-dd')
    const result = db.exec(
      'SELECT id, date, time, amount_ml, source, created_at FROM water_records WHERE date = ? ORDER BY time DESC',
      [today]
    )

    if (result.length === 0) return []

    return result[0].values.map(row => ({
      id: row[0] as number,
      date: row[1] as string,
      time: row[2] as string,
      amount_ml: row[3] as number,
      source: row[4] as 'manual' | 'reminder',
      created_at: row[5] as string
    }))
  }

  deleteRecord(id: number): void {
    const db = getDatabase()

    // 获取记录日期用于更新统计
    const record = db.exec('SELECT date FROM water_records WHERE id = ?', [id])
    if (record.length === 0) return

    const date = record[0].values[0][0] as string
    db.run('DELETE FROM water_records WHERE id = ?', [id])

    this.updateDailyStats(date)
    saveDatabase()
  }

  getTodayStats(): DailyStats {
    const today = format(new Date(), 'yyyy-MM-dd')
    return this.getDailyStatsForDate(today)
  }

  getDailyStatsForDate(date: string): DailyStats {
    const db = getDatabase()
    const goal = this.getGoal()

    // 获取记录
    const recordsResult = db.exec(
      'SELECT id, date, time, amount_ml, source, created_at FROM water_records WHERE date = ? ORDER BY time ASC',
      [date]
    )

    const records: WaterRecord[] = recordsResult.length > 0
      ? recordsResult[0].values.map(row => ({
          id: row[0] as number,
          date: row[1] as string,
          time: row[2] as string,
          amount_ml: row[3] as number,
          source: row[4] as 'manual' | 'reminder',
          created_at: row[5] as string
        }))
      : []

    const totalMl = records.reduce((sum, r) => sum + r.amount_ml, 0)
    const cupCount = records.length
    const achieved = totalMl >= goal
    const achievementRate = Math.min(totalMl / goal, 1)

    return {
      date,
      total_ml: totalMl,
      goal_ml: goal,
      cup_count: cupCount,
      achieved,
      achievement_rate: achievementRate,
      records
    }
  }

  private updateDailyStats(date: string): void {
    const db = getDatabase()
    const goal = this.getGoal()

    const result = db.exec(
      'SELECT COALESCE(SUM(amount_ml), 0) as total, COUNT(*) as count FROM water_records WHERE date = ?',
      [date]
    )

    const totalMl = result[0].values[0][0] as number
    const cupCount = result[0].values[0][1] as number
    const achieved = totalMl >= goal ? 1 : 0
    const achievementRate = Math.min(totalMl / goal, 1)

    // Upsert
    db.run(`
      INSERT INTO daily_stats (date, total_ml, goal_ml, cup_count, achieved, achievement_rate, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
      ON CONFLICT(date) DO UPDATE SET
        total_ml = excluded.total_ml,
        goal_ml = excluded.goal_ml,
        cup_count = excluded.cup_count,
        achieved = excluded.achieved,
        achievement_rate = excluded.achievement_rate,
        updated_at = excluded.updated_at
    `, [date, totalMl, goal, cupCount, achieved, achievementRate])
  }
}
