import { getDatabase } from '../database'
import { WaterService } from './water'
import type { WeeklyStats, MonthlyStats, DailyStats } from '../../shared/types'
import { format, subDays, startOfWeek, endOfWeek, getDaysInMonth, parseISO } from 'date-fns'

export class StatsService {
  private waterService = new WaterService()

  getWeeklyStats(startDate: string): WeeklyStats {
    const start = parseISO(startDate)
    const weekStart = startOfWeek(start, { weekStartsOn: 1 }) // 周一开始
    const weekEnd = endOfWeek(start, { weekStartsOn: 1 })

    const days: DailyStats[] = []
    let totalMl = 0
    let totalGoalMl = 0
    let achievedDays = 0

    for (let i = 0; i < 7; i++) {
      const date = format(subDays(weekEnd, 6 - i), 'yyyy-MM-dd')
      const dayStats = this.waterService.getDailyStatsForDate(date)
      days.push(dayStats)
      totalMl += dayStats.total_ml
      totalGoalMl += dayStats.goal_ml || 2000
      if (dayStats.achieved) achievedDays++
    }

    // 计算真实的进度完成率：总摄入量 / (天数 * 每日目标) 或 每日率的平均
    // 为避免不同天目标不同，直接用 总摄入 / (总目标)
    const validGoal = totalGoalMl > 0 ? totalGoalMl : 2000 * 7
    const achievementRate = Math.min(totalMl / validGoal, 1)

    console.log(`[DEBUG Weekly] start=${startDate}, totalMl=${totalMl}, totalGoalMl=${totalGoalMl}, validGoal=${validGoal}, rate=${achievementRate}`)

    return {
      startDate: format(weekStart, 'yyyy-MM-dd'),
      endDate: format(weekEnd, 'yyyy-MM-dd'),
      days,
      totalMl,
      avgMl: Math.round(totalMl / 7),
      achievedDays,
      achievementRate
    }
  }

  getMonthlyStats(yearMonth: string): MonthlyStats {
    // yearMonth 格式: "2026-03"
    const [year, month] = yearMonth.split('-').map(Number)
    const daysInMonth = getDaysInMonth(new Date(year, month - 1))

    const days: DailyStats[] = []
    let totalMl = 0
    let achievedDays = 0
    let totalGoalMl = 0

    for (let day = 1; day <= daysInMonth; day++) {
      const date = `${yearMonth}-${String(day).padStart(2, '0')}`
      const dayStats = this.waterService.getDailyStatsForDate(date)
      days.push(dayStats)
      // 计算累积天数时，只需要算到今天为止的，以此来正确反馈当月的平均达标度
      totalMl += dayStats.total_ml
      if (dayStats.achieved) achievedDays++
    }

    // 计算到今天为止的天数（用于平均值）
    const today = new Date()
    const daysElapsed = today.getFullYear() === year && today.getMonth() + 1 === month
      ? Math.max(today.getDate(), 1)
      : daysInMonth

    // 计算 elapsed 期间的有效目标总和
    for (let day = 0; day < daysElapsed; day++) {
      totalGoalMl += days[day].goal_ml || 2000
    }

    const validGoal = totalGoalMl > 0 ? totalGoalMl : 2000 * daysElapsed
    const achievementRate = Math.min(totalMl / validGoal, 1)

    console.log(`[DEBUG Monthly] yearMonth=${yearMonth}, daysElapsed=${daysElapsed}, totalMl=${totalMl}, totalGoalMl=${totalGoalMl}, validGoal=${validGoal}, rate=${achievementRate}`)

    return {
      yearMonth,
      days,
      totalMl,
      avgMl: Math.round(totalMl / daysElapsed),
      achievedDays,
      achievementRate
    }
  }
}
