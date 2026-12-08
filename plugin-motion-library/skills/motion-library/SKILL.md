---
name: motion-library
description: 打开、检索、试听、装配与管理本地共享「素材库 v4」与整片视频工作台（含 270 套带高清原作的视觉皮肤、8 大开源物理笔触/水墨/油画厚涂引擎、30 个确定性 video-ui-kit 积木 + 7 套 L0 背景、18 个本地开源 UI 仓库 1,600+ 组件索引、项目风格锁、剪辑节奏、320+ CC0 音效、BGM 吸拍与一键启动 Studio）。
---

# 共享素材库 v4 与整片视频流水线协作

## 工作区与核心资产目录
- 工作区根目录：`<WORKSPACE_ROOT>/`（默认为本仓库根目录）
- 共享素材库目录：`assets/`（兼容 `素材库/` 或 `MOTION_LIBRARY_DIR` 环境变量）
  - 项目风格锁：`style-kits.json`（含 `defaultPacingId`、`recommendedBpm`、`suitableCopyTags`、`appleTokens` 与 5 槽位默认音色）
  - 视觉皮肤画廊：`ui-styles.json`（**270 套**可执行 Design Tokens + `brushwork` + `atmosphere` + `designSpec`，含 111 位美术史大师、80 款经典游戏、34 标杆网站、33 艺术工艺、12 经典；Index `#0` 为王希孟·《千里江山图》）+ 高清参考原图 `style-previews/<id>.jpg`（254 套已入库）
  - 开源物理笔触与水墨/油画引擎：`local-library/` 下 8 套轻量级物理媒介源码（`ink-painting` / `shanshui-webgl` / `shan-shui-inf` / `inkwash-fluid` / `p5-brush` / `fluid-paint-impasto` / `rough-js` / `anisotropic-kuwahara`，已全部注册至 `local-library.json` 与 `ui-components-index.json`）
  - 剪辑节奏库：`pacing.json`
  - CC0 音效库：`sfx.json` + `sfx/*.wav`（320+ 离线 WAV）
  - 开源 UI 组件离线索引：`ui-components-index.json`（由 `scripts/build-ui-index.mjs` 离线扫描本地开源 UI 仓库 + 物理笔触引擎生成，`getLibraryState()` 毫秒级读取）
  - 动效与参考：`catalog.json`、`presets/*.js`、`vibe-motion-skills/`、`references.json`、`local-library.json`
- 共享视频引擎与通用 Studio：`studio-core/`
  - CLI：`cli/vstudio.mjs`（`new` / `open` / `analyze-audio` / `preview --contact-sheet` / `render --fps 60` / `export-nle`）
  - 确定性时钟与主题：`engine/clock.tsx`（`useSceneClock`, `useStyleTokens`）、`engine/timeline.ts`、`engine/bgm-analyzer.mjs`
- 共享确定性视频积木库：`video-ui-kit/`
  - 30 个高频视频场景积木 + **7 套 60fps L0 背景**（含 `artwork-scroll-canvas` 真迹长卷运镜、`physical-ink-canvas` 宣纸飞白水墨、`oil-impasto-canvas` 流场厚涂油画）+ `PhysicalBrushFilters` 物理媒介 SVG 滤镜 + 纯 JSON 元数据 `catalog.json`
- 轻量视频工程目录：`videos/<projectSlug>/`
  - 仅含 `storyboard.json` + `audio/` + 可选定制高潮镜 `scenes/*.tsx`（不再复制 Studio/导出脚手架）

## 原作级视觉落地两条硬铁律
1. **游戏 UI（80 款）严禁瞎创造 / 廉价模仿**：必须先用 `read_file` 查看 `style-previews/<id>.jpg`，且**只能二选一**：① 直接以游戏真实高清原截图承接画面；② 严格对照原截图逐像素 **1:1 复刻** 游戏内真实 HUD（字体、切角、比例、血条与进出场节奏），禁止自创假游戏框。
2. **美术史 / 中国水墨 / 油画 / 水彩（111 位大师 + 33 工艺）严禁平滑矢量换色**：必须结合本地 8 套开源物理笔触引擎（`ink-painting` / `shanshui-webgl` / `shan-shui-inf` / `inkwash-fluid` / `p5-brush` / `fluid-paint-impasto` / `rough-js` / `anisotropic-kuwahara`）+ `video-ui-kit` `PhysicalBrushFilters`（宣纸洇墨 / 枯笔飞白 / 水彩积边 / 油画厚涂高光 / 木刻版画）+ L0 `artwork-scroll-canvas` / `physical-ink-canvas` / `oil-impasto-canvas`（必要时辅以 CC Switch `gpt-image-2.6` 同笔触生图），真正还原 **笔触感（`brushwork`）** 与 **整体氛围感（`atmosphere`）**。
3. **出片前并排视觉验收**：执行 `vstudio preview --contact-sheet`，用 `read_file` 将拼图自检帧与 `style-previews/<id>.jpg` 并排对照确认后再 60fps 导出。

## v4 整片创作标准流程

`① 文案/思路 → ② 文案定风格（Style Kit） → ③ 风格定节奏与 UI 积木 → ④ 节奏定 BGM 吸拍 → 保存 storyboard.json → 启动 Studio 实时试看与画布 AI Pin → 60fps 导出`

1. **打开整片工作台 / 素材库**
   - 调用 `open_motion_library`（支持 `tab: "workbench" | "library" | "ui-styles" | "vibe-motion" | "pacing" | "sfx" | "references" | "local" | "favorites"`，默认 `workbench`）。
2. **文案定风格与读取风格锁**
   - 调用 `get_style_kit` 读取当前激活或指定的 Style Kit，获取完整 Design Tokens、`defaultPacingId`、`recommendedBpm`、`suitableCopyTags` 与 5 槽位 CC0 音效路径。
3. **检索 18 个开源 UI 仓库与读取单文件源码**
   - 调用 `search_ui_components({ query, repo, tier, category, limit })` 毫秒级检索 1,600+ 本地开源 UI 组件（支持中英文同义词，如 `"图表 kpi"`、`"苹果 手机"`、`"极光 卡片"`）。
   - 调用 `get_motion_details({ ids })` 传入 `uic-*` 组件 ID、video-ui-kit 场景 `type`、`kit-*`、`ui-*`、`pace-*`、`sfx-*`、动效 ID 或 `local-*`，精准读取单组件源码、Tokens、节奏时间轴与 WAV 路径。
4. **BGM 吸拍与能量分析**
   - 调用 `analyze_bgm_rhythm({ audioPath, hintBpm })`，调用 `studio-core/engine/bgm-analyzer.mjs`（或内置 ffmpeg-static 分析器）返回 BPM、拍长、起始拍偏移、0.25s 能量曲线、高能 Drop 时间点、留白段与最佳切片。
5. **生成分镜工程并一键启动 Studio**
   - 调用 `save_storyboard_project({ projectSlug, storyboard })` 原子写入 `videos/<projectSlug>/storyboard.json` 并创建 `audio/`、`scenes/`。
   - 调用 `launch_video_studio({ projectSlug, port? })` 后台拉起 `studio-core/cli/vstudio.mjs open` 并返回实时预览地址 `http://127.0.0.1:<port>`。
6. **检索音效与持续沉淀资产**
   - 音效检索：`search_sfx({ query, category, limit })`。
   - 沉淀新资产：`add_motion_item`、`add_ui_style`、`save_style_kit`、`add_pacing_item`、`add_sfx_item`、`add_reference_item`、`download_to_local_library`。
   - 重建离线 UI 索引：`node assets/scripts/build-ui-index.mjs`。
