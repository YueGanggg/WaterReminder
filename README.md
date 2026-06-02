# 💧 WaterReminder - 桌面喝水提醒助手

<p align="center">
  <img src="resources/icon.png" alt="WaterReminder" width="128" height="128">
</p>

<p align="center">
  一款简洁美观的桌面喝水提醒应用，帮助你养成健康饮水习惯。
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Electron-28-47848F?logo=electron&logoColor=white" alt="Electron">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?logo=tailwindcss&logoColor=white" alt="TailwindCSS">
  <img src="https://img.shields.io/badge/Platform-Windows-0078D4?logo=windows&logoColor=white" alt="Windows">
  <img src="https://img.shields.io/badge/License-MIT-green" alt="License">
</p>

---

## 📸 应用截图

### 首页

<p align="center">
  <img src="image/README/1780385231209.png" alt="首页" width="300">
</p>

### 数据统计

<p align="center">
  <img src="image/README/1780385261412.png" alt="数据统计" width="300">
</p>

### 设置页

<p align="center">
  <img src="image/README/1780385275791.png" alt="设置页" width="300">
</p>

### 小窗模式

<p align="center">
  <img src="image/README/1780385310017.png" alt="小窗模式" width="200">
</p>

### 提醒呼吸灯

<p align="center">
  <img src="image/README/1780385455507.png" alt="提醒呼吸灯1" width="300">
  <img src="image/README/1780385436012.png" alt="提醒呼吸灯2" width="300">
</p>

---

## ✨ 功能特性

### 🥤 饮水管理
- **快捷记录** - 一键记录 250ml / 500ml 饮水量
- **每日目标** - 自定义每日饮水目标（默认 2000ml）
- **进度追踪** - 直观的圆形进度环展示今日完成度
- **记录管理** - 查看、删除今日饮水记录

### ⏰ 智能提醒
- **定时提醒** - 可配置间隔（默认 30 分钟）的饮水提醒
- **久坐提醒** - 独立的久坐活动提醒（默认 60 分钟）
- **工作时间** - 仅在设定的工作时间内发送提醒（默认 08:00-22:00）
- **贪睡功能** - 支持推迟提醒稍后再响
- **多重通知** - 系统通知 + 应用弹窗 + 任务栏闪烁 + 托盘闪烁

### 📊 数据统计
- **日视图** - 按小时展示当日饮水分布
- **周视图** - 一周七天饮水量柱状图
- **月视图** - 整月每日饮水量概览
- **关键指标** - 总量、日均、达标率一目了然

### 🛡️ 数据安全
- **自动备份** - 应用启动和退出时自动备份数据
- **手动备份** - 随时手动创建数据备份
- **数据恢复** - 从历史备份中恢复数据（恢复前自动保护当前数据）

### 🖥️ 桌面体验
- **系统托盘** - 关闭窗口最小化到托盘，常驻后台运行
- **迷你模式** - 固定到桌面的小组件模式，工作时随时查看进度
- **单实例** - 防止重复启动，多次打开自动聚焦已有窗口
- **无边框窗口** - 自定义标题栏，现代化 UI 设计

---

## 🖼️ 技术栈

| 技术 | 说明 |
|------|------|
| [Electron](https://www.electronjs.org/) | 跨平台桌面应用框架 |
| [React 18](https://react.dev/) | 用户界面构建 |
| [TypeScript](https://www.typescriptlang.org/) | 类型安全 |
| [electron-vite](https://electron-vite.org/) | 构建工具，极速 HMR |
| [Zustand](https://zustand-demo.pmnd.rs/) | 轻量级状态管理 |
| [Tailwind CSS](https://tailwindcss.com/) | 原子化 CSS 框架 |
| [Framer Motion](https://www.framer.com/motion/) | 流畅动画效果 |
| [Recharts](https://recharts.org/) | 数据可视化图表 |
| [sql.js](https://sql.js.org/) | 本地 SQLite 数据库 |
| [Lucide React](https://lucide.dev/) | 精美图标库 |
| [date-fns](https://date-fns.org/) | 日期处理工具 |

---

## 🚀 快速开始

### 环境要求

- [Node.js](https://nodejs.org/) >= 18
- npm >= 9

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

启动后将自动打开应用窗口，支持热更新。

### 构建打包

```bash
# 构建应用
npm run build

# 打包 Windows 安装包
npm run build:win
```

打包产物位于 `dist/` 目录。

---

## 📁 项目结构

```
WaterReminder/
├── resources/                # 应用资源（图标等）
├── scripts/                  # 构建辅助脚本
├── src/
│   ├── main/                 # Electron 主进程
│   │   ├── database/         # SQLite 数据库（初始化、schema、备份）
│   │   ├── ipc/              # IPC 通信处理器
│   │   ├── scheduler/        # 提醒调度器（饮水/久坐）
│   │   ├── services/         # 业务逻辑服务层
│   │   ├── index.ts          # 主进程入口
│   │   └── trayManager.ts    # 系统托盘管理
│   ├── preload/              # 预加载脚本（安全桥接）
│   ├── renderer/             # React 渲染进程
│   │   └── src/
│   │       ├── components/   # 通用组件
│   │       ├── pages/        # 页面组件（首页/统计/设置）
│   │       └── stores/       # Zustand 状态管理
│   └── shared/               # 主/渲染进程共享代码
│       ├── constants.ts      # 常量与默认配置
│       └── types.ts          # TypeScript 类型定义
├── electron.vite.config.ts   # electron-vite 配置
├── tailwind.config.js        # Tailwind CSS 配置
├── tsconfig.json             # TypeScript 配置
└── package.json
```

---

## ⚙️ 默认配置

| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| 每日目标 | 2000 ml | 每日饮水目标量 |
| 提醒间隔 | 30 分钟 | 饮水提醒间隔时间 |
| 工作时间 | 08:00 - 22:00 | 提醒生效时间段 |
| 久坐提醒 | 60 分钟 | 久坐活动提醒间隔 |
| 快捷杯量 | 250ml / 500ml | 快捷记录按钮预设量 |

所有设置均可在应用内的「设置」页面自由调整。

---

## 🏗️ 架构设计

```
┌─────────────────────────────────────────────────┐
│                 Renderer (React)                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │  Pages   │  │Components│  │ Zustand Store │  │
│  └──────────┘  └──────────┘  └──────────────┘  │
├─────────────────────────────────────────────────┤
│              Preload (Bridge)                    │
│           contextBridge + ipcRenderer           │
├─────────────────────────────────────────────────┤
│                Main Process                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │Scheduler │  │ Services │  │   Database   │  │
│  └──────────┘  └──────────┘  └──────────────┘  │
│  ┌──────────┐  ┌──────────┐                    │
│  │   Tray   │  │   IPC    │                    │
│  └──────────┘  └──────────┘                    │
└─────────────────────────────────────────────────┘
```

---

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'feat: add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 打开 Pull Request

---

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源。

---

## 💡 灵感

> 每天八杯水，健康每一天。

如果这个项目对你有帮助，欢迎给个 ⭐ Star 支持一下！
