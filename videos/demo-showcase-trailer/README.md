# Demo Showcase Trailer (`57.60s · 96 Beats @ 100 BPM · 100% Pure-Code`)

这是 **Motion Video Studio** 的官方 57.6 秒全风格跨界宣传片源码工程：

- **0 张静态贴图**：14 幕全部由 `Canvas 2D + SVG + React 19` 实时确定性代码绘制，演示物理笔触、名画质感与 1:1 实时 UI / 游戏 HUD。
- **13 种不重复大位移转场**：串联 `zoom-through`、`split-curtain-h`、`perspective-flip`、`spin-whip`、`diagonal-slash`、`shutter-blinds`、`whip-pan-right`、`whip-pan-up`、`zoom-punch`、`split-curtain-v`、`whip-pan-down`、`iris-wipe`、`flash-cut`。
- **第 06 幕「一选项一世界」**：菜单焦点每步进 1 格（1.5 拍 = 0.90s），整屏 UI 瞬间变形（女神异闻录 5 → 弘仁枯笔宣纸 → 赛博朋克 2077 → 苹果银白液态毛玻璃）。
- **第 10 幕 20 连拍狂切 Drop**：严格对齐第 64 拍（`38.40s`）高潮落点，20 套世界美学按方向高速甩镜狂切。

## 运行与导出

```bash
# 1. 生成 100% 原创免版权 100 BPM 东方电音示范轨（npm run setup 会自动执行）
node scripts/setup-demo-audio.mjs

# 2. 启动 Studio 实时预览（支持拖动、AI Pin 微调与混音）
npm run studio:showcase

# 3. 导出 12 帧拼图自检 / 60fps MP4 母带
npm run preview:showcase
npm run render:showcase
```

## 替换为任意 100 BPM 个人 BGM

将你的本地音频（例如任意 100 BPM 东方电音曲目）放入本目录 `audio/` 下，并修改 `storyboard.json` 中的 `audio.bgmPath` 与 `audio.bgmStartSec` 即可实现零改代码直接换歌踩拍导出。
