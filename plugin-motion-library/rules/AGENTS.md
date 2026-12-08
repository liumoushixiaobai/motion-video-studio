# 共享视频创作素材库与 v4 整片流水线协作规范（Creator Asset Library & Studio Core）

本工作区配备跨对话共享目录（含 `assets/`（或 `素材库/`）、`studio-core/`、`video-ui-kit/`、`videos/`）以及右侧交互面板插件 **素材库**（`motion-library`，苹果白与银灰风格）和常驻独立桌面窗口 Sidecar：

## 1. v4 整片创作标准因果链（必须严格遵循）

做完整多镜头视频时，遵循以下因果链，严禁跳过风格锁直接散装拼镜：

`① 文案 / 思路` → `② 文案定风格（Style Kit）` → `③ 风格定节奏与 UI 积木（Pacing + video-ui-kit + 18 开源 UI 库）` → `④ 节奏定 BGM 吸拍（BPM / Drop / 能量段）` → `拍板生成 storyboard.json` → `启动 Studio 实时试看与画布 AI Pin 微调` → `60fps 导出 MP4 / NLE`

1. **① 文案 / 思路**：先确认核心文案、口播或章节信息，识别文案信号（数据指标、冲突对比、对话/通知、金句反转、高潮爆点）。
2. **② 文案定风格（Style Kit）**：调用 `get_style_kit` 结合 `style-kits.json` 中的 `suitableCopyTags` / `appleTokens` / `recommendedBpm` 锁定 1 套全片风格方案（单风格锁或 2~3 角色色板），同时自动绑定 5 槽位默认 CC0 音色（`whoosh / pop / impact / click / data`）。
3. **③ 风格定节奏与 UI 积木**：
   - 自动继承该 Style Kit 指向的 `defaultPacingId`（`pacing.json`），定好 BPM 与能量起伏。
   - **优先复用共享确定性积木**：从 `video-ui-kit/`（30 个 9:16/16:9 确定性高频积木 + 7 套 60fps L0 Canvas 背景）装配 80% 常规镜头；高潮定制镜头可调用 `search_ui_components` 检索本地开源 UI 仓库（1,699 精选组件与物理笔触着色器），并用 `get_motion_details` 按 `uic-*` ID 读取精确单文件源码。
4. **④ 节奏定 BGM 吸拍**：调用 `analyze_bgm_rhythm({ audioPath, hintBpm })` 分析本地 BGM 的 BPM、起始拍偏移、0.25s 能量曲线、高潮 Drop 与留白段，让镜头时长按 `timing: { mode: "beats", count }` 或 `mode: "seconds" | "srt"` 自动吸拍对齐，音效仅写镜头内相对时间 `localSfx[]`（改长或插镜时后续镜头与音效自动顺延）。
5. **拍板落盘与实时预览**：
   - 调用 `save_storyboard_project({ projectSlug, storyboard })` 落盘至 `videos/<projectSlug>/storyboard.json`（自动创建 `audio/` 与 `scenes/`）。
   - 调用 `launch_video_studio({ projectSlug })` 启动共享 Studio（`http://127.0.0.1:<port>`），支持实时试看、BGM+SFX 混音、拖动改拍、画布 AI Pin 点选/框选/涂鸦、Checkpoint 回滚、拼图自检与 60fps MP4 导出。

## 2. 原作级视觉复刻铁律与三大工业通道（绝非平滑换色、严禁瞎创假游戏 UI）

选用素材库中的 **270 套视觉皮肤**（`ui-styles.json`，含 **111 位美术史大师**、**80 款经典游戏**、34 套标杆网站、33 套艺术工艺、12 套经典皮肤；**254 套已配真实高清参考原图**）制作视频时，**必须先用 `read_file` 查看该皮肤对应的真实高清原图 `previewImagePath`**（`素材库/style-previews/<id>.jpg`），并严格遵守以下**两条不可逾越的铁律**与三大工业通道：

> **铁律 A · 游戏 UI 严禁瞎创造 / 廉价模仿**：80 款游戏皮肤制作时**只能二选一**——① 直接以游戏真实高清原截图（`style-previews/<id>.jpg` 或用户提供的实机截屏）作为底板承接；② 严格对照原截图逐像素 **1:1 复刻** 游戏内真实 HUD（比例、字体、边角切角、血条/BP/弹窗与动效时序）。**严禁自由发挥自创假游戏框！**
>
> **铁律 B · 美术史 / 中国水墨 / 油画 / 水彩严禁平滑矢量换色**：平滑数学曲线 + 渐变色块永远没有画作灵魂！必须调用本地开源物理笔触引擎（`素材库/local-library/` 下的 `ink-painting` / `shanshui-webgl` / `shan-shui-inf` / `inkwash-fluid` / `p5-brush` / `fluid-paint-impasto` / `rough-js` / `anisotropic-kuwahara`）+ `video-ui-kit` 物理媒介滤镜（`PhysicalBrushFilters`：生宣洇墨 `#vs-filter-ink-bleed` / 枯笔飞白 `#vs-filter-dry-feibai` / 水彩积边 `#vs-filter-watercolor-edge` / 油画厚涂高光 `#vs-filter-oil-impasto` / 木刻版画 `#vs-filter-woodcut-etch`）+ L0 真迹/笔触画布（`artwork-scroll-canvas` / `physical-ink-canvas` / `oil-impasto-canvas`），真正还原 **`brushwork`（笔触与肌理）** 与 **`atmosphere`（整体氛围感）**！

1. **通道 1 · 标杆网站 / 产品 UI（Apple / Linear / Vercel / Stripe / Teenage Engineering / Nothing / Leica 等）**：
   - 用 `studio-core` React 19 + Tailwind v4 + 本地 18 套开源 UI 仓做 **1:1 像素级代码复刻**（精确还原字体字距、毛玻璃折射、高光描边、旋钮/点阵/命令行微件与弹簧微交互阻尼），出图后对照原图 `read_file` 逐项自检。
2. **通道 2 · 传世名画 / 中国传统水墨 / 油画 / 水彩（《千里江山图》《清明上河图》《富春山居图》《溪山行旅图》《瑞鹤图》《星月夜》《神奈川冲浪里》等 111 位大师 + 33 工艺）**：
   - **严禁靠平滑矢量简笔画硬画名画！** L0 优先接入高清原作真迹 `artwork-scroll-canvas`（博物馆级长卷横移 `pan-scroll` / 悬轴纵移 `vertical-drift` / 推拉景深 `ken-burns`），或使用物理笔触背景 `physical-ink-canvas`（多毛分叉飞白皴法宣纸）/ `oil-impasto-canvas`（流场厚涂油画高光）及本地 8 大开源物理笔触引擎源码实现动态水墨扩散、湿画法晕染与厚涂流场；
   - L1 卡片与标题自动套用 `PhysicalBrushFilters` 物理媒介滤镜（生宣洇墨毛边、枯笔飞白断墨、残缺石刻朱砂印、水彩积边或油画高光肌理），仅叠加克制的美术馆展签 / 宋锦竖排题签排版；如需与原作同笔触、同肌理的新场景插图，调用本地 CC Switch 生图模型（`gpt-image-2.6`）参考原画生成同肌理底图后再入镜。
3. **通道 3 · 80 款强风格游戏 UI（歧路旅人 HD-2D / 女神异闻录 5 / 暗喻幻想 / 黑神话 / 塞尔达 / 赛博朋克 2077 / Balatro / GRIS / 墨境等）**：
   - 严守**铁律 A**：要么直接以官方高清游戏实机原图做 L0 底板与镜头语言承接，要么严格按原截图逐像素 **1:1 复刻** 真实游戏 HUD（含精确字体、切角、金属/纸纹材质、血条/对话气泡/卡牌倍率框与进出场帧律），绝不凭空编造山寨游戏 UI；
   - **强制验收闭环**：出片前必须生成拼图自检帧（`vstudio preview --contact-sheet`），将 **「参考原图 vs 拼图自检帧」** 并排用 `read_file` 视觉对照验收，确认笔触、1:1 结构与氛围完全吻合后方可导出 60fps 成片！

## 3. `studio-core` 与 `video-ui-kit` 共享复用铁律

- **禁止重复搭建工程样板**：新建视频项目统一放在 `videos/<slug>/`，只维护轻量 `storyboard.json`、`audio/` 和少量 L0+L1 自定义高潮镜 `scenes/*.tsx`；**不得**再复制 `index.html`、`export.mjs`、`mix-audio.mjs` 或 `node_modules`。
- **绝对确定性渲染约束**：凡在 `video-ui-kit/` 或 `videos/<slug>/scenes/*.tsx` 编写或移植开源 UI 组件，**严禁使用 `setTimeout`、`requestAnimationFrame`、`Math.random()` 或 wall-clock 动画**；所有动效必须由 `@core/clock` 的 `useSceneClock()`（`localT / progress / beatPulse / frame`）与 `useStyleTokens()` 纯函数驱动，并在关键视觉节点挂 `data-ui-id` 以支持 Studio AI Pin 精准定位。
- **双轨兼容与画幅**：默认优先适配 `9:16` 竖屏（`1080×1920`, `60fps`），并兼容 `16:9` 横屏；同时保留传统双轨动效预设（`presets/*.js`）与 Remotion / Vibe Motion 技能支持。

## 4. 常用工具与一键粘贴指令识别

- **打开素材库**：用户提到“打开素材库”“整片工作台”“选动效/UI风格/风格锁/音效/节奏/参考站/本地库”时，调用 `open_motion_library`（支持 `tab: "workbench" | "library" | "ui-styles" | "sfx" | "pacing" | "vibe-motion" | "references" | "local" | "favorites"`，默认 `workbench`）。
- **识别面板一键复制指令**（收到后立即执行，无需反复追问）：
  - `[整片导演方案]` / `[三步工作流配方：动效 → UI风格 → 音效]` / `[锁定项目风格方案 Style Kit]`：先调用 `get_style_kit` 与 `get_motion_details` 读取锁定风格、Tokens、节奏、UI 积木与音效路径，直接按 v4 流程生成或更新 `storyboard.json` 并启动 Studio。
  - `[AI 画面点选精准微调]`：按标记中的 `sceneId`、`localT`、`componentHint`、`anchor (x%, y%)` 与截图做局部外科手术式微调，不重写其他已满意镜头，且保留用户已在 Studio 中修改的 `storyboard.json` 参数。
  - `[使用本地音效]`：调用 `search_sfx` 或 `get_motion_details` 读取本地 CC0 `.wav` 路径与推荐电平（`underVoiceoverDb`），在 `storyboard.json` 的 `localSfx[]` 中通过角色槽位或 `sfxId` 引用。
  - `[从参考站抓取并下载到本地素材库]` / `[本地下载]`：调用 `download_to_local_library` 下载落盘，按需改写沉淀入库。
- **持续沉淀与索引维护**：使用 `add_ui_style`、`save_style_kit`、`add_motion_item`、`add_pacing_item`、`add_sfx_item`、`add_reference_item` 沉淀新素材；若向 `assets/local-library/` 新增了大型开源 UI 仓库，运行 `node assets/scripts/build-ui-index.mjs` 重建离线索引 `ui-components-index.json`。
