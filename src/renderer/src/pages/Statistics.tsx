import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  format,
  startOfWeek,
  subMonths,
  addMonths,
  subDays,
  addDays,
  subWeeks,
  addWeeks,
} from "date-fns";
import { zhCN } from "date-fns/locale";
import {
  Droplets,
  BarChart3,
  Target,
  GlassWater,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type {
  WeeklyStats,
  MonthlyStats,
  DailyStats,
} from "../../../shared/types";

type ViewMode = "day" | "week" | "month";

const DAY_NAMES = ["一", "二", "三", "四", "五", "六", "日"];

export default function Statistics() {
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats | null>(null);
  const [dailyStats, setDailyStats] = useState<DailyStats | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [chartHeight, setChartHeight] = useState(200);

  useEffect(() => {
    loadData();
  }, [viewMode, currentDate]);

  useEffect(() => {
    const updateHeight = () => {
      // 页面总高度 - 各固定元素高度
      // 标题栏(32) + 标题(32+8) + tabs(36+8) + 日期导航(36+8) + 统计卡片(80+8) + 底部导航栏(46) + 页面padding(16+54) + 图表内边距(24)
      const fixedHeight = 32 + 8 + 36 + 8 + 36 + 8 + 80 + 8 + 46 + 16 + 54 + 24; // = 356
      const h = Math.max(window.innerHeight - fixedHeight, 120);
      setChartHeight(h);
    };
    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, []);

  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const loadData = async () => {
    try {
      switch (viewMode) {
        case "day": {
          const stats = await window.electronAPI.getDailyStats(
            format(currentDate, "yyyy-MM-dd")
          );
          setDailyStats(stats);
          break;
        }
        case "week": {
          const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
          const stats = await window.electronAPI.getWeeklyStats(
            format(weekStart, "yyyy-MM-dd")
          );
          setWeeklyStats(stats);
          break;
        }
        case "month": {
          const stats = await window.electronAPI.getMonthlyStats(
            format(currentDate, "yyyy-MM")
          );
          setMonthlyStats(stats);
          break;
        }
      }
    } catch (error) {
      console.error("Failed to load stats:", error);
    }
  };

  const navigatePrev = () => {
    switch (viewMode) {
      case "day":
        setCurrentDate(subDays(currentDate, 1));
        break;
      case "week":
        setCurrentDate(subWeeks(currentDate, 1));
        break;
      case "month":
        setCurrentDate(subMonths(currentDate, 1));
        break;
    }
  };

  const navigateNext = () => {
    let next: Date;
    switch (viewMode) {
      case "day":
        next = addDays(currentDate, 1);
        break;
      case "week":
        next = addWeeks(currentDate, 1);
        break;
      case "month":
        next = addMonths(currentDate, 1);
        break;
    }
    if (next <= today) setCurrentDate(next);
  };

  const canGoNext = (() => {
    switch (viewMode) {
      case "day":
        return addDays(currentDate, 1) <= today;
      case "week":
        return addWeeks(currentDate, 1) <= today;
      case "month":
        return addMonths(currentDate, 1) <= today;
    }
  })();

  const getDateLabel = () => {
    switch (viewMode) {
      case "day":
        return format(currentDate, "yyyy年MM月dd日", { locale: zhCN });
      case "week": {
        const ws = startOfWeek(currentDate, { weekStartsOn: 1 });
        const we = addDays(ws, 6);
        return `${format(ws, "MM/dd")} ~ ${format(we, "MM/dd")}`;
      }
      case "month":
        return format(currentDate, "yyyy年MM月", { locale: zhCN });
    }
  };

  const renderDateNav = () => (
    <div className="flex items-center justify-between mb-2 bg-white rounded-xl px-3 py-1.5 shadow-sm">
      <motion.button
        onClick={navigatePrev}
        className="p-1 rounded-lg hover:bg-gray-100 cursor-pointer"
        whileTap={{ scale: 0.9 }}
      >
        <ChevronLeft size={20} className="text-text-secondary" />
      </motion.button>
      <span className="text-sm font-semibold text-text-primary">
        {getDateLabel()}
      </span>
      <motion.button
        onClick={navigateNext}
        className="p-1 rounded-lg hover:bg-gray-100 cursor-pointer"
        whileTap={{ scale: 0.9 }}
      >
        <ChevronRight
          size={20}
          className={canGoNext ? "text-text-secondary" : "text-gray-300"}
        />
      </motion.button>
    </div>
  );

  const renderWeekChart = () => {
    if (!weeklyStats) return null;
    const chartData = weeklyStats.days.map((day, i) => ({
      name: `周${DAY_NAMES[i]}`,
      amount: day.total_ml,
      achieved: day.achieved,
    }));
    return (
      <div className="bg-white rounded-2xl p-3 shadow-sm">
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart data={chartData} barCategoryGap="20%">
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#F3F4F6"
            />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "none",
                boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
              }}
              formatter={(value: number) => [`${value}ml`, "饮水量"]}
            />
            <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.achieved ? "#10B981" : "#F59E0B"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const renderMonthChart = () => {
    if (!monthlyStats) return null;
    const chartData = monthlyStats.days.map((day) => ({
      name: day.date.substring(8),
      amount: day.total_ml,
      achieved: day.achieved,
    }));
    return (
      <div className="bg-white rounded-2xl p-3 shadow-sm">
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart data={chartData} barCategoryGap="5%">
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#F3F4F6"
            />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 9 }}
              axisLine={false}
              tickLine={false}
              interval={2}
            />
            <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "none",
                boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
              }}
              formatter={(value: number) => [`${value}ml`, "饮水量"]}
            />
            <Bar dataKey="amount" radius={[3, 3, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.achieved ? "#10B981" : "#F59E0B"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const renderDayView = () => {
    if (!dailyStats) return null;
    const hourlyData: Record<number, number> = {};
    for (const record of dailyStats.records) {
      const hour = parseInt(record.time.substring(0, 2), 10);
      hourlyData[hour] = (hourlyData[hour] || 0) + record.amount_ml;
    }
    const chartData = Array.from({ length: 24 }, (_, i) => ({
      name: `${String(i).padStart(2, "0")}:00`,
      amount: hourlyData[i] || 0,
    })).filter(
      (d) => d.amount > 0 || (parseInt(d.name) >= 6 && parseInt(d.name) <= 23)
    );

    return (
      <div className="bg-white rounded-2xl p-3 shadow-sm">
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart data={chartData} barCategoryGap="15%">
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#F3F4F6"
            />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval={1}
            />
            <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "none",
                boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
              }}
              formatter={(value: number) => [`${value}ml`, "饮水量"]}
            />
            <Bar dataKey="amount" fill="#3B82F6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const getStatCards = () => {
    switch (viewMode) {
      case "day":
        return dailyStats
          ? [
              {
                label: "总量",
                value: `${dailyStats.total_ml}ml`,
                icon: <Droplets size={22} className="text-primary" />,
              },
              {
                label: "杯数",
                value: `${dailyStats.cup_count}杯`,
                icon: <GlassWater size={22} className="text-cyan-500" />,
              },
              {
                label: "达标率",
                value: `${(
                  (dailyStats.total_ml / (dailyStats.goal_ml || 2000)) *
                  100
                ).toFixed(2)}%`,
                icon: <Target size={22} className="text-amber-500" />,
              },
            ]
          : [];
      case "week":
        return weeklyStats
          ? [
              {
                label: "总量",
                value: `${weeklyStats.totalMl}ml`,
                icon: <Droplets size={22} className="text-primary" />,
              },
              {
                label: "日均",
                value: `${weeklyStats.avgMl}ml`,
                icon: <BarChart3 size={22} className="text-cyan-500" />,
              },
              {
                label: "达标率",
                value: `${(weeklyStats.achievementRate * 100).toFixed(2)}%`,
                icon: <Target size={22} className="text-amber-500" />,
              },
            ]
          : [];
      case "month":
        return monthlyStats
          ? [
              {
                label: "总量",
                value: `${monthlyStats.totalMl}ml`,
                icon: <Droplets size={22} className="text-primary" />,
              },
              {
                label: "日均",
                value: `${monthlyStats.avgMl}ml`,
                icon: <BarChart3 size={22} className="text-cyan-500" />,
              },
              {
                label: "达标率",
                value: `${(monthlyStats.achievementRate * 100).toFixed(2)}%`,
                icon: <Target size={22} className="text-amber-500" />,
              },
            ]
          : [];
      default:
        return [];
    }
  };

  const statCards = getStatCards();

  return (
    <div className="flex-1 flex flex-col p-4 pb-[54px] overflow-hidden">
      <h1 className="text-lg font-bold text-text-primary mb-2 flex items-center gap-2">
        <BarChart3 size={20} className="text-primary" /> 喝水统计
      </h1>

      {/* 切换标签 */}
      <div className="grid grid-cols-3 gap-2 mb-2">
        {(["day", "week", "month"] as ViewMode[]).map((mode) => (
          <motion.button
            key={mode}
            onClick={() => {
              setViewMode(mode);
              setCurrentDate(new Date());
            }}
            className={`py-2 rounded-xl text-sm font-semibold cursor-pointer transition-colors
              ${
                viewMode === mode
                  ? "bg-primary text-white shadow-md"
                  : "bg-white text-text-secondary hover:bg-gray-100"
              }`}
            whileTap={{ scale: 0.95 }}
          >
            {mode === "day" ? "日" : mode === "week" ? "周" : "月"}
          </motion.button>
        ))}
      </div>

      {renderDateNav()}

      {/* 图表 - 高度 = 页面高度 - 标题(36) - tabs(44) - dateNav(40) - statCards(90) - bottomNav(56) - padding/gaps(60) */}
      <div>
        {viewMode === "day" && renderDayView()}
        {viewMode === "week" && renderWeekChart()}
        {viewMode === "month" && renderMonthChart()}
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-2 pt-2 shrink-0">
        {statCards.map((card, i) => (
          <motion.div
            key={`${viewMode}-${card.label}`}
            className="bg-white rounded-2xl p-2 text-center shadow-sm"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="mb-1 flex justify-center">{card.icon}</div>
            <div className="text-base font-bold text-primary">{card.value}</div>
            <div className="text-xs text-text-secondary">{card.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
