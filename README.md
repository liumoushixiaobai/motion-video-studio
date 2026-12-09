# Motion Video Studio & Creator Asset Library

<p align="center">
  <strong>AI-Native 60fps Deterministic Video Studio · 270 World-Class Visual Skins · Physical Brushwork Engines · 30 Video UI Blocks · Interactive MCP Asset Library</strong>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue.svg" /></a>
  <img alt="Node >= 20" src="https://img.shields.io/badge/Node-%3E%3D20-339933.svg" />
  <img alt="React 19 + Tailwind v4" src="https://img.shields.io/badge/Stack-React%2019%20%2B%20Tailwind%20v4%20%2B%20Vite%206-0071E3.svg" />
  <img alt="Output 60fps" src="https://img.shields.io/badge/Export-1080x1920%20%40%2060fps%20MP4-1D1D1F.svg" />
</p>

---

**Motion Video Studio** 是一套面向 AI 协作与代码驱动视频创作的开源整片生产引擎。  
它将 **共享 60fps 确定性渲染内核（`studio-core`）**、**30 个高频短视频 UI 积木 + 7 套 L0 物理背景 + 5 种 SVG 物理媒介滤镜（`video-ui-kit`）**、以及 **内置 270 套视觉皮肤 / 345 动效 / 320 CC0 音效索引 / 1,699 开源组件索引的交互素材库面板（`plugin-motion-library`）** 打通为一条标准因果流水线：

> **`① 文案/思路` → `② 锁定风格方案 (Style Kit)` → `③ 节奏与 UI 积木 / 物理笔触装配` → `④ BGM 踩拍与 SFX 混音` → `Studio 实时预览 + 画布 AI Pin 微调` → `60fps 母带 MP4 / NLE 导出`**

---

## ✨ 实装效果展示 (Showcase)

### 0. 🎬 官方 57.6 秒纯代码跨千年美学宣传片（0 张静态贴图 · 14 幕 · 13 种大位移转场）

全片 `1080×1920 @ 60fps` 由 `Canvas 2D + SVG + React 19` 实时确定性代码渲染而成，跨越 **北宋青绿长卷 / 弘仁枯笔折带皴 / 北斋浮世绘 / 蒙德里安网格 / 梵高厚涂 / 女神异闻录 5 / 黑神话 / 赛博朋克 2077 / Teenage Engineering / Apple 液态毛玻璃** 等 20+ 种世界美学，并完整演示了 **4 步极简上手** 与 **Studio AI Pin 点选换肤**。

<p align="center">
  <a href="https://github.com/liumoushixiaobai/motion-video-studio/releases/download/v4.2.0/MotionVideoStudio_Showcase_57s_60fps.mp4">
    <img alt="Download / Watch 57.6s 60fps Showcase MP4" src="https://img.shields.io/badge/%E2%96%B6%20%E8%A7%82%E7%9C%8B%20%2F%20%E4%B8%8B%E8%BD%BD%2057.6s%2060fps%20%E5%AE%8C%E6%95%B4%E5%AE%A3%E4%BC%A0%E7%89%87%20MP4-0071E3?style=for-the-badge" />
  </a>
  &nbsp;
  <a href="./videos/demo-showcase-trailer">
    <img alt="Browse 14-Act Pure-Code Source" src="https://img.shields.io/badge/%E6%9F%A5%E7%9C%8B%2014%20%E5%B9%95%E7%BA%AF%E4%BB%A3%E7%A0%81%E5%B7%A5%E7%A8%8B%E6%BA%90%E7%A0%81-1D1D1F?style=for-the-badge" />
  </a>
</p>

| 实机高能片段动态预览（一选项一世界 × Drop 狂切 × AI Pin） | 14 幕全风格总览（7×2 关键帧实拍） |
| :---: | :---: |
| ![Showcase Animated Highlight](./docs/images/showcase-highlight.gif) | ![14 Acts Showcase Grid](./docs/images/showcase-14acts-grid.jpg) |

**亮点镜头 · 第 06 幕「每切一个选项，整屏 UI 秒换一套风格世界」**（`P5 红黑狂潮 → 弘仁枯笔宣纸 → 赛博朋克 2077 → 苹果液态毛玻璃`）：

![Act 06 Four-World Live Skin Switch](./docs/images/showcase-act06-4styles.jpg)

> 本地运行与导出这支宣传片只需：`npm run setup && npm run studio:showcase`（或 `npm run render:showcase` 直出 60fps MP4；详见 [videos/demo-showcase-trailer/README.md](./videos/demo-showcase-trailer/README.md)）。

### 1. 传世名画物理笔触实装 · 弘仁（渐江）《黄山枯笔折带皴》× 弹幕爆发 12 帧拼图自检
不画廉价平滑矢量，融合 **真迹立轴运镜 + 6~8 束多毛分叉枯笔飞白 Canvas 引擎 + 折笔顿挫 + 干笔点苔 + 残缺朱砂石印**，直接实装为可复用知识拆解 UI：

![Hongren Contact Sheet](./docs/images/hongren-contact-sheet.jpg)

### 2. 270 套视觉皮肤双图对照画廊（左原作真迹 ｜ 右 60fps 实时 UI / 1:1 游戏 HUD 演示稿）
覆盖 **111 位中外美术史大师**（中国山水/花鸟/浮世绘/西方油画/现代派）、**80 款经典游戏**（歧路旅人 HD-2D / 女神异闻录 5 / 黑神话 / 赛博朋克 2077 / Balatro 等）、**34 套标杆官网**（Apple / Linear / Stripe / Vercel / Teenage Engineering 等）与 **33 种艺术工艺**：

| 美术史真迹 × 物理笔触 UI 对照 | 80 款经典游戏 1:1 HUD 对照 |
| :---: | :---: |
| ![Chinese & Art History Masters](./docs/images/library-cn-masters.jpg) | ![Classic Games 1:1 HUD](./docs/images/library-games-hud.jpg) |

### 3. 全库通用配方篮子（任意标签页一键搭配动效、积木、皮肤、节奏与音效）
![Universal Recipe Basket](./docs/images/library-universal-basket.jpg)

---

## 🚀 核心特性 (Key Features)

- **100% 确定性 60fps 渲染引擎（`studio-core`）**：
  - 彻底杜绝 `setTimeout` / `requestAnimationFrame` / `Math.random()` 造成的导出漂移与闪帧；所有动画纯函数驱动自 `useSceneClock()`（`globalT / localT / progress / beatPulse / frame`）。
  - **16 套电影级大位移转场引擎**：支持 `zoom-through`、`split-curtain-v/h`、`perspective-flip`、`spin-whip`、`diagonal-slash`、`shutter-blinds`、`whip-pan-up/down/left/right`、`zoom-punch`、`iris-wipe`、`flash-cut` 等确定性纯函数转场。
  - **4 路独立 Headless Chrome 并行渲染** + 48kHz 立体声 FFmpeg BGM/SFX 自动混音与防削波限幅，支持一键生成 **12 帧拼图自检（Contact Sheet）** 与 **NLE 工程导出**。
  - **苹果银白桌面级实时预览 Studio**：支持顶部一键切肤、左侧实时改参数、中间 9:16 逻辑画布 **AI Pin 点选/框选/涂鸦微调**、右侧 Checkpoint 版本回滚、底部可拖拽时间轴与 WebAudio 实时混音。
- **原作级物理笔触与 1:1 复刻铁律（`video-ui-kit`）**：
  - **30 个 9:16/16:9 高频视频积木**（Hook / Bento / 对比 / 数据动效 / 手机与终端模拟 / 盖章 / 片尾 CTA）。
  - **7 套 60fps L0 背景**：极光网格、银白网格、频谱脉动、像素微缩、**真迹长卷运镜（`artwork-scroll-canvas`）**、**宣纸飞白水墨（`physical-ink-canvas`）**、**流场油画厚涂（`oil-impasto-canvas`）**。
  - **5 种零依赖 SVG 物理媒介滤镜（`PhysicalBrushFilters`）**：生宣洇墨 `#vs-filter-ink-bleed`、枯笔飞白 `#vs-filter-dry-feibai`、水彩积边 `#vs-filter-watercolor-edge`、油画厚涂高光 `#vs-filter-oil-impasto`、木刻石印 `#vs-filter-woodcut-etch`。
- **交互式 MCP 插件 + 独立桌面窗口 Sidecar（`plugin-motion-library`）**：
  - 既是 AI Coding Agent（Antigravity / MCP 客户端）的交互侧边栏插件，也可通过 `npm run panel` 独立启动桌面常驻窗口（`http://127.0.0.1:43921`）。
  - 内置 4 步整片工作台、BGM 节拍/能量曲线 FFmpeg 分析器（`bgm-analyzer.mjs`）、1,699 开源组件离线毫秒级检索引擎。

---

## 📁 仓库结构 (Repository Structure)

```text
motion-video-studio/
├── studio-core/                 # 共享 60fps 确定性视频引擎、实时预览 Studio、并行渲染与混音 CLI
├── video-ui-kit/                # 30 个确定性视频 UI 积木 + 7 套 L0 背景 + PhysicalBrushFilters
├── plugin-motion-library/       # MCP Server + 交互面板前端 + 独立桌面 Sidecar + Agent Skills & Rules
├── assets/                      # 轻量级素材库元数据、动效预设、29 套 Vibe 技能、核心 CC0 音效与脚本
│   ├── ui-styles.json           # 270 套视觉皮肤（含笔触 brushwork、氛围 atmosphere 与可执行 Tokens）
│   ├── style-kits.json          # 多角色风格锁方案
│   ├── catalog.json             # 345 套动效目录 + presets/
│   ├── pacing.json              # 13 套短视频剪辑节奏模板
│   ├── sfx.json & sfx/          # 320 CC0 音效索引 + 10 个内置核心示范 WAV
│   ├── ui-components-index.json # 1,699 开源 UI 组件与物理笔触着色器离线索引
│   └── scripts/                 # 高清参考图拉取 & 开源 UI 仓库离线索引重建脚本
├── videos/                      # 轻量级视频工程（零重复脚手架，只含 storyboard.json + scenes/）
│   ├── demo-showcase-trailer/   # 官方 57.6s 宣传片：14 幕纯代码跨千年美学 + 13 种大位移转场 (60fps)
│   ├── demo-hongren-zhedaicun/  # 旗舰示范 1：弘仁《黄山枯笔折带皴》× 弹幕爆发拆解 (16s @ 60fps)
│   └── demo-apple-minimal-flow/ # 旗舰示范 2：苹果极简白银 × Linear 暗夜极光心流重启 (19s @ 60fps)
├── scripts/
│   ├── setup-demo-audio.mjs     # 纯数学合成免版权 100/120 BPM 示范音频轨（零外部版权依赖）
│   └── sync-open-source-libs.mjs# 可选一键浅克隆开源物理笔触引擎与 React UI 组件库
└── docs/images/                 # 项目界面与示范片拼图展示
```

---

## ⚡ 快速开始 (Quick Start)

### 环境要求
- **Node.js `>= 20`**
- **Google Chrome / Chromium**（用于 Headless CDP 60fps 无损逐帧渲染；支持 macOS / Linux / Windows 自动探测，亦可通过环境变量 `CHROME_PATH` 指定）

### 1. 克隆并一键初始化
```bash
git clone https://github.com/liumoushixiaobai/motion-video-studio.git
cd motion-video-studio
npm run setup
```
> `npm run setup` 会安装 `studio-core` 与 `plugin-motion-library` 依赖、编译素材库前端，并自动合成免版权的 120 BPM 示范音频轨写入两个示范工程。

### 2. 启动实时预览 Video Studio（带播放、改参数、AI Pin 与混音）
```bash
# 打开官方 57.6s 跨千年美学纯代码宣传片（默认 http://127.0.0.1:4173）
npm run studio:showcase

# 打开弘仁枯笔折带皴示范片
npm run studio:hongren

# 或打开苹果极简心流重启示范片
npm run studio:apple
```

### 3. 一键生成 12 帧拼图自检（Contact Sheet）与 60fps MP4 成片
```bash
# 拼图自检 / 导出 57.6s 官方宣传片 -> videos/demo-showcase-trailer/out/
npm run preview:showcase
npm run render:showcase

# 生成弘仁 12 帧拼图自检 / 导出 60fps MP4 -> videos/demo-hongren-zhedaicun/out/
npm run preview:hongren
npm run render:hongren
```

### 4. 启动「素材库 v4」交互式独立窗口
```bash
npm run panel
# 浏览器或 Chrome --app 窗口自动打开 http://127.0.0.1:43921
```

### 5. （可选）拉取更多公有领域名画预览图与开源物理笔触引擎
```bash
# 浅克隆 5 套轻量物理笔触开源引擎（ink-painting / shan-shui-inf / p5-brush / rough-js / kuwahara）
npm run sync:libs

# 或额外拉取精选 React/Tailwind UI 开源库并重建离线索引
node scripts/sync-open-source-libs.mjs --all

# 拉取更多 Wikimedia 公有领域名画与公开参考图
npm run sync:previews
```

---

## 🤖 接入 AI Coding Agent / MCP 客户端

将 `plugin-motion-library/mcp_config.json` 注册到支持 MCP / MCP Apps 的客户端（如 Antigravity），即可在对话中直接调用：
- `open_motion_library`：打开可视化素材库与 4 步整片工作台
- `get_style_kit` / `get_motion_details` / `search_ui_components` / `search_sfx`：精准读取风格锁、物理笔触引擎源码与 CC0 音效
- `analyze_bgm_rhythm`：FFmpeg 分析任意本地 MP3/WAV 的 BPM、起拍偏移与高潮 Drop 点
- `save_storyboard_project` / `launch_video_studio`：原子生成轻量视频工程并拉起实时 Studio 预览

---

## 📜 开源协议与素材版权说明 (License & Attribution)

- 本项目全部原创代码（`studio-core/`、`video-ui-kit/`、`plugin-motion-library/`、`videos/` 示范分镜与物理笔触脚本）采用 **[MIT License](./LICENSE)** 开源。
- 随仓附带的 10 个核心示范音效均为 **CC0 免版权音效**，示范工程 BGM 由 `scripts/setup-demo-audio.mjs` 纯数学实时合成，示例真迹图 `ui-art-hongren-huangshan.jpg` 为清初画家弘仁（1610–1664）传世**公有领域**作品。
- 通过 `scripts/sync-open-source-libs.mjs` 或 `assets/scripts/fetch-style-previews.mjs` 按需拉取的第三方开源仓库与外部预览图，请遵循其各自原始开源协议与版权条款。
