import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Settings as SettingsIcon,
  Pencil,
  Archive,
  History,
} from "lucide-react";
import { useSettingsStore } from "../stores/settingsStore";

export default function Settings() {
  const { settings, fetchSettings, updateSettings } = useSettingsStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState("");
  const [message, setMessage] = useState("");
  const [backups, setBackups] = useState<any[]>([]);
  const [showBackups, setShowBackups] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const loadBackups = async () => {
    try {
      const list = await window.electronAPI.listBackups();
      setBackups(list);
    } catch (e) {
      console.error(e);
    }
  };

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 2000);
  };

  const startEdit = (key: string, currentValue: string | number) => {
    setEditing(key);
    setTempValue(String(currentValue));
  };

  const saveEdit = async (key: string) => {
    const value = key.includes("Hours") ? tempValue : parseInt(tempValue, 10);
    if (typeof value === "number" && (isNaN(value) || value <= 0)) return;

    await updateSettings({ [key]: value } as any);
    setEditing(null);
    showMessage("设置已保存");
  };

  const toggleReminder = async () => {
    await updateSettings({ reminderEnabled: !settings.reminderEnabled });
    showMessage(settings.reminderEnabled ? "提醒已关闭" : "提醒已开启");
  };

  const toggleSound = async () => {
    await updateSettings({ soundEnabled: !settings.soundEnabled });
    showMessage(settings.soundEnabled ? "提示音已关闭" : "提示音已开启");
  };

  const handleBackup = async () => {
    try {
      await window.electronAPI.createBackup();
      showMessage("备份创建成功");
      if (showBackups) loadBackups();
    } catch {
      showMessage("备份失败");
    }
  };

  const handleRestore = async (filename: string) => {
    if (
      confirm(
        `确定要恢复备份 ${filename} 吗？\n当前数据将被覆盖，但覆盖前会自动进行一次新备份防丢失。`
      )
    ) {
      try {
        await window.electronAPI.restoreBackup(filename);
        showMessage("恢复成功，请重启应用生效");
      } catch (e) {
        showMessage("恢复失败");
      }
    }
  };

  const renderSettingItem = (
    label: string,
    key: string,
    value: string | number,
    suffix: string = ""
  ) => (
    <div className="bg-white rounded-2xl px-4 py-3 shadow-sm flex items-center justify-between mb-3">
      <span className="text-sm font-medium text-text-primary">{label}</span>
      {editing === key ? (
        <div className="flex gap-2 items-center">
          <input
            type={key.includes("Hours") ? "text" : "number"}
            value={tempValue}
            onChange={(e) => setTempValue(e.target.value)}
            className="w-24 px-2 py-1 rounded-lg border border-gray-300 text-right text-sm focus:outline-none focus:border-primary"
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && saveEdit(key)}
          />
          <button
            onClick={() => saveEdit(key)}
            className="text-primary text-sm font-semibold cursor-pointer"
          >
            保存
          </button>
        </div>
      ) : (
        <button
          onClick={() => startEdit(key, value)}
          className="text-sm text-primary font-medium cursor-pointer flex items-center gap-1"
        >
          {value}
          {suffix} <Pencil size={12} className="inline ml-1" />
        </button>
      )}
    </div>
  );

  const renderToggleItem = (
    label: string,
    enabled: boolean,
    onToggle: () => void
  ) => (
    <div className="bg-white rounded-2xl px-4 py-3 shadow-sm flex items-center justify-between mb-3">
      <span className="text-sm font-medium text-text-primary">{label}</span>
      <motion.button
        onClick={onToggle}
        className={`w-12 h-7 rounded-full p-1 cursor-pointer transition-colors ${
          enabled ? "bg-primary" : "bg-gray-300"
        }`}
        whileTap={{ scale: 0.9 }}
      >
        <motion.div
          className="w-5 h-5 bg-white rounded-full shadow"
          animate={{ x: enabled ? 20 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </motion.button>
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto p-4 pb-20">
      <h1 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
        <SettingsIcon size={22} className="text-primary" /> 设置
      </h1>

      {/* 保存提示 */}
      {message && (
        <motion.div
          className="mb-3 py-2 px-4 rounded-xl bg-success/10 text-success text-sm text-center font-medium"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {message}
        </motion.div>
      )}

      {/* 喝水设置 */}
      <h2 className="text-xs font-semibold text-text-secondary mb-2 uppercase tracking-wider">
        喝水设置
      </h2>
      {renderSettingItem("每日目标", "dailyGoalMl", settings.dailyGoalMl, "ml")}

      {/* 提醒设置 */}
      <h2 className="text-xs font-semibold text-text-secondary mb-2 mt-4 uppercase tracking-wider">
        提醒设置
      </h2>
      {renderSettingItem(
        "提醒间隔",
        "reminderIntervalMin",
        settings.reminderIntervalMin,
        "分钟"
      )}
      {renderSettingItem("开始时间", "workHoursStart", settings.workHoursStart)}
      {renderSettingItem("结束时间", "workHoursEnd", settings.workHoursEnd)}
      {renderToggleItem(
        "启用定时提醒",
        settings.reminderEnabled,
        toggleReminder
      )}
      {renderToggleItem("提示音", settings.soundEnabled, toggleSound)}

      {/* 久坐提醒设置 */}
      <h2 className="text-xs font-semibold text-text-secondary mb-2 mt-4 uppercase tracking-wider">
        久坐提醒
      </h2>
      {renderToggleItem("启用久坐提醒", settings.sedentaryEnabled, async () => {
        await updateSettings({ sedentaryEnabled: !settings.sedentaryEnabled });
        showMessage(
          settings.sedentaryEnabled ? "久坐提醒已关闭" : "久坐提醒已开启"
        );
      })}
      {renderSettingItem(
        "提醒间隔",
        "sedentaryIntervalMin",
        settings.sedentaryIntervalMin,
        "分钟"
      )}
      {/* 数据管理 */}
      <h2 className="text-xs font-semibold text-text-secondary mb-2 mt-4 uppercase tracking-wider">
        数据管理
      </h2>
      <div className="flex gap-3 mb-3">
        <motion.button
          onClick={handleBackup}
          className="flex-1 py-3 rounded-2xl bg-white text-sm font-semibold text-primary shadow-sm cursor-pointer flex items-center justify-center gap-1"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Archive size={16} /> 备份数据
        </motion.button>
        <motion.button
          onClick={() => {
            setShowBackups(!showBackups);
            if (!showBackups) loadBackups();
          }}
          className="flex-1 py-3 rounded-2xl bg-white text-sm font-semibold text-orange-500 shadow-sm cursor-pointer flex items-center justify-center gap-1"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <History size={16} /> 恢复数据
        </motion.button>
      </div>

      <AnimatePresence>
        {showBackups && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {backups.length === 0 ? (
              <div className="text-center text-xs text-text-secondary py-4 bg-white rounded-2xl shadow-sm mb-4">
                暂无备份文件
              </div>
            ) : (
              <div className="space-y-2 mb-4">
                {backups.map((b) => (
                  <div
                    key={b.filename}
                    className="bg-white rounded-xl px-4 py-3 flex items-center justify-between shadow-sm"
                  >
                    <div>
                      <div className="text-sm font-medium text-text-primary">
                        {new Date(b.createdAt).toLocaleString()}
                      </div>
                      <div className="text-xs text-text-secondary mt-0.5">
                        大小: {(b.size / 1024).toFixed(1)} KB
                      </div>
                    </div>
                    <button
                      onClick={() => handleRestore(b.filename)}
                      className="text-primary text-sm font-semibold bg-primary/10 px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-colors cursor-pointer"
                    >
                      恢复
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 版本信息 */}
      <div className="mt-6 text-center text-xs text-text-secondary">
        WaterReminder v1.0.0
      </div>
    </div>
  );
}
