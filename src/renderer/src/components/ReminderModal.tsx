import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Droplets, AlarmClock, PersonStanding } from "lucide-react";
import { useWaterStore } from "../stores/waterStore";

export default function ReminderModal() {
  const [visible, setVisible] = useState(false);
  const [sedentaryVisible, setSedentaryVisible] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const { addWater, todayStats, fetchTodayData } = useWaterStore();

  const progress = todayStats ? todayStats.achievement_rate : 0;
  const currentMl = todayStats ? todayStats.total_ml : 0;
  const goalMl = todayStats ? todayStats.goal_ml : 2000;

  useEffect(() => {
    if (visible) fetchTodayData();
  }, [visible, fetchTodayData]);

  // 喝水提醒监听
  useEffect(() => {
    const unsubscribe = window.electronAPI.onReminderTriggered(() => {
      setVisible(true);
      setSedentaryVisible(false); // 喝水提示优先级更高，直接关闭久坐提示
      setCustomAmount("");
    });
    return unsubscribe;
  }, []);

  const visibleRef = useRef(visible);
  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  // 久坐提醒监听
  useEffect(() => {
    const unsubscribe = window.electronAPI.onSedentaryTriggered(() => {
      if (!visibleRef.current) {
        setSedentaryVisible(true);
      }
    });
    return unsubscribe;
  }, []);

  const handleDrink = async (amount: number) => {
    if (amount > 0) {
      await addWater(amount);
      setVisible(false);
      setCustomAmount("");
    }
  };

  const handleSnooze = async () => {
    await window.electronAPI.snoozeReminder();
    setVisible(false);
    setCustomAmount("");
  };

  const handleDismiss = () => {
    setVisible(false);
    setCustomAmount("");
  };

  const handleSedentarySnooze = async () => {
    await window.electronAPI.snoozeSedentary();
    setSedentaryVisible(false);
  };

  const handleSedentaryDismiss = () => {
    setSedentaryVisible(false);
  };

  return (
    <AnimatePresence>
      {/* 喝水提醒弹窗 */}
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-3xl p-6 shadow-2xl max-w-sm w-full mx-4"
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 20 }}
          >
            <div className="text-center">
              <motion.div
                className="flex justify-center mb-3"
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                <Droplets size={40} className="text-primary" />
              </motion.div>
              <h2 className="text-xl font-bold text-text-primary mb-1">
                该喝水啦！
              </h2>
              <p className="text-text-secondary text-xs mb-4">
                保持充足的水分摄入，让身体更健康~
              </p>
            </div>

            {/* 当天喝水量进度条 */}
            <div className="mb-5">
              <div className="flex justify-between text-xs text-text-secondary mb-1.5 font-medium px-1">
                <span>
                  今日进度:{" "}
                  <strong className="text-primary">{currentMl}</strong>ml
                </span>
                <span>目标: {goalMl}ml</span>
              </div>
              <div className="relative h-2.5 w-full bg-gray-100 rounded-full overflow-hidden shadow-inner flex">
                <motion.div
                  className="relative h-full rounded-full overflow-hidden"
                  initial={{ width: "0%" }}
                  animate={{ width: `${Math.min(progress * 100, 100)}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                >
                  <div
                    className="absolute left-0 top-0 bottom-0 w-[336px]"
                    style={{
                      background:
                        "linear-gradient(90deg, #ef4444 0%, #f97316 33%, #eab308 66%, #22c55e 100%)",
                    }}
                  />
                </motion.div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex gap-1.5">
                {[
                  {
                    amount: 50,
                    gradient: "linear-gradient(135deg, #60A5FA, #93C5FD)",
                    shadow: "rgba(96, 165, 250, 0.4)",
                  },
                  {
                    amount: 100,
                    gradient: "linear-gradient(135deg, #3B82F6, #60A5FA)",
                    shadow: "rgba(59, 130, 246, 0.4)",
                  },
                  {
                    amount: 200,
                    gradient: "linear-gradient(135deg, #06B6D4, #22D3EE)",
                    shadow: "rgba(6, 182, 212, 0.4)",
                  },
                ].map(({ amount, gradient, shadow }) => (
                  <motion.button
                    key={amount}
                    onClick={() => handleDrink(amount)}
                    className="flex-1 relative overflow-hidden flex flex-col items-center justify-center py-1.5 rounded-xl text-white shadow-md cursor-pointer whitespace-nowrap"
                    style={{ background: gradient }}
                    whileHover={{
                      scale: 1.05,
                      boxShadow: `0 6px 20px ${shadow}`,
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span className="text-base font-bold">{amount}</span>
                    <span className="text-xs opacity-90 font-medium">ml</span>
                  </motion.button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="自定容量(ml)"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="flex-1 py-2 px-4 rounded-xl border-2 border-primary/20 outline-none focus:border-primary/50 text-text-primary text-center text-sm"
                  onKeyDown={(e) =>
                    e.key === "Enter" && handleDrink(Number(customAmount))
                  }
                />
                <motion.button
                  onClick={() => handleDrink(Number(customAmount))}
                  disabled={!customAmount || Number(customAmount) <= 0}
                  className="py-1.5 px-4 rounded-xl text-white font-semibold cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    background: "linear-gradient(135deg, #3B82F6, #06B6D4)",
                  }}
                  whileHover={{
                    scale: customAmount && Number(customAmount) > 0 ? 1.05 : 1,
                  }}
                  whileTap={{
                    scale: customAmount && Number(customAmount) > 0 ? 0.95 : 1,
                  }}
                >
                  确认
                </motion.button>
              </div>

              <div className="w-full h-[1px] bg-gray-100 my-1"></div>

              <div className="flex gap-2">
                <motion.button
                  onClick={handleSnooze}
                  className="flex-1 py-3 rounded-2xl text-primary font-semibold border-2 border-primary/20 bg-primary/5 cursor-pointer text-sm flex items-center justify-center gap-1.5"
                  whileHover={{
                    scale: 1.05,
                    backgroundColor: "rgba(59, 130, 246, 0.1)",
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <AlarmClock size={16} /> 5分钟后
                </motion.button>

                <motion.button
                  onClick={handleDismiss}
                  className="flex-1 py-3 rounded-2xl text-[#F97316] font-semibold border-2 border-[#F97316]/30 bg-[#FFF7ED] cursor-pointer text-sm flex items-center justify-center gap-1.5"
                  whileHover={{
                    scale: 1.05,
                    backgroundColor: "#FFEDD5",
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  忽略提醒
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* 久坐提醒弹窗 */}
      {sedentaryVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-3xl p-6 shadow-2xl max-w-sm w-full mx-4"
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 20 }}
          >
            <div className="text-center">
              <motion.div
                className="flex justify-center mb-3"
                animate={{ y: [0, -6, 0], rotate: [0, 5, -5, 0] }}
                transition={{ repeat: Infinity, duration: 2.5 }}
              >
                <PersonStanding size={40} className="text-emerald-500" />
              </motion.div>
              <h2 className="text-xl font-bold text-text-primary mb-1">
                该起来活动一下了！
              </h2>
              <p className="text-text-secondary text-xs mb-4">
                久坐不利于健康，站起来走走吧~
              </p>
            </div>

            <div className="flex gap-2">
              <motion.button
                onClick={handleSedentaryDismiss}
                className="flex-1 py-3 rounded-2xl text-white font-semibold cursor-pointer text-sm flex items-center justify-center gap-1.5"
                style={{
                  background: "linear-gradient(135deg, #22c55e, #10b981)",
                }}
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 6px 20px rgba(34, 197, 94, 0.4)",
                }}
                whileTap={{ scale: 0.95 }}
              >
                知道了
              </motion.button>

              <motion.button
                onClick={handleSedentarySnooze}
                className="flex-1 py-3 rounded-2xl text-emerald-600 font-semibold border-2 border-emerald-200 bg-emerald-50 cursor-pointer text-sm flex items-center justify-center gap-1.5"
                whileHover={{
                  scale: 1.05,
                  backgroundColor: "rgba(16, 185, 129, 0.15)",
                }}
                whileTap={{ scale: 0.95 }}
              >
                <AlarmClock size={16} /> 10分钟后
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
