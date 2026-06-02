import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PartyPopper, Droplets } from "lucide-react";
import { useWaterStore } from "../stores/waterStore";
import ProgressRing from "../components/ProgressRing";
import WaterButton from "../components/WaterButton";

export default function Home() {
  const { todayStats, todayRecords, fetchTodayData, deleteRecord } =
    useWaterStore();

  useEffect(() => {
    fetchTodayData();
  }, [fetchTodayData]);

  const stats = todayStats;
  const progress = stats ? stats.achievement_rate : 0;
  const currentMl = stats ? stats.total_ml : 0;
  const goalMl = stats ? stats.goal_ml : 2000;
  const remaining = Math.max(goalMl - currentMl, 0);

  return (
    <div className="flex-1 overflow-y-auto p-4 pb-20">
      {/* 标题 */}
      <div className="text-center mb-6 flex items-center justify-center gap-2">
        <Droplets size={24} className="text-primary" />
        <h1 className="text-xl font-bold text-text-primary">今日喝水进度</h1>
      </div>

      {/* 进度环 */}
      <div className="flex justify-center mb-4">
        <ProgressRing
          progress={progress}
          currentMl={currentMl}
          goalMl={goalMl}
        />
      </div>

      {/* 目标/剩余信息 */}
      <div className="flex justify-center gap-8 mb-6 text-sm">
        <div className="text-center">
          <span className="text-text-secondary">目标</span>
          <p className="font-bold text-primary text-lg">{goalMl}ml</p>
        </div>
        <div className="w-px bg-gray-200" />
        <div className="text-center">
          <span className="text-text-secondary">剩余</span>
          <p
            className="font-bold text-lg"
            style={{ color: remaining === 0 ? "#10B981" : "#F59E0B" }}
          >
            {remaining}ml
          </p>
        </div>
      </div>

      {/* 达标提示 */}
      <AnimatePresence>
        {stats?.achieved && (
          <motion.div
            className="text-center mb-4 py-2 px-4 rounded-2xl bg-success/10 text-success font-semibold text-sm"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <PartyPopper size={16} className="inline mr-1 mb-0.5" />{" "}
            今日目标已达成！
          </motion.div>
        )}
      </AnimatePresence>

      {/* 快捷喝水按钮 */}
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-text-secondary mb-3 text-center">
          快捷喝水
        </h2>
        <WaterButton />
      </div>

      {/* 今日记录 */}
      <div>
        <h2 className="text-sm font-semibold text-text-secondary mb-3">
          今日记录 ({todayRecords.length} 条)
        </h2>

        {todayRecords.length === 0 ? (
          <div className="text-center text-text-secondary py-8 text-sm">
            还没有喝水记录，快来喝一杯吧～
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {todayRecords.map((record) => (
                <motion.div
                  key={record.id}
                  className="flex items-center justify-between bg-white rounded-2xl px-4 py-3 shadow-sm"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  layout
                >
                  <div className="flex items-center gap-3">
                    <Droplets size={20} className="text-primary" />
                    <div>
                      <span className="font-semibold text-sm">
                        {record.amount_ml}ml
                      </span>
                      <span className="text-xs text-text-secondary ml-2">
                        {record.source === "reminder" ? "(提醒)" : ""}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-text-secondary">
                      {record.time.substring(0, 5)}
                    </span>
                    <motion.button
                      onClick={() => deleteRecord(record.id)}
                      className="text-gray-400 hover:text-danger text-lg cursor-pointer"
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.8 }}
                    >
                      ×
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
