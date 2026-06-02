import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PinOff, PersonStanding } from "lucide-react";
import { useWaterStore } from "../stores/waterStore";
import ProgressRing from "./ProgressRing";

interface MiniWidgetProps {
  onUnpin: () => void;
}

export default function MiniWidget({ onUnpin }: MiniWidgetProps) {
  const { todayStats, fetchTodayData, addWater } = useWaterStore();
  const [breathing, setBreathing] = useState(false);
  const [sedentaryBreathing, setSedentaryBreathing] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const [ringSize, setRingSize] = useState(140);

  // 监听窗口尺寸变化，动态计算圆环大小
  useEffect(() => {
    const updateSize = () => {
      // 动态计算尺寸：下部留出空间给按钮，左右留出 margin
      // 如果失去焦点，按钮会隐藏，因此高度留白缩小到20px，如果获取焦点，则预留100px给按钮
      const availableHeight = window.innerHeight - (isFocused ? 60 : 10);
      const availableWidth = window.innerWidth - 32;
      const newSize = Math.max(80, Math.min(availableWidth, availableHeight));
      setRingSize(newSize);
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [isFocused]);

  useEffect(() => {
    fetchTodayData();
  }, [fetchTodayData]);

  // 监听喝水提醒事件 — 迷你模式下用呼吸灯代替弹窗
  useEffect(() => {
    const unsubscribe = window.electronAPI.onReminderTriggered(() => {
      setBreathing(true);
      setSedentaryBreathing(false); // 喝水提示优先级更高
    });
    return unsubscribe;
  }, []);

  const breathingRef = useRef(breathing);
  useEffect(() => {
    breathingRef.current = breathing;
  }, [breathing]);

  // 监听久坐提醒事件 — 迷你模式下用绿色呼吸灯
  useEffect(() => {
    const unsubscribe = window.electronAPI.onSedentaryTriggered(() => {
      if (!breathingRef.current) {
        setSedentaryBreathing(true);
      }
    });
    return unsubscribe;
  }, []);

  // 初始焦点判断
  useEffect(() => {
    setIsFocused(document.hasFocus());
  }, []);

  // 监听窗口焦点变化
  useEffect(() => {
    const handleFocus = async () => {
      const isEdge = await window.electronAPI.checkEdgeFocus();
      if (sedentaryBreathing) {
        // 久坐提醒时：消除提醒，但不展开喝水快捷按钮
        setIsFocused(false);
      } else {
        if (!isEdge) {
          setIsFocused(true);
        }
      }
      setBreathing(false);
      setSedentaryBreathing(false);
    };

    const handlePointerDown = () => {
      if (sedentaryBreathing) {
        // 久坐提醒时：仅消除提醒，不展开快捷按钮
        setIsFocused(false);
      } else {
        setIsFocused(true);
      }
      setBreathing(false);
      setSedentaryBreathing(false);
    };

    const handleBlur = () => setIsFocused(false);

    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [sedentaryBreathing]);

  // 点击喝水按钮时停止呼吸灯
  const handleQuickAdd = useCallback(
    async (amount: number) => {
      await addWater(amount);
      setBreathing(false);
      setSedentaryBreathing(false);
    },
    [addWater]
  );

  const stats = todayStats;
  const progress = stats ? stats.achievement_rate : 0;
  const currentMl = stats ? stats.total_ml : 0;
  const goalMl = stats ? stats.goal_ml : 2000;

  const quickButtons = [
    {
      amount: 50,
      gradient: isFocused
        ? "linear-gradient(135deg, #60A5FA, #93C5FD)"
        : "linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(249, 115, 22, 0.02))",
      shadow: isFocused ? "rgba(96, 165, 250, 0.4)" : "rgba(0,0,0,0)",
      color: isFocused ? "white" : "#F97316",
      border: isFocused
        ? "1px solid transparent"
        : "1px solid rgba(249, 115, 22, 0.4)",
    },
    {
      amount: 100,
      gradient: isFocused
        ? "linear-gradient(135deg, #3B82F6, #60A5FA)"
        : "linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(249, 115, 22, 0.02))",
      shadow: isFocused ? "rgba(59, 130, 246, 0.4)" : "rgba(0,0,0,0)",
      color: isFocused ? "white" : "#F97316",
      border: isFocused
        ? "1px solid transparent"
        : "1px solid rgba(249, 115, 22, 0.4)",
    },
    {
      amount: 200,
      gradient: isFocused
        ? "linear-gradient(135deg, #06B6D4, #22D3EE)"
        : "linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(249, 115, 22, 0.02))",
      shadow: isFocused ? "rgba(6, 182, 212, 0.4)" : "rgba(0,0,0,0)",
      color: isFocused ? "white" : "#F97316",
      border: isFocused
        ? "1px solid transparent"
        : "1px solid rgba(249, 115, 22, 0.4)",
    },
  ];

  return (
    <div
      className={`mini-widget-container ${breathing ? "mini-breathing" : ""} ${sedentaryBreathing ? "mini-sedentary-breathing" : ""} ${
        isFocused ? "focused" : ""
      }`}
    >
      {/* 取消固定按钮 — 绝对定位右上角 */}
      <button className="mini-unpin-btn" onClick={onUnpin} title="取消固定">
        <PinOff size={12} />
      </button>

      {/* 久坐提醒时：隐藏进度环，展示运动图标 */}
      <AnimatePresence mode="wait">
        {sedentaryBreathing ? (
          <motion.div
            key="sedentary-icon"
            className="mini-ring-wrapper"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <motion.div
              animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            >
              <PersonStanding
                size={ringSize * 0.7}
                style={{ color: isFocused ? "#22c55e" : "rgba(255,255,255,0.85)" }}
                strokeWidth={1.5}
              />
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="progress-ring"
            className="mini-ring-wrapper"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <ProgressRing
              progress={progress}
              currentMl={currentMl}
              goalMl={goalMl}
              size={ringSize}
              trackColor="var(--ring-track-color)"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 快捷按钮 — 久坐提醒时也隐藏 */}
      <AnimatePresence>
        {isFocused && !sedentaryBreathing && (
          <motion.div
            className="mini-buttons"
            initial={{ height: 0, opacity: 0, scale: 0.9, marginTop: 0 }}
            animate={{ height: "auto", opacity: 1, scale: 1, marginTop: "8px" }}
            exit={{ height: 0, opacity: 0, scale: 0.8, marginTop: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            {quickButtons.map(({ amount, gradient, shadow, color, border }) => (
              <button
                key={amount}
                onClick={() => handleQuickAdd(amount)}
                className="mini-water-btn"
                style={
                  {
                    background: gradient,
                    "--btn-shadow": shadow,
                    "--btn-color": color,
                    "--btn-border": border,
                  } as React.CSSProperties
                }
              >
                <span className="mini-btn-amount">{amount}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
