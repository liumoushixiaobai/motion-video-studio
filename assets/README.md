# 抖音视频制作 · 共享素材库（原动效库）

本目录是跨对话共享的视频创作素材中心，配合 Antigravity 右侧 **素材库** 面板插件（MCP App）及伴随常驻独立窗口（Sidecar）实时同步。

## 目录结构

```text
素材库/
├── catalog.json          # 动效元数据总表（自研高频动效 + Vibe Motion Skills + 自定义动效）
├── ui-styles.json        # UI 风格皮肤库（12 套可执行 Design Tokens：极简/像素/暗夜/波普/黑金/HUD）
├── style-kits.json       # 项目风格锁方案（单风格全片锁 / 2~3 风格角色色板 + 5 槽位音色包）
├── pacing.json           # 剪辑节奏灵感库（前3秒钩子、128 BPM 卡点、静音反转、J/L-Cut、长视频张弛波浪等）
├── sfx.json              # 音效库清单（320 个本地 CC0 演播室级 WAV 音效 + 中英文搜索索引 + 波形峰值 + 人声混音分贝）
├── sfx/                  # 本地 CC0 无损 WAV 音效文件，可直接被 FFmpeg / Remotion / 剪映使用
├── references.json       # 参考网站库（含 21st.dev、MotionFace、开源音效库与免费商用音效站）
├── local-library.json    # 本地已下载资产索引
├── local-library/        # 已下载到本地的完整组件/动效/节奏/音效包
├── presets/              # 自研高频动效双轨源码模板（HTML/Canvas 确定性渲染 + Remotion）
├── vibe-motion-skills/   # 同步自猫学长 vibe-motion/skills 的本地 SKILL.md 技能文档
└── 打开素材库独立窗口.command  # 双击随时唤起独立桌面素材库窗口
```
