import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';
import { z } from 'zod';
import { renderPreview, renderPacingVisualizer, renderUiStyleCard } from './previews.js';

const MOTION_CATEGORIES = [
  '全部',
  '★ 已收藏',
  'CSS关键帧',
  '背景特效',
  '视觉特效',
  '文字排版',
  '微交互',
  '3D动效',
  '开场钩子',
  '数据数值',
  '镜头转场',
  '音频节奏',
  '代码视频框架',
];

const VIBE_CATEGORIES = [
  '全部',
  '★ 已收藏',
  '视觉特效',
  '3D动效',
  '文字排版',
  '镜头转场',
  '数据数值',
  '音频节奏',
  '开场钩子',
  '卡片UI',
  '代码视频框架',
  'AI动效与复刻',
];

const PACING_CATEGORIES = [
  '全部',
  '★ 已收藏',
  '开场钩子',
  '卡点节奏',
  '反转情绪',
  '口播节奏',
  '转场衔接',
  '叙事结构',
  '长视频节奏',
];

const SFX_CATEGORIES = [
  '全部',
  '★ 已收藏',
  '转场扫风',
  '重击低音',
  '弹窗气泡',
  'UI交互',
  '数据科技',
  '提示氛围',
  '实录书写',
  '生活与庆典',
  '🌐 开源/免费音效站',
];

const UI_SKIN_CATEGORY_DEFS = [
  { id: '全部', label: '全部' },
  { id: '优秀艺术家画风', label: '🎨 优秀艺术家画风' },
  { id: '中国传统名画与工艺', label: '🏯 中国传统名画与工艺' },
  { id: '游戏风格设计', label: '🎮 游戏风格设计' },
  { id: '网站与产品设计', label: '🌐 网站与产品设计' },
  { id: '艺术品与流派设计', label: '🏛️ 艺术品与流派' },
  { id: '经典视觉皮肤', label: '✨ 经典视觉皮肤' },
  { id: '★ 已收藏', label: '★ 已收藏' },
];

const ARTIST_REGION_DEFS = [
  { id: 'all', label: '全部大师' },
  { id: '中国美术史', label: '🇨🇳 中国美术史' },
  { id: '日本美术史', label: '🇯🇵 日本美术史' },
  { id: '西方与世界美术史', label: '🌍 西方与世界美术史' },
];

const GAME_SUB_DEFS = [
  { id: 'all', label: '全部游戏' },
  { id: '独立艺术手绘', label: '🎨 独立艺术手绘' },
  { id: '像素与复古', label: '👾 像素与复古' },
  { id: '3A史诗与科幻', label: '🎬 3A 史诗与科幻' },
  { id: '东方国风与潮流', label: '🏮 东方国风与潮流' },
];

const UI_STYLE_CATEGORIES = [
  '全部',
  '优秀艺术家画风',
  '中国传统名画与工艺',
  '游戏风格设计',
  '网站与产品设计',
  '艺术品与流派设计',
  '经典视觉皮肤',
  '★ 已收藏',
  '🌐 开源 UI 库与灵感站',
];

const REF_CATEGORIES = [
  '全部',
  '★ 已收藏',
  'UI组件与风格',
  'AI动效与复刻',
  '代码视频框架',
  '动效灵感参考站',
  '物理与缓动工具',
  '音效与配乐',
];

const SEGMENT_PALETTE = ['#0071E3', '#34C759', '#FF9F0A', '#AF52DE', '#FF3B30', '#32ADE6', '#5856D6'];

const WB_BLOCK_CATS = [
  { id: 'all', label: '全部' },
  { id: 'hook', label: '开场钩子' },
  { id: 'card', label: '卡片拆解' },
  { id: 'data', label: '数据图表' },
  { id: 'mockup', label: '模拟界面' },
  { id: 'fx', label: '情绪收尾' },
];

const WB_TRANSITIONS = [
  { id: 'cut', label: '硬切 Cut' },
  { id: 'flash-cut', label: '闪切 Flash' },
  { id: 'zoom-punch', label: '推镜冲拳' },
  { id: 'whip-pan-up', label: '上甩 Whip' },
  { id: 'whip-pan-left', label: '左甩 Whip' },
  { id: 'fade-blur', label: '柔和模糊' },
  { id: 'iris-wipe', label: '光圈扫入' },
];

const FALLBACK_BACKDROPS = [
  { id: 'aurora-mesh-canvas', name: 'Apple 极光柔光网格', description: '随风格自动适配银白柔光/暗夜极光的 60fps 流动渐变光网' },
  { id: 'silver-grid-canvas', name: '苹果银白透视网格', description: '精密建筑感透视网格 + 节拍高光节点' },
  { id: 'spectrum-pulse-canvas', name: '32段节拍声波律动', description: '确定性节拍驱动的环形/底部频谱脉冲' },
  { id: 'pixel-diorama-canvas', name: 'HD-2D 像素黄昏粒子', description: '复古像素黄昏天空 + 飘浮火星粒子光柱' },
];

const FALLBACK_VIDEO_UI_KIT = [
  // Hook (5)
  { type: 'hero-kinetic-title', name: '核心大字钩子', category: 'hook', categoryLabel: '开场钩子', sourceLib: 'magicui + shadcn · 60fps', description: '全屏冲突主标题 + 副标题弹性弹出，0.8秒锁住完播率', defaultBeats: 4, defaultThemeRole: 'accent', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { eyebrow: 'OPENING HOOK', title: '别再用老办法做视频了', subtitle: '3步搭出苹果级整片视觉' } },
  { type: 'hook-question-pop', name: '灵魂发问弹窗', category: 'hook', categoryLabel: '开场钩子', sourceLib: 'animate-ui · 60fps', description: '三连悬浮反问气泡错落弹入，瞬间勾起好奇心', defaultBeats: 4, defaultThemeRole: 'primary', defaultBackdrop: 'silver-grid-canvas', defaultProps: { question: '为什么别人一条视频能拿百万完播？', subtext: '差距不在剪辑软件，在工作流' } },
  { type: 'hook-lockscreen-flood', name: '锁屏通知轰炸', category: 'hook', categoryLabel: '开场钩子', sourceLib: 'shadcn + tweakcn · 60fps', description: 'iOS 风格锁屏通知卡片连续瀑布弹入，极具生活代入感', defaultBeats: 4, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { time: '09:41', title: '信息过载提醒', items: ['新需求：今晚出60秒高燃片', '老板：能不能做成苹果发布会质感？', '系统：检测到效率提升 400%'] } },
  { type: 'hook-apple-titanium', name: '钛金属发布会大字', category: 'hook', categoryLabel: '开场钩子', sourceLib: 'apple-glass · 60fps', description: 'Apple Keynote 标志性银白扫光金属排版与留白克制节奏', defaultBeats: 4, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { kicker: 'NEW WORKFLOW', title: '极简，但不简单。', caption: '60fps 确定性渲染引擎' } },
  { type: 'hook-warning-tape', name: '高危警示条反转', category: 'hook', categoryLabel: '开场钩子', sourceLib: 'neobrutalism-ui · 60fps', description: '高反差斜纹警戒条滚动切入，专治平淡开场与误区拆解', defaultBeats: 4, defaultThemeRole: 'accent', defaultBackdrop: 'spectrum-pulse-canvas', defaultProps: { tapeText: 'WARNING · 避坑预警', title: '90% 创作者都踩过的坑', badge: '实测避雷' } },
  // Card (8)
  { type: 'ui-bento-metrics', name: 'Bento 指标网格', category: 'card', categoryLabel: '卡片拆解', sourceLib: 'shadcn + magicui · 60fps', description: '苹果风 Bento 2×2 玻璃网格，清爽呈现多维度核心亮点', defaultBeats: 6, defaultThemeRole: 'primary', defaultBackdrop: 'silver-grid-canvas', defaultProps: { title: '核心效率跃迁', cards: [{ label: '产出提速', value: '5.2×' }, { label: '渲染帧率', value: '60 FPS' }, { label: '零闪帧率', value: '100%' }, { label: '复用组件', value: '30+' }] } },
  { type: 'ui-compare-vs', name: '双栏冲突对比', category: 'card', categoryLabel: '卡片拆解', sourceLib: 'shadcn + tweakcn · 60fps', description: '左右/上下鲜明对比卡片，直观呈现旧痛点与新解法', defaultBeats: 6, defaultThemeRole: 'primary', defaultBackdrop: 'silver-grid-canvas', defaultProps: { leftTitle: '传统手写时间轴', rightTitle: '分镜驱动工作台', leftPoints: ['改一处全片时间崩掉', 'UI 全靠 Canvas 硬画'], rightPoints: ['按拍自动顺移不错位', '直挂 30 套 60fps 组件'] } },
  { type: 'ui-step-timeline', name: '三步纵轴拆解', category: 'card', categoryLabel: '卡片拆解', sourceLib: 'origin-ui · 60fps', description: '纵向发光进度轴依次点亮步骤节点，适合方法论科普', defaultBeats: 6, defaultThemeRole: 'primary', defaultBackdrop: 'silver-grid-canvas', defaultProps: { title: '四步因果成片法', steps: ['文案定核心情绪', '风格锁死视觉与音色', '节奏与 UI 积木装配'] } },
  { type: 'ui-spotlight-list', name: '聚光灯清单卡', category: 'card', categoryLabel: '卡片拆解', sourceLib: 'cult-ui · 60fps', description: '随时间依次聚光高亮要点条目，引导观众视线聚焦', defaultBeats: 6, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { title: '关键拆解清单', items: ['先有文案，再定风格锁', '固定 2~3 套色板不杂乱', '按节奏匹配 BGM 吸拍'] } },
  { type: 'ui-floating-dock', name: 'macOS 悬浮 Dock', category: 'card', categoryLabel: '卡片拆解', sourceLib: 'magicui + motion-primitives · 60fps', description: '苹果悬浮玻璃 Dock 栏依次波浪放大图标，展示工具栈', defaultBeats: 4, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { title: '一站式创作工具链', apps: ['文案', '风格', '节奏', 'UI', 'Studio'] } },
  { type: 'ui-code-terminal', name: '终端命令打字', category: 'card', categoryLabel: '卡片拆解', sourceLib: 'kibo-ui · 60fps', description: 'macOS 窗口三色灯 + 逐字确定性终端演示与高亮输出', defaultBeats: 6, defaultThemeRole: 'accent', defaultBackdrop: 'silver-grid-canvas', defaultProps: { title: 'vstudio — 60fps render', command: 'vstudio render ./video --fps 60', output: '✓ 1080×1920 60fps MP4 ready' } },
  { type: 'ui-editorial-quote', name: '报刊金句引文', category: 'card', categoryLabel: '卡片拆解', sourceLib: 'tweakcn · 60fps', description: '高级编辑部杂志排版大引号与出处卡片，提升权威质感', defaultBeats: 6, defaultThemeRole: 'secondary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { quote: '真正高级的视频，不是堆满特效，而是克制且一致的节奏秩序。', author: '设计美学笔记 · 第04章' } },
  { type: 'ui-glass-feature-stack', name: '液态玻璃特性叠卡', category: 'card', categoryLabel: '卡片拆解', sourceLib: 'apple-glass + shadcn · 60fps', description: '三层通透液态玻璃卡片纵深展开，兼具苹果高级感与信息量', defaultBeats: 6, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { title: '为什么体验像原生 App', features: ['纯白银灰呼吸感留白', '毫秒级预览与画布 AI Pin', '全链路自动踩点混音'] } },
  // Data (6)
  { type: 'data-big-counter', name: '巨型数字滚屏', category: 'data', categoryLabel: '数据图表', sourceLib: 'animate-ui · 零闪帧', description: '超大等宽数字确定性弹性滚升 + 增幅徽章，一眼制造冲击', defaultBeats: 4, defaultThemeRole: 'accent', defaultBackdrop: 'spectrum-pulse-canvas', defaultProps: { label: '平均完播率提升', value: 340, suffix: '%', caption: '基于 30 条实测样片对比' } },
  { type: 'data-bar-chart', name: '动态柱状图', category: 'data', categoryLabel: '数据图表', sourceLib: 'tremor · 零闪帧', description: 'Tremor 级数据柱状图按拍弹性生长并高亮峰值柱', defaultBeats: 6, defaultThemeRole: 'primary', defaultBackdrop: 'silver-grid-canvas', defaultProps: { title: '各环节耗时对比（分钟）', data: [{ name: '选题', value: 15 }, { name: 'UI搭建', value: 25 }, { name: '卡点混音', value: 10 }, { name: '渲染出片', value: 8 }] } },
  { type: 'data-radial-gauge', name: '环形仪表盘', category: 'data', categoryLabel: '数据图表', sourceLib: 'tremor + shadcn · 60fps', description: '精密圆环进度条平滑扫过，呈现占比/评分/完成度', defaultBeats: 4, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { title: '视觉风格一致性指数', percent: 96, subtitle: '锁定 Style Kit 后的实测评分' } },
  { type: 'data-price-slash', name: '价格跳水暴击', category: 'data', categoryLabel: '数据图表', sourceLib: 'neobrutalism-ui · 60fps', description: '原价红线狠划 + 新价重砸弹出，商业/成本对比王牌镜头', defaultBeats: 4, defaultThemeRole: 'accent', defaultBackdrop: 'spectrum-pulse-canvas', defaultProps: { title: '单条制作时间成本', oldPrice: '6.5 小时', newPrice: '18 分钟', tag: '效率暴涨' } },
  { type: 'data-kpi-badges', name: '三连 KPI 徽章', category: 'data', categoryLabel: '数据图表', sourceLib: 'tremor · 60fps', description: '三枚精致数据指标徽章随节拍依次弹入并带涨跌箭头', defaultBeats: 4, defaultThemeRole: 'primary', defaultBackdrop: 'silver-grid-canvas', defaultProps: { title: '核心数据一眼看清', metrics: [{ label: '组件复用', val: '30套', delta: '+100%' }, { label: '音效绑定', val: '320+', delta: 'CC0' }, { label: '帧率锁死', val: '60fps', delta: '零闪帧' }] } },
  { type: 'data-rank-race', name: '动态排行进度条', category: 'data', categoryLabel: '数据图表', sourceLib: 'tremor + magicui · 60fps', description: 'Top 榜单横向进度条竞速推进，最后凸显 Top 1 冠标', defaultBeats: 6, defaultThemeRole: 'primary', defaultBackdrop: 'silver-grid-canvas', defaultProps: { title: '短视频留存核心因素排行', rows: [{ label: '前3秒视觉钩子', score: 95 }, { label: '音乐与画面卡点', score: 88 }, { label: '全片风格克制统一', score: 82 }] } },
  // Mockup (6)
  { type: 'mock-chat-stream', name: '聊天对话流', category: 'mockup', categoryLabel: '模拟界面', sourceLib: 'shadcn + kokonut-ui · 60fps', description: '微信/iMessage 风格双边对话气泡依次弹入，适合情景带入', defaultBeats: 6, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { header: '创作群聊', messages: [{ side: 'left', text: '做单个动效很快，但拼一整条片太痛苦了…' }, { side: 'right', text: '把文案丢进整片工作台，4步直接出 Studio 预览！' }] } },
  { type: 'mock-phone-app', name: '手机应用真机框', category: 'mockup', categoryLabel: '模拟界面', sourceLib: 'magicui · 60fps', description: '精致钛金属真机外框展示 App 交互界面与流光边框', defaultBeats: 6, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { appName: 'Flow Focus', headline: '深度心流已启动', metric: '98% 专注度' } },
  { type: 'mock-os-windows', name: '经典桌面多窗口', category: 'mockup', categoryLabel: '模拟界面', sourceLib: 'origin-ui + radix · 60fps', description: 'macOS / 复古系统层叠窗口依次展开，科技与像素风格通吃', defaultBeats: 6, defaultThemeRole: 'secondary', defaultBackdrop: 'silver-grid-canvas', defaultProps: { title: '系统工作区', windows: ['storyboard.json', 'Style Kit Tokens', 'Audio Mix 48kHz'] } },
  { type: 'mock-search-reveal', name: '搜索框即时揭晓', category: 'mockup', categoryLabel: '模拟界面', sourceLib: '21st-dev · 60fps', description: 'Spotlight 悬浮搜索栏打字输入后瞬间展开高亮答案卡片', defaultBeats: 4, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { query: '如何3分钟搭出高级感视频？', resultTitle: '四步因果整片工作台', resultSub: '文案 → 风格 → 节奏UI → BGM启动' } },
  { type: 'mock-danmu-comments', name: '评论区弹幕爆发', category: 'mockup', categoryLabel: '模拟界面', sourceLib: 'magicui · 60fps', description: '高赞评论与弹幕错层飘过，适合痛点共鸣或结尾互动引导', defaultBeats: 4, defaultThemeRole: 'primary', defaultBackdrop: 'spectrum-pulse-canvas', defaultProps: { title: '评论区真实反馈', comments: ['这排版质感太像苹果发布会了', '求工作流教程，已三连！', '终于不用手动对齐几十个时间戳了'] } },
  { type: 'mock-dynamic-island', name: '灵动岛状态切换', category: 'mockup', categoryLabel: '模拟界面', sourceLib: 'cult-ui · 60fps', description: 'iPhone 灵动岛胶囊平滑舒展展开核心状态与波形指示', defaultBeats: 4, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { status: '节奏已吸拍', detail: '120 BPM · 60fps 实时混音' } },
  // FX & Outro (5)
  { type: 'fx-slam-stamp', name: '红章实锤砸落', category: 'fx', categoryLabel: '情绪收尾', sourceLib: 'neobrutalism-ui · 60fps', description: '高潮爆发专用：强力弹性砸章 + 屏幕微震 + 核心定调词', defaultBeats: 4, defaultThemeRole: 'accent', defaultBackdrop: 'spectrum-pulse-canvas', defaultProps: { stamp: '核心真相', headline: '秩序感才是高级感', subline: '一锤定音' } },
  { type: 'fx-hp-boss-bar', name: '像素/Boss 血条暴扣', category: 'fx', categoryLabel: '情绪收尾', sourceLib: 'pixel-arcade · 60fps', description: '数值暴击血条瞬间扣血闪烁，游戏拆解与爽感反转利器', defaultBeats: 4, defaultThemeRole: 'accent', defaultBackdrop: 'pixel-diorama-canvas', defaultProps: { bossName: '旧工作流制作耗时', fromHp: 100, toHp: 12, hitLabel: '-88% 耗时暴击!' } },
  { type: 'fx-highlighter-quote', name: '荧光笔划重点金句', category: 'fx', categoryLabel: '情绪收尾', sourceLib: 'motion-primitives · 60fps', description: '高雅排版金句配合确定性荧光笔高亮横扫，强化记忆点', defaultBeats: 4, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { before: '别再盲目堆特效，记住：', highlight: '好节奏 + 克制风格 = 百万质感', after: '下条视频直接套用。' } },
  { type: 'outro-cta-card', name: '关注收藏互动卡', category: 'fx', categoryLabel: '情绪收尾', sourceLib: 'shadcn + tweakcn · 60fps', description: '清爽苹果风结尾引导卡，含点赞/收藏/评论微动效', defaultBeats: 4, defaultThemeRole: 'primary', defaultBackdrop: 'aurora-mesh-canvas', defaultProps: { title: '这套工作流建议先收藏', subtitle: '评论区扣「工作台」看完整拆解', cta: '点赞 · 收藏 · 关注' } },
  { type: 'outro-recap-checklist', name: '全片要点复盘清单', category: 'fx', categoryLabel: '情绪收尾', sourceLib: 'shadcn + animate-ui · 60fps', description: '3~4 条精华总结依次打勾确认，完美收束干货科普视频', defaultBeats: 6, defaultThemeRole: 'primary', defaultBackdrop: 'silver-grid-canvas', defaultProps: { title: '30秒带走核心要点', items: ['① 先写文案提炼核心情绪信号', '② 锁定1套 Style Kit 管住全片配色', '③ 选节奏+30套确定性积木秒出预览'] } },
];

const WB_COPY_PRESETS = [
  {
    id: 'preset-apple-flow',
    label: '🧠 极简科普 · 大脑心流重启',
    title: '苹果极简心流重启',
    slug: 'apple-flow-reset',
    text: `你是不是每天刷完 100 条通知，大脑却彻底卡死？
研究数据显示：每被打断 1 次，人脑需要 23 分钟才能回到深度专注状态。
对比传统死扛意志力 VS 苹果级减法系统，差距高达 340%。
第一步清空锁屏通知轰炸，第二步开启 90 分钟单任务心流窗口，第三步用视觉节律锚定专注状态。
真相其实很简单：高级的自律从不靠咬牙坚持，而是靠设计一套顺滑的环境秩序。
记住这句话，点赞收藏，今晚立刻试一次大脑心流重启！`,
  },
  {
    id: 'preset-finance-diamond',
    label: '💰 商业财经 · 钻石定价拆解',
    title: '黑金财经钻石经济拆解',
    slug: 'diamond-pricing-breakdown',
    text: `一颗成本不到 2000 元的培育钻，为什么商场里却能卖到 48000 元？
财报数据实锤：过去 3 年天然钻石价格暴跌 38%，而渠道溢价依然占售价的 72%。
以前靠稀缺叙事锁定高价，但是现在工业量产直接击穿了百年护城河。
看这组三连对比数据：产线成本下降 85%、终端均价腰斩、年轻消费者渗透率飙升 210%。
本质上，所有暴利商业模型终究会被技术供给重新定价。
关注我，下一期拆解黄金与奢侈品背后的定价密码。`,
  },
  {
    id: 'preset-douyin-ai',
    label: '⚡ 抖音爆款 · AI 整片提速暴击',
    title: 'AI整片视频效率暴击',
    slug: 'ai-video-speedup',
    text: `千万别再一条条手动对齐视频时间轴了！
群里朋友刚吐槽：做单个高级动效很快，但拼一整条 60 秒视频足足熬了 6 个小时！
传统手写时间戳改一镜崩全片 VS 整片工作台按节拍自动顺移，效率直接暴涨 5 倍。
前 3 秒钩子抓人、中段 Bento 卡片拆解、高潮红章实锤定调，320 个 CC0 音效自动踩点绑定。
说白了，高手做爆款靠的不是肝时长，而是把 30 套 60fps 组件变成可复用的乐高积木。
评论区扣「工作台」，把这套苹果极简视频流水线分享给你！`,
  },
  {
    id: 'preset-pixel-game',
    label: '🎮 游戏拆解 · 128BPM 数值机制',
    title: '像素数值机制128BPM拆解',
    slug: 'pixel-game-mechanics',
    text: `为什么你抽卡保底歪了，却还是忍不住继续点下一抽？
拆解顶级策略游戏的数值机制：表面 2% 爆率，背后藏着 3 层动态保底补偿曲线。
第 10 抽拉高期待，第 50 抽触发隐藏权重，第 80 抽直接暴击出金，血条瞬间清零！
对比硬核买断制 VS 赛季制经济循环，留存率差距足足拉开了 2.8 倍。
反转真相来了：真正让你上头的不是奖励本身，而是“差一点就赢”的节拍悬念。
点赞收藏，下期继续用 128BPM 高燃拆解爆款游戏系统！`,
  },
];

const SERVER_TOOLS = {
  searchUiComponents: 'search_ui_components',
  saveStoryboard: 'save_storyboard_project',
  launchStudio: 'launch_video_studio',
  analyzeBgm: 'analyze_bgm_rhythm',
};

const state = {
  loading: true,
  libraryDir: '',
  workspaceDir: '',
  motions: [],
  uiStyles: [],
  styleKits: [],
  activeKitId: null,
  activeUiStyleId: null,
  activeKitRoleIdx: 0,
  pacings: [],
  sfxItems: [],
  references: [],
  localItems: [],
  uiComponentIndexSummary: null,
  videoUiKit: null,
  videoProjects: [],
  stats: { totalMotions: 0, builtinCount: 0, vibeCount: 0, uiStyleCount: 0, styleKitCount: 0, pacingCount: 0, sfxCount: 0, refCount: 0, localCount: 0, favoriteCount: 0 },
  tab: 'workbench', // 'workbench' | 'library' | 'ui-styles' | 'sfx' | 'pacing' | 'vibe-motion' | 'references' | 'local' | 'favorites'
  prevTab: 'workbench',
  explicitToolTab: null,
  category: '全部',
  stackFilter: '全部',
  motionSourceFilter: 'all', // 'all' | 'builtin' | 'local'
  motionRepoFilter: '全部',
  libraryLimit: 36,
  uiSubTab: 'skins', // 'skins' | 'kit30' | 'local-ui'
  uiSkinViewMode: 'dual', // 'dual' (双图对照) | 'orig' (仅看原作) | 'ui' (仅看 UI)
  artistRegionFilter: 'all', // 'all' | '中国美术史' | '日本美术史' | '西方与世界美术史'
  gameSubFilter: 'all', // 'all' | '独立艺术手绘' | '像素与复古' | '3A史诗与科幻' | '东方国风与潮流'
  uiSkinsLimit: 36,
  uiKitBlockCat: 'all',
  uiLocalRepoFilter: '全部',
  uiLocalLimit: 36,
  uiRepoBrowser: {
    query: '',
    repo: 'all',
    category: 'all',
    items: [],
    totalMatched: 0,
    loading: false,
    loadedOnce: false,
  },
  lastDownloadNotice: null, // null | { name, targetTab, targetLabel, subTab? }
  localSourceFilter: '全部',
  localLimit: 48,
  sfxGroupFilter: '全部',
  sfxLimit: 36,
  search: '',
  aspectRatio: '9:16',
  selectedIds: new Set(),
  selectedLocalIds: new Set(),
  selectedVideoKitTypes: new Set(),
  selectedUiStyleIds: new Set(),
  selectedUiCompIds: new Map(),
  selectedPacingIds: new Set(),
  selectedSfxIds: new Set(),
  selectedRefIds: new Set(),
  playingSfxId: null,
  loadingSfxId: null,
  basketNote: '',
  hostCaps: {},
  downloadingKey: null,
  activeWebview: null, // null | { refId?, name, url, embeddable }
  captureInput: '',
  quickDlInput: '',
  detailItem: null,
  detailUiStyle: null,
  detailPacing: null,
  detailLocal: null,
  detailCode: null,
  detailLoadingCode: false,
  detailParams: {},
  detailPlaying: true,
  detailSpeed: 1,
  detailTime: 0,
  markerPickMode: false,
  pendingMarker: null, // null | { timeSec, xPct, yPct }
  aiMarkers: [], // [{ id, targetId, targetName, timeSec, xPct, yPct, uiStyleId, note }]
  modalForm: null, // null | { kind: 'reference' | 'motion' | 'pacing' | 'sfx' | 'uiStyle' | 'kit', item?: object }
  wb: {
    step: 1, // 1 | 2 | 3 | 4
    projectTitle: '苹果极简心流重启',
    projectSlug: 'apple-flow-reset',
    slugEdited: false,
    scriptText: WB_COPY_PRESETS[0].text,
    selectedKitId: null,
    selectedPacingId: null,
    uiSourceMode: 'kit30', // 'kit30' | 'repos17'
    blockCat: 'all',
    blockSearch: '',
    repoSearchQuery: '',
    repoFilter: 'all',
    repoCategoryFilter: 'all',
    repoSearchResults: [],
    repoSearchTotalMatched: 0,
    repoSearchLoading: false,
    repoSearchLoadedOnce: false,
    scenes: [],
    bpm: 120,
    bgmPath: './audio/demo-120bpm.wav',
    bgmOffsetSec: 0,
    srtPath: '',
    bgmAnalysis: null,
    analyzingBgm: false,
    savingProject: false,
    launchingStudio: false,
    lastSavedPath: null,
    studioUrl: null,
    studioStatusText: '',
  },
};

// Real Audio Playback Engine for SFX tab
let activeAudioEl = null;
const sfxAudioCache = new Map();

function stopActiveSfx(silent = false) {
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {}
    activeAudioEl = null;
  }
  const prevId = state.playingSfxId;
  state.playingSfxId = null;
  state.loadingSfxId = null;
  if (!silent && prevId) updateSfxPlayingDom();
}

function updateSfxPlayingDom() {
  document.querySelectorAll('[data-sfx-card]').forEach((card) => {
    const id = card.getAttribute('data-sfx-card');
    const isPlaying = state.playingSfxId === id;
    const isLoading = state.loadingSfxId === id;
    card.classList.toggle('is-playing', isPlaying);
    const btn = card.querySelector('[data-play-sfx]');
    if (btn) {
      btn.classList.toggle('playing', isPlaying);
      btn.textContent = isLoading ? '…' : isPlaying ? '■' : '▶';
    }
  });
}

async function togglePlaySfx(sfx) {
  if (!sfx) return;
  if (state.playingSfxId === sfx.id) {
    stopActiveSfx();
    return;
  }
  stopActiveSfx(true);
  state.loadingSfxId = sfx.id;
  updateSfxPlayingDom();

  try {
    let dataUri = sfxAudioCache.get(sfx.id);
    if (!dataUri) {
      const res = await callServer('app_get_sfx_audio', { id: sfx.id });
      if (!res?.found || !res?.dataUri) {
        state.loadingSfxId = null;
        updateSfxPlayingDom();
        showToast('本地音频文件缺失，请先打开来源链接下载');
        return;
      }
      dataUri = res.dataUri;
      sfxAudioCache.set(sfx.id, dataUri);
    }
    const audio = new Audio(dataUri);
    activeAudioEl = audio;
    state.loadingSfxId = null;
    state.playingSfxId = sfx.id;
    updateSfxPlayingDom();

    audio.addEventListener('ended', () => {
      if (activeAudioEl === audio) {
        activeAudioEl = null;
        state.playingSfxId = null;
        updateSfxPlayingDom();
      }
    });
    audio.addEventListener('error', () => {
      if (activeAudioEl === audio) {
        activeAudioEl = null;
        state.playingSfxId = null;
        updateSfxPlayingDom();
        showToast('音频播放失败，可点「打开文件」用系统试听');
      }
    });
    await audio.play();
  } catch (err) {
    state.loadingSfxId = null;
    state.playingSfxId = null;
    updateSfxPlayingDom();
    showToast('试听失败：' + String(err.message || err));
  }
}

// Track visible canvases for efficient 60fps loop
const canvasMeta = new Map();
const visibleCanvases = new Set();
const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) visibleCanvases.add(e.target);
      else visibleCanvases.delete(e.target);
    }
  },
  { threshold: 0.05 }
);

function getPacingTotalSec(pacing) {
  const segs = pacing?.segments || [];
  const total = segs.reduce((acc, s) => acc + (Number(s.sec) || 1), 0);
  return Math.max(1.0, total || 3.5);
}

function resolveLocalPreview(loc) {
  if (!loc) return { kind: 'motion', type: 'custom-spark', params: {}, durationSec: 3.0 };
  if (loc.kind === 'pacing') {
    const pacing = state.pacings.find((p) => p.id === loc.sourceId);
    if (pacing) return { kind: 'pacing', pacing, durationSec: getPacingTotalSec(pacing) };
  }
  const matchedMotion =
    (loc.sourceId && state.motions.find((m) => m.id === loc.sourceId)) ||
    (loc.sourceUrl && state.motions.find((m) => m.repoUrl && m.repoUrl === loc.sourceUrl)) ||
    null;
  if (loc.previewType) {
    return {
      kind: 'motion',
      type: loc.previewType,
      params: loc.defaultParams || matchedMotion?.defaultParams || {},
      durationSec: Number(loc.durationSec || matchedMotion?.durationSec) || 3.2,
    };
  }
  if (matchedMotion) {
    return {
      kind: 'motion',
      type: matchedMotion.previewType || 'custom-spark',
      params: matchedMotion.defaultParams || {},
      durationSec: Number(matchedMotion.durationSec) || 3.0,
    };
  }
  const key = `${loc.id || ''} ${loc.folderRel || ''} ${loc.name || ''}`.toLowerCase();
  let inferred = loc.kind === 'web-capture' ? 'local-web-capture' : 'custom-spark';
  if (key.includes('mg-style') || key.includes('atlas')) inferred = 'local-mg-atlas';
  else if (key.includes('vibe-motion-skills')) inferred = 'local-skills-mosaic';
  else if (key.includes('auto-motion')) inferred = 'local-auto-motion';
  else if (key.includes('sound')) inferred = 'local-sfx-wave';
  else if (key.includes('create-vibe-motion-3d')) inferred = 'local-threejs-3d';
  else if (key.includes('create-vibe-motion')) inferred = 'local-remotion-2d';
  else if (key.includes('fisheye')) inferred = 'vm-fisheye';
  else if (key.includes('colorize')) inferred = 'colorize-wipe-transition';
  else if (key.includes('remotion-starter')) inferred = 'local-remotion-starter';
  else if (key.includes('code-explainer') || key.includes('code-motion')) inferred = 'local-code-explainer';
  else if (key.includes('website') || key.includes('github.io')) inferred = 'local-vm-website';
  else if (key.includes('react-bits')) inferred = key.includes('aurora') || key.includes('bg') ? 'local-react-bits-aurora' : 'local-react-bits-text';
  else if (key.includes('magicui')) inferred = key.includes('marquee') ? 'local-magicui-marquee' : key.includes('orbit') ? 'local-magicui-orbit' : 'local-magicui-beam';
  else if (key.includes('motion-primitives')) inferred = 'local-motion-primitives';
  else if (key.includes('animate-css')) inferred = 'local-animate-css';
  else if (key.includes('animejs')) inferred = 'local-animejs';
  else if (key.includes('tiktok')) inferred = 'local-remotion-tiktok';
  else if (key.includes('cursorswam')) inferred = 'local-cursorswam';
  else if (key.includes('boids')) inferred = 'local-threejs-boids';
  else if (key.includes('hoverslam')) inferred = 'local-hoverslam';
  else if (key.includes('earth')) inferred = 'vm-earth';
  else if (key.includes('chladni')) inferred = 'vm-chladni';
  return { kind: 'motion', type: inferred, params: {}, durationSec: 3.2 };
}

function getActiveKit() {
  if (!state.activeKitId) return null;
  return state.styleKits.find((k) => k.id === state.activeKitId) || null;
}

function getActiveUiStyle() {
  if (state.activeUiStyleId) {
    const found = state.uiStyles.find((u) => u.id === state.activeUiStyleId);
    if (found) return found;
  }
  const kit = getActiveKit();
  if (kit?.roles?.length) {
    const role = kit.roles[state.activeKitRoleIdx] || kit.roles[0];
    return state.uiStyles.find((u) => u.id === role.uiStyleId) || null;
  }
  return null;
}

let lastRafTs = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - lastRafTs) / 1000);
  lastRafTs = now;

  if (!state.activeWebview) {
    for (const canvas of visibleCanvases) {
      const meta = canvasMeta.get(canvas);
      if (!meta) continue;
      if (!meta.paused) meta.t += dt * (meta.speed || 1);
      if (meta.kind === 'pacing') drawPacingToCanvas(canvas, meta.t, meta.pacing);
      else if (meta.kind === 'uiStyle') drawUiStyleToCanvas(canvas, meta.t, meta.uiStyle);
      else drawToCanvas(canvas, meta.t, meta.type, meta.params);
    }

    const detailCanvas = document.getElementById('detail-canvas');
    if (detailCanvas && (state.detailItem || state.detailPacing || state.detailLocal || state.detailUiStyle)) {
      const localSpec = state.detailLocal ? resolveLocalPreview(state.detailLocal) : null;
      const dur = state.detailUiStyle
        ? 3.6
        : state.detailPacing
          ? getPacingTotalSec(state.detailPacing)
          : localSpec
            ? localSpec.durationSec
            : Number(state.detailItem?.durationSec) || 3.0;
      if (state.detailPlaying) {
        state.detailTime = (state.detailTime + dt * state.detailSpeed) % dur;
        const slider = document.getElementById('detail-scrub');
        const readout = document.getElementById('detail-time-readout');
        if (slider) slider.value = state.detailTime.toFixed(2);
        if (readout) readout.textContent = `${state.detailTime.toFixed(2)}s / ${dur.toFixed(1)}s`;
      }
      if (state.detailUiStyle) drawUiStyleToCanvas(detailCanvas, state.detailTime, state.detailUiStyle);
      else if (state.detailPacing) drawPacingToCanvas(detailCanvas, state.detailTime, state.detailPacing);
      else if (localSpec) {
        if (localSpec.kind === 'pacing') drawPacingToCanvas(detailCanvas, state.detailTime, localSpec.pacing);
        else drawToCanvas(detailCanvas, state.detailTime, localSpec.type, localSpec.params);
      } else if (state.detailItem) {
        drawToCanvas(detailCanvas, state.detailTime, state.detailItem.previewType || 'custom-spark', state.detailParams);
      }
    }
  }

  requestAnimationFrame(tick);
}

function prepCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  return { ctx, w: rect.width, h: rect.height, dpr };
}

function drawToCanvas(canvas, t, type, params) {
  const p = prepCanvas(canvas);
  if (!p) return;
  p.ctx.save();
  p.ctx.scale(p.dpr, p.dpr);
  renderPreview(p.ctx, p.w, p.h, t, type, params, getActiveUiStyle());
  p.ctx.restore();
}

function drawUiStyleToCanvas(canvas, t, uiStyle) {
  const p = prepCanvas(canvas);
  if (!p) return;
  p.ctx.save();
  p.ctx.scale(p.dpr, p.dpr);
  renderUiStyleCard(p.ctx, p.w, p.h, t, uiStyle);
  p.ctx.restore();
}

function drawPacingToCanvas(canvas, t, pacing) {
  const p = prepCanvas(canvas);
  if (!p) return;
  p.ctx.save();
  p.ctx.scale(p.dpr, p.dpr);
  renderPacingVisualizer(p.ctx, p.w, p.h, t, pacing);
  p.ctx.restore();
}

function safeTruncate(str, maxChars) {
  const arr = Array.from(String(str || ''));
  return arr.length > maxChars ? arr.slice(0, maxChars).join('') : arr.join('');
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

// Smart AI Command Builders (Paste directly into chat -> AI immediately knows what to do!)
function buildMotionAiCommand(m) {
  const ratio = state.aspectRatio === '9:16' ? '9:16 竖屏(1080×1920)' : '16:9 横屏(1920×1080)';
  if (m.source === 'vibe-motion') {
    return [
      `[下载并使用 Vibe Motion 动效] 我想要「${m.name}」（ID: \`${m.id}\`），目标画幅 ${ratio}。`,
      `请帮我：`,
      `1. 调用 \`download_to_local_library({ kind: "vibe", id: "${m.id}" })\` 将该动效完整下载到本地库（\`${state.libraryDir}/local-library/\`）；`,
      `2. 调用 \`get_motion_details({ ids: ["${m.id}"] })\` 读取本地 SKILL.md 规范并直接按这个动效来制作。`,
      m.repoUrl ? `- 来源仓库：${m.repoUrl}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }
  return [
    `[使用本地动效] 我想要动效「${m.name}」（ID: \`${m.id}\`），目标画幅 ${ratio}。`,
    `请直接调用 \`get_motion_details({ ids: ["${m.id}"] })\` 读取本地双轨预设源码（如尚未在本地库可同时调用 \`download_to_local_library({ kind: "motion", id: "${m.id}" })\` 导出离线预览包），并帮我用到视频里。`,
    m.absoluteFilePath ? `- 本地预设路径：\`${m.absoluteFilePath}\`` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function buildPacingAiCommand(p) {
  const segSummary = (p.segments || []).map((s) => `${s.label}(${s.sec}s)`).join(' → ');
  return [
    `[套用剪辑节奏模板] 请按「${p.name}」（ID: \`${p.id}\`｜${p.bpm || 120} BPM｜${p.cutInterval || ''}）的剪辑节奏来编排本条视频：`,
    segSummary ? `- 分段时间轴：${segSummary}` : '',
    p.audioTip ? `- 音画配合：${p.audioTip}` : '',
    `请调用 \`get_motion_details({ ids: ["${p.id}"] })\` 读取完整分段拆解与推荐动效，并如需留档调用 \`download_to_local_library({ kind: "pacing", id: "${p.id}" })\` 导出时间轴文件到本地库。`,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildSfxAiCommand(s) {
  return [
    `[使用本地音效] 我要在当前视频里使用音效「${s.name}」（ID: \`${s.id}\`｜分类：${s.category}｜授权：${s.license || 'CC0'}）。`,
    s.absoluteAudioPath ? `- 本地音频文件：\`${s.absoluteAudioPath}\`` : '',
    `- 时长：${s.durationSec || '-'}s｜人声下建议混音电平：${s.underVoiceoverDb ?? -14} dB`,
    s.syncHint ? `- 踩点建议：${s.syncHint}` : '',
    `请调用 \`get_motion_details({ ids: ["${s.id}"] })\` 读取完整音效路径与混音参数，并精准踩点混入我的视频音轨。`,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildWebCaptureAiCommand(siteName, siteUrl, captured) {
  const target = (captured || '').trim() || siteUrl;
  return [
    `[从参考站抓取并下载到本地素材库] 我在「${siteName}」看中了这个素材/组件：`,
    `${target}`,
    `请帮我：`,
    `1. 调用 \`download_to_local_library({ kind: "url", url: ${JSON.stringify(target)}, title: ${JSON.stringify(siteName + ' 捕获素材')} })\` 直接本地下载保存到素材库；`,
    `2. 解析它的视觉动效或音频资源，按需改写成适配 9:16 竖屏与 16:9 横屏的确定性预设或音效入库（调用 \`add_motion_item\` / \`add_sfx_item\`），方便我后续在右侧面板直接预览和做视频复用。`,
  ].join('\n');
}

function buildLocalAssetAiCommand(loc) {
  return [
    `[使用本地库资产] 我要用本地库已下载的单个动效「${loc.name}」（本地 ID: \`${loc.id}\`）。`,
    loc.primaryFilePath ? `- 本地源码文件：\`${loc.primaryFilePath}\`` : `- 本地目录：\`${loc.absoluteDir || loc.folderRel}\``,
    loc.sourceUrl ? `- 原始来源：${loc.sourceUrl}` : '',
    `请直接调用 \`get_motion_details({ ids: ["${loc.id}"] })\` 读取该本地动效的源码文件，并应用到我的视频制作或改写成适配 9:16/16:9 的确定性动效预设。`,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildUiStyleCssVars(u) {
  const tk = u?.tokens || {};
  return [
    `:root {`,
    `  --ui-bg: ${tk.bg || '#090D16'};`,
    `  --ui-bg-2: ${tk.bg2 || tk.bg || '#090D16'};`,
    `  --ui-surface: ${tk.surface || '#FFFFFF'};`,
    `  --ui-border: ${tk.border || '#E4E4E7'};`,
    `  --ui-border-width: ${tk.borderWidth ?? 1}px;`,
    `  --ui-radius: ${tk.radius ?? 16}px;`,
    `  --ui-shadow: ${tk.shadow || 'none'};`,
    `  --ui-text: ${tk.text || '#111827'};`,
    `  --ui-text-muted: ${tk.textMuted || '#6B7280'};`,
    `  --ui-accent: ${tk.accent || '#6366F1'};`,
    `  --ui-accent-2: ${tk.accent2 || '#38BDF8'};`,
    `  --ui-font-heading: ${tk.fontHeading || 'system-ui, sans-serif'};`,
    `  --ui-font-mono: ${tk.fontMono || 'ui-monospace, monospace'};`,
    `}`,
  ].join('\n');
}

// ==================== Real Original Artwork / Screenshot Preview Loader ====================
const stylePreviewDataUriCache = new Map();
const stylePreviewInFlight = new Set();

function isLocalSidecarOrigin() {
  try {
    return (
      typeof window !== 'undefined' &&
      /^https?:$/.test(window.location.protocol) &&
      (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')
    );
  } catch {
    return false;
  }
}

function getStylePreviewAbsPath(u) {
  if (!u) return '';
  if (u.previewImagePath) return String(u.previewImagePath);
  if (u.previewImageRel) {
    const baseDir = String(state.libraryDir || 'assets').replace(/\/+$/, '');
    return `${baseDir}/${String(u.previewImageRel).replace(/^\/+/, '')}`;
  }
  return '';
}

function getStylePreviewSrc(u) {
  if (!u?.previewImageRel) return '';
  const baseName = String(u.previewImageRel).split('/').pop();
  if (!baseName) return '';
  if (isLocalSidecarOrigin()) {
    return `/style-previews/${encodeURIComponent(baseName)}`;
  }
  return stylePreviewDataUriCache.get(u.id) || '';
}

async function hydrateStylePreviewImages(list) {
  if (isLocalSidecarOrigin() || !Array.isArray(list) || !list.length) return;
  const needed = list
    .filter((u) => u?.previewImageRel && !stylePreviewDataUriCache.has(u.id) && !stylePreviewInFlight.has(u.id))
    .map((u) => u.id);
  if (!needed.length) return;
  for (let i = 0; i < needed.length; i += 36) {
    const batch = needed.slice(i, i + 36);
    batch.forEach((id) => stylePreviewInFlight.add(id));
    try {
      const res = await callServer('app_get_style_previews', { ids: batch });
      const previews = res?.previews || {};
      Object.entries(previews).forEach(([id, dataUri]) => {
        if (typeof dataUri === 'string' && dataUri.startsWith('data:image/')) {
          stylePreviewDataUriCache.set(id, dataUri);
          document.querySelectorAll(`img[data-style-preview-img="${CSS.escape(id)}"]`).forEach((img) => {
            if (!img.getAttribute('src')) img.setAttribute('src', dataUri);
          });
        }
      });
    } catch {
      // Fallback handled cleanly by img error / canvas fallback
    } finally {
      batch.forEach((id) => stylePreviewInFlight.delete(id));
    }
  }
}

function attachStyleImgFallbacks(list) {
  const byId = new Map((list || []).map((u) => [u.id, u]));
  document.querySelectorAll('img[data-style-preview-img]').forEach((img) => {
    if (img.dataset.fallbackBound === '1') return;
    img.dataset.fallbackBound = '1';
    img.addEventListener('error', () => {
      const id = img.getAttribute('data-style-preview-img');
      const item = byId.get(id) || state.uiStyles.find((x) => x.id === id);
      const dualStage = img.closest('.skin-dual-stage');
      if (dualStage) {
        const origPane = img.closest('.pane-orig');
        if (origPane) origPane.remove();
        dualStage.classList.add('single-fallback');
        return;
      }
      const wrap = img.closest('.stage-wrap');
      if (!item || !wrap || wrap.querySelector('canvas')) return;
      wrap.classList.remove('has-real-img');
      img.remove();
      const footer = wrap.querySelector('.style-img-footer');
      if (footer) footer.remove();
      const canvas = document.createElement('canvas');
      canvas.className = 'stage-canvas';
      canvas.setAttribute('data-ui-canvas-id', item.id);
      wrap.prepend(canvas);
      canvasMeta.set(canvas, { kind: 'uiStyle', uiStyle: item, t: 0.4, paused: false, speed: 1 });
      io.observe(canvas);
    });
  });
}

function isStrictOriginalCategory(u) {
  const cat = String(u?.category || '');
  return cat === '游戏风格设计' || cat === '网站与产品设计';
}

function getReplicationChannelGuide(u) {
  const cat = String(u?.category || '');
  if (cat === '网站与产品设计' || cat === '经典视觉皮肤') {
    return '【通道 1 · 标杆网站 / 产品 UI 1:1 复刻】使用 `studio-core` React 19 + Tailwind v4 + 本地 18 套开源 UI 仓做 **1:1 像素级代码复刻**（字体字距、毛玻璃折射、高光描边、微交互阻尼），务必先 `read_file` 对照原图自检，禁止偏离原站视觉。';
  }
  if (cat === '游戏风格设计') {
    return '【通道 3 · 游戏 UI 1:1 复刻铁律（严禁瞎创造/廉价模仿假游戏 UI！）】只能二选一：① 直接以游戏真实高清实机原图作为视觉底板承接；② 严格对照原截图逐像素 **1:1 复刻** 游戏内真实 HUD（比例、字体、边角、血条与动效），禁止自由发挥自创假游戏框！出片前必须将「游戏原截图 vs 成片帧」并排视觉验收。';
  }
  return '【通道 2 · 传世名画 / 水墨 / 油画 / 水彩物理笔触引擎】**严禁平滑矢量换色或简笔画硬画名画！** 必须结合本地开源物理笔触引擎（`ink-painting` / `shanshui-webgl` / `shan-shui-inf` / `inkwash-fluid` / `p5-brush` / `fluid-paint-impasto` / `rough-js` / `anisotropic-kuwahara`）+ `studio-core` 物理媒介滤镜（宣纸洇墨 `#vs-filter-ink-bleed` / 干笔飞白 `#vs-filter-dry-feibai` / 水彩积边 `#vs-filter-watercolor-edge` / 油画厚涂 `#vs-filter-oil-impasto`）+ L0 `artwork-scroll-canvas` 真迹运镜 / `physical-ink-canvas` / `oil-impasto-canvas`（如需新场景底图则用本地 CC Switch `gpt-image-2.6` 参考原画生图），真实还原笔触感与整体氛围感！';
}

function openHdImageLightbox(src, title, meta) {
  if (!src) return;
  document.getElementById('hd-img-lightbox')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'hd-img-lightbox';
  overlay.className = 'hd-lightbox-backdrop';
  overlay.innerHTML = `
    <img class="hd-lightbox-img" src="${escapeHtml(src)}" alt="${escapeHtml(title || '')}" />
    <div class="hd-lightbox-caption">
      <span>${escapeHtml(title || '')}</span>
      ${meta ? `<span style="opacity:0.75;">· ${escapeHtml(meta)}</span>` : ''}
      <span style="opacity:0.65;">（点击任意处或按 ESC 关闭）</span>
    </div>
  `;
  const close = () => {
    overlay.remove();
    window.removeEventListener('keydown', onKey);
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  overlay.addEventListener('click', close);
  window.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
}

function buildUiStyleAiCommand(u) {
  const sfxIds = Object.values(u.recommendedSfx || {}).filter(Boolean);
  const ds = u.designSpec || {};
  const ornLine = Array.isArray(ds.ornaments) && ds.ornaments.length ? ds.ornaments.join(' / ') : '';
  const compLine = Array.isArray(ds.componentExamples) && ds.componentExamples.length ? ds.componentExamples.join(' / ') : '';
  const microLines = Array.isArray(ds.microDetails) && ds.microDetails.length
    ? ds.microDetails.map((d, i) => `  ${i + 1}. ${d}`).join('\n')
    : '';
  const absImg = getStylePreviewAbsPath(u);

  return [
    absImg
      ? `🖼️ 参考原图（务必先用 read_file 查看原画/原页面再复刻）：${absImg}${u.previewImageLabel ? `（${u.previewImageLabel}${u.previewImageSource ? ` · ${u.previewImageSource}` : ''}）` : ''}`
      : '',
    `[真实风格复刻 · UI 皮肤与结构基因] 本视频/镜头的视觉与 UI 必须**真实复刻**「${u.name}」（ID: \`${u.id}\`｜结构原型 \`uiArchetype\`: \`${u.uiArchetype || u.cardVariant || 'custom'}\`${ds.microMotif ? `｜细微母题 \`microMotif\`: \`${ds.microMotif}\`` : ''}），**核心是复刻笔触肌理、整体氛围感、容器几何与细节装饰，严禁只换配色！**`,
    `- 工业级视觉复刻通道：${getReplicationChannelGuide(u)}`,
    u.origin ? `- 风格出处：${u.origin}${u.subGroup ? `（${u.subGroup}）` : ''}` : '',
    u.brushwork ? `- 🖌️ 笔触与肌理（Brushwork & Texture，务必复刻）：${u.brushwork}` : '',
    u.atmosphere ? `- 🌫️ 整体氛围感（Atmosphere & Mood，务必复刻）：${u.atmosphere}` : '',
    `- 风格定义：${u.description}`,
    ds.containerShape ? `- 容器造型（Container Shape）：${ds.containerShape}` : '',
    ds.layoutGrammar ? `- 排版语法（Layout Grammar）：${ds.layoutGrammar}` : '',
    ornLine ? `- 标志装饰元素（Ornaments）：${ornLine}` : '',
    ds.typographyRule ? `- 字体与字距规范（Typography）：${ds.typographyRule}` : '',
    ds.motionSignature ? `- 动效气质（Motion Signature）：${ds.motionSignature}` : '',
    compLine ? `- 代表性 UI 组件（Component Examples）：${compLine}` : '',
    microLines ? `- 细微工艺复刻清单（Micro-Details，务必落地到边框/纹理/微装饰/间距）：\n${microLines}` : '',
    u.usageHint ? `- 排版与克制规范：${u.usageHint}` : '',
    u.referenceLibraries?.length ? `- 参考开源 UI 组件库：${u.referenceLibraries.join(' / ')}` : '',
    `- Design Tokens：\n\`\`\`json\n${JSON.stringify(u.tokens || {}, null, 2)}\n\`\`\``,
    sfxIds.length ? `- 推荐配套音效 ID：${sfxIds.map((x) => `\`${x}\``).join(', ')}` : '',
    `请调用 \`get_motion_details({ ids: ${JSON.stringify([u.id, ...sfxIds.slice(0, 3)])} })\` 读取完整结构基因、原图路径与配套 WAV 路径，按上述原作级工业通道与细微工艺要求实现 UI 组件，并保持源码渲染层与 \`document.json\` 参数分离。`,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildStyleKitAiCommand(kit) {
  const roleLines = (kit.roles || []).map((r, i) => {
    const u = state.uiStyles.find((x) => x.id === r.uiStyleId);
    const ds = u?.designSpec || {};
    const absImg = u ? getStylePreviewAbsPath(u) : '';
    const dnaBits = [
      u?.uiArchetype ? `原型:\`${u.uiArchetype}\`` : '',
      ds.microMotif ? `母题:\`${ds.microMotif}\`` : '',
      ds.containerShape ? `造型:${ds.containerShape}` : '',
      Array.isArray(ds.ornaments) && ds.ornaments.length ? `装饰:${ds.ornaments.slice(0, 3).join('、')}` : '',
    ].filter(Boolean).join('｜');
    const microNote = Array.isArray(ds.microDetails) && ds.microDetails.length
      ? `\n   - 细微工艺：${ds.microDetails.join('；')}`
      : '';
    const imgNote = absImg ? `\n   - 🖼️ 参考原图（先 read_file 审阅再复刻）：${absImg}` : '';
    const craftNote = u?.brushwork || u?.atmosphere
      ? `\n   - 🖌️ 笔触与氛围：${[u.brushwork ? `笔触=${u.brushwork}` : '', u.atmosphere ? `氛围=${u.atmosphere}` : ''].filter(Boolean).join('｜')}`
      : '';
    const chNote = u ? `\n   - 复刻通道：${getReplicationChannelGuide(u)}` : '';
    return `${i + 1}. **${r.label}**（占比 ${r.ratio || '-'}）→ \`${r.uiStyleId}\` ${u ? u.name : ''}：${r.note || ''}${imgNote}${craftNote}${dnaBits ? `\n   - 结构基因：${dnaBits}` : ''}${microNote}${chNote}`;
  });
  const sfxIds = Object.values(kit.sfxPalette || {}).filter(Boolean);
  return [
    `[锁定项目风格方案 Style Kit] 本次视频严格锁定共享素材库方案「${kit.name}」（Kit ID: \`${kit.id}\`｜模式：${kit.mode === 'single' ? '单风格全片锁死' : `限定 ${roleLines.length} 套角色风格色板`}）。请遵循**原作级视觉复刻三大工业通道**，完整复刻各角色的容器几何、排版语法、标志装饰与细微工艺（名画用 L0 \`artwork-scroll-canvas\` 真实原画运镜，网站用 React/Tailwind 1:1 像素复刻，游戏用 L0 纵深+L1 精准 HUD 并与原图并排自检）。`,
    `- 方案说明：${kit.description}`,
    `### 风格角色分配与真实 UI 结构基因（严禁超出以下限定风格）`,
    ...roleLines,
    kit.defaultPacingId ? `- 默认剪辑节奏模板：\`${kit.defaultPacingId}\`（直接按节奏收集控速，不手调复杂曲线）` : '',
    `- 默认 5 槽位音色包：${sfxIds.map((x) => `\`${x}\``).join(', ')}`,
    `请先调用 \`get_style_kit({ id: "${kit.id}" })\` 读取全部原图路径、UI Design Tokens、\`uiArchetype\` / \`designSpec\` 与本地 WAV 绝对路径，并采用「源码模块 + document.json 参数分离」结构生成视频。`,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildMarkerSurgicalPrompt(markers, targetName, targetId) {
  const ui = getActiveUiStyle();
  const lines = [
    `[AI 画面点选精准微调] 请只针对「${targetName}」（ID: \`${targetId}\`）做以下局部微调，不要重写其他已满意部分，并保持代码模块与参数配置分离：`,
    ui ? `- 当前 UI 风格：${ui.name}（\`${ui.id}\`）` : '',
    '',
    ...markers.map(
      (mk, i) => `${i + 1}. **标记 #${i + 1}** @ \`${mk.timeSec.toFixed(2)}s\`｜画面坐标 \`(x: ${mk.xPct}%, y: ${mk.yPct}%)\`：${mk.note}`
    ),
  ];
  return lines.filter((l) => l !== '').join('\n');
}

function getBasketSelectionSnapshot() {
  const kit = getActiveKit();
  const activeUi = getActiveUiStyle();
  const selectedMotions = state.motions.filter((m) => state.selectedIds.has(m.id));
  const selectedLocalItems = state.localItems.filter((l) => state.selectedLocalIds.has(l.id));
  const localSlot1 = [];
  const localSlot2Ui = [];
  const localSlot2Pacing = [];
  const localSlot3Sfx = [];
  for (const loc of selectedLocalItems) {
    const cls = classifyLocalItem(loc);
    if (cls === 'ui-styles') localSlot2Ui.push(loc);
    else if (cls === 'pacing') localSlot2Pacing.push(loc);
    else if (cls === 'sfx') localSlot3Sfx.push(loc);
    else localSlot1.push(loc);
  }
  const selectedVideoKitBlocks = getVideoUiKitScenes().filter((b) => state.selectedVideoKitTypes.has(b.type));
  const selectedUiStyles = state.uiStyles.filter((u) => state.selectedUiStyleIds.has(u.id));
  const selectedUiComps = Array.from(state.selectedUiCompIds.values());
  const selectedPacings = state.pacings.filter((p) => state.selectedPacingIds.has(p.id));
  const selectedSfx = state.sfxItems.filter((s) => state.selectedSfxIds.has(s.id));
  const selectedRefs = state.references.filter((r) => state.selectedRefIds.has(r.id));

  const slot1Count = selectedMotions.length + localSlot1.length + selectedVideoKitBlocks.length;
  const fallbackActiveUi = selectedUiStyles.length === 0 && activeUi ? activeUi : null;
  const slot2ExplicitCount =
    selectedUiStyles.length +
    localSlot2Ui.length +
    localSlot2Pacing.length +
    selectedUiComps.length +
    selectedPacings.length +
    selectedRefs.length;
  const slot2DisplayCount = slot2ExplicitCount + (fallbackActiveUi ? 1 : 0);
  const slot3Count = selectedSfx.length + localSlot3Sfx.length;
  const totalCount = slot1Count + slot2DisplayCount + slot3Count + state.aiMarkers.length;

  return {
    kit,
    activeUi,
    fallbackActiveUi,
    selectedMotions,
    selectedLocalItems,
    localSlot1,
    localSlot2Ui,
    localSlot2Pacing,
    localSlot3Sfx,
    selectedVideoKitBlocks,
    selectedUiStyles,
    selectedUiComps,
    selectedPacings,
    selectedSfx,
    selectedRefs,
    slot1Count,
    slot2ExplicitCount,
    slot2DisplayCount,
    slot3Count,
    totalCount,
  };
}

function getRecommendedSfxForRecipe() {
  const firstPickedSkin = state.uiStyles.find((u) => state.selectedUiStyleIds.has(u.id)) || null;
  const ui = getActiveUiStyle() || firstPickedSkin;
  const kit = getActiveKit();
  const palette = kit?.sfxPalette || ui?.recommendedSfx || {
    whoosh: 'sfx-whoosh-fast-soft',
    pop: 'sfx-pop-medium-bubble',
    impact: 'sfx-impact-deep-soft',
    click: 'sfx-click-button-soft',
    data: 'sfx-data-bar-grow',
  };
  const selectedMotions = state.motions.filter((m) => state.selectedIds.has(m.id));
  const selectedLocals = state.localItems.filter((l) => state.selectedLocalIds.has(l.id));
  const selectedBlocks = getVideoUiKitScenes().filter((b) => state.selectedVideoKitTypes.has(b.type));
  const wantedSlots = new Set();
  for (const m of [...selectedMotions, ...selectedLocals, ...selectedBlocks]) {
    const txt = `${m.category || ''} ${m.name || ''} ${(m.tags || []).join(' ')}`.toLowerCase();
    if (/钩子|转场|切镜|滑|卡点|whoosh|swipe|hook/.test(txt)) wantedSlots.add('whoosh');
    if (/重击|盖章|实锤|drop|冲击|反转|暴击|fx/.test(txt)) wantedSlots.add('impact');
    if (/弹幕|气泡|弹窗|卡片|ui|列表|通知|card|mockup/.test(txt)) wantedSlots.add('pop');
    if (/数据|价格|数字|图表|排行|柱状|k线|data|chart/.test(txt)) wantedSlots.add('data');
    if (/打字|键盘|代码|按钮|点击|click/.test(txt)) wantedSlots.add('click');
  }
  if (wantedSlots.size === 0) {
    wantedSlots.add('whoosh');
    wantedSlots.add('pop');
    wantedSlots.add('impact');
  }
  const slotLabels = { whoosh: '转场', pop: '弹窗', impact: '重击', click: '点击', data: '数据' };
  const sfxMap = new Map(state.sfxItems.map((s) => [s.id, s]));
  const out = [];
  for (const slot of ['whoosh', 'impact', 'pop', 'data', 'click']) {
    if (!wantedSlots.has(slot) && out.length >= 3) continue;
    const sid = palette[slot];
    const item = sid && sfxMap.get(sid);
    if (item && !out.some((x) => x.item.id === item.id)) {
      out.push({ slot, slotLabel: slotLabels[slot] || slot, item });
    }
  }
  return out.slice(0, 4);
}

// MCP App Initialization
const app = new App({ name: 'MotionLibrary', version: '4.0.0' }, {});

function applyHostContext(_ctx) {
  // Enforce Apple Clean White & Silver-Gray light theme regardless of host dark mode
  try {
    applyDocumentTheme('light');
  } catch {}
  document.documentElement.setAttribute('data-theme', 'light');
  document.documentElement.classList.remove('dark');
}

function normalizeTabRoute(rawTab) {
  if (rawTab === 'local') {
    state.motionSourceFilter = 'local';
    return 'library';
  }
  return rawTab || 'workbench';
}

function ingestStatePayload(sc, applyInitial = false) {
  if (!sc || typeof sc !== 'object') return;
  if (sc.libraryDir) state.libraryDir = sc.libraryDir;
  if (sc.workspaceDir) state.workspaceDir = sc.workspaceDir;
  if (Array.isArray(sc.motions)) {
    state.loading = false;
    state.motions = sc.motions;
  }
  if (Array.isArray(sc.uiStyles)) state.uiStyles = sc.uiStyles;
  if (Array.isArray(sc.styleKits)) state.styleKits = sc.styleKits;
  if ('activeKitId' in sc) {
    state.activeKitId = sc.activeKitId || null;
    const kit = getActiveKit();
    if (kit?.roles?.length) {
      const allowed = kit.roles.map((r) => r.uiStyleId);
      if (!state.activeUiStyleId || !allowed.includes(state.activeUiStyleId)) {
        state.activeKitRoleIdx = 0;
        state.activeUiStyleId = kit.roles[0].uiStyleId;
      }
    }
  }
  if (Array.isArray(sc.pacings)) state.pacings = sc.pacings;
  if (Array.isArray(sc.sfxItems)) state.sfxItems = sc.sfxItems;
  if (Array.isArray(sc.references)) state.references = sc.references;
  if (Array.isArray(sc.localItems)) state.localItems = sc.localItems;
  if (sc.uiComponentIndexSummary) state.uiComponentIndexSummary = sc.uiComponentIndexSummary;
  if (sc.videoUiKit) state.videoUiKit = sc.videoUiKit;
  if (Array.isArray(sc.videoProjects)) state.videoProjects = sc.videoProjects;
  if (sc.stats) state.stats = sc.stats;

  // Sync workbench defaults when kits/pacings arrive
  if (!state.wb.selectedKitId && state.styleKits.length > 0) {
    const defaultKit = state.styleKits.find((k) => k.id === state.activeKitId) || state.styleKits[0];
    if (defaultKit) {
      state.wb.selectedKitId = defaultKit.id;
      if (!state.wb.selectedPacingId && defaultKit.defaultPacingId) {
        state.wb.selectedPacingId = defaultKit.defaultPacingId;
      }
      const pacingObj = state.pacings.find((p) => p.id === state.wb.selectedPacingId);
      state.wb.bpm = Number(defaultKit.recommendedBpm?.ideal || pacingObj?.bpm || state.wb.bpm || 120);
    }
  }
  if (!state.wb.selectedPacingId && state.pacings.length > 0) {
    state.wb.selectedPacingId = state.pacings[0].id;
  }

  if (applyInitial) {
    if (sc.initialTab) {
      state.tab = normalizeTabRoute(sc.initialTab);
    }
    if (sc.initialCategory) state.category = sc.initialCategory;
    if (typeof sc.initialSearch === 'string') state.search = sc.initialSearch;
    if (sc.initialOpenUrl) {
      const matched = (state.references || []).find((r) => r.url === sc.initialOpenUrl || sc.initialOpenUrl.startsWith(r.url));
      state.activeWebview = {
        refId: matched?.id,
        name: matched?.name || sc.initialOpenUrl,
        url: sc.initialOpenUrl,
        embeddable: matched ? matched.embeddable !== false : true,
      };
    }
  }
  render();
  if (sc.deferredLoad) {
    refreshState(true);
  }
}

// Register handlers BEFORE connect()
app.ontoolinput = ({ arguments: args }) => {
  state.explicitToolTab = args?.tab || null;
  if (args?.tab) {
    state.activeWebview = null;
    state.tab = normalizeTabRoute(args.tab);
  }
  if (args?.category) state.category = args.category;
  if (args?.search) state.search = args.search;
  if (args?.openUrl) {
    const matched = (state.references || []).find((r) => r.url === args.openUrl || args.openUrl.startsWith(r.url));
    state.activeWebview = {
      refId: matched?.id,
      name: matched?.name || args.openUrl,
      url: args.openUrl,
      embeddable: matched ? matched.embeddable !== false : true,
    };
  }
  render();
};

app.ontoolresult = (result) => {
  if (result?.structuredContent) {
    if (!result.structuredContent.initialOpenUrl) {
      state.activeWebview = null;
    }
    ingestStatePayload(result.structuredContent, true);
  }
};

app.onhostcontextchanged = (ctx) => {
  applyHostContext(ctx);
};

async function callServer(name, args = {}) {
  const res = await app.callServerTool({ name, arguments: args });
  return res?.structuredContent;
}

let inflightRefresh = null;
async function refreshState(silent = false) {
  if (inflightRefresh) return inflightRefresh;
  inflightRefresh = (async () => {
    try {
      const sc = await callServer('app_get_state', {});
      ingestStatePayload(sc, false);
      if (!silent) showToast('已同步本地库与素材清单');
    } catch (err) {
      if (!silent) showToast('同步失败：' + String(err.message || err));
    } finally {
      inflightRefresh = null;
    }
  })();
  return inflightRefresh;
}

async function triggerDownload(key, payload) {
  if (state.downloadingKey) return;
  state.downloadingKey = key;
  render();
  try {
    const sc = await callServer('app_download_local', payload);
    state.downloadingKey = null;
    ingestStatePayload(sc, false);
    const dl = sc?.lastDownloaded;
    if (dl) {
      const matchedLoc = state.localItems.find((x) => x.id === dl.id) || dl;
      const targetTab = classifyLocalItem(matchedLoc);
      const tabNames = {
        library: '动效库',
        'ui-styles': 'UI风格与组件',
        'vibe-motion': 'Vibe',
        sfx: '音效库',
        pacing: '剪辑节奏',
      };
      const targetLabel = tabNames[targetTab] || '动效库';
      state.lastDownloadNotice = {
        name: dl.name,
        targetTab,
        targetLabel,
        subTab: targetTab === 'ui-styles' ? 'local-ui' : null,
      };
      render();
      showToast(`已下载「${dl.name}」并归入「${targetLabel}」`);
    } else {
      showToast('已下载到本地素材库');
    }
  } catch (err) {
    state.downloadingKey = null;
    render();
    showToast('本地下载失败：' + String(err.message || err));
  }
}

async function sendPromptToChat(text, fallbackToast = '已复制到剪贴板，粘贴给 AI 即可') {
  if (state.hostCaps?.message) {
    try {
      await app.sendMessage({ role: 'user', content: [{ type: 'text', text }] });
      showToast('已直接发送到当前对话');
      return;
    } catch {}
  }
  await copyText(text);
  showToast(fallbackToast);
}

function buildSelectionPrompt() {
  const snap = getBasketSelectionSnapshot();
  const {
    kit,
    activeUi,
    selectedMotions,
    localSlot1,
    localSlot2Ui,
    localSlot2Pacing,
    localSlot3Sfx,
    selectedVideoKitBlocks,
    selectedUiStyles,
    selectedUiComps,
    selectedPacings,
    selectedSfx,
    selectedRefs,
  } = snap;

  const effectiveSkins = selectedUiStyles.length > 0 ? selectedUiStyles : activeUi ? [activeUi] : [];
  const autoSfx = selectedSfx.length === 0 && localSlot3Sfx.length === 0 ? getRecommendedSfxForRecipe().map((x) => x.item) : [];
  const finalSfx = selectedSfx.length > 0 ? selectedSfx : autoSfx;
  const allDetailIds = Array.from(
    new Set([
      ...(kit ? [kit.id] : []),
      ...effectiveSkins.map((u) => u.id),
      ...selectedPacings.map((p) => p.id),
      ...selectedMotions.map((m) => m.id),
      ...localSlot1.map((l) => l.id),
      ...localSlot2Ui.map((l) => l.id),
      ...localSlot2Pacing.map((l) => l.id),
      ...localSlot3Sfx.map((l) => l.id),
      ...selectedUiComps.map((c) => c.id),
      ...finalSfx.map((s) => s.id),
    ])
  );
  const ratioLabel = state.aspectRatio === '9:16' ? '9:16 竖屏（1080×1920）' : '16:9 横屏（1920×1080）';

  const summaryParts = [];
  if (kit) summaryParts.push(`**项目风格锁「${kit.name}」**`);
  const slot1Total = selectedMotions.length + localSlot1.length;
  if (slot1Total) summaryParts.push(`**${slot1Total} 个动效/Vibe**`);
  if (selectedVideoKitBlocks.length) summaryParts.push(`**${selectedVideoKitBlocks.length} 个 60fps UI 积木**`);
  if (effectiveSkins.length) summaryParts.push(`**${effectiveSkins.length} 套视觉皮肤**`);
  if (localSlot2Ui.length) summaryParts.push(`**${localSlot2Ui.length} 个本地 UI 仓/笔触引擎**`);
  if (selectedUiComps.length) summaryParts.push(`**${selectedUiComps.length} 个开源源码组件**`);
  const pacingTotal = selectedPacings.length + localSlot2Pacing.length;
  if (pacingTotal) summaryParts.push(`**${pacingTotal} 套剪辑节奏**`);
  if (selectedRefs.length) summaryParts.push(`**${selectedRefs.length} 个参考站**`);
  const sfxTotal = finalSfx.length + localSlot3Sfx.length;
  if (sfxTotal) summaryParts.push(`**${sfxTotal} 个对应音效**`);

  const lines = [
    `[全库通用制作配方：动效 · 积木 · 视觉皮肤 · 本地引擎/源码 · 节奏 · 音效] 我从共享素材库（\`${state.libraryDir}\`）搭配了 ${summaryParts.join(' + ') || '以下资产'}：`,
    `- 目标画幅：${ratioLabel}`,
    `- 工程协作约束：采用「模块化渲染代码 + \`document.json\` 可调参数分离」结构，快慢张弛按选定剪辑节奏模板控制；如含艺术名画/游戏/官网皮肤，严格遵循原作原图参考与三大工业复刻通道。`,
  ];
  if (state.basketNote.trim()) lines.push(`- 制作备注：${state.basketNote.trim()}`);

  if (kit) {
    lines.push('', `### 项目风格锁（${kit.mode === 'single' ? '单风格全片统一' : '限定多风格角色色板'}）`);
    lines.push(`- 方案：**${kit.name}**（ID: \`${kit.id}\`）— ${kit.description}`);
    (kit.roles || []).forEach((r, idx) => {
      const u = state.uiStyles.find((x) => x.id === r.uiStyleId);
      lines.push(`  ${idx + 1}. **${r.label}**（${r.ratio || '-'}）→ \`${r.uiStyleId}\` ${u ? u.name : ''}：${r.note || ''}`);
    });
  }

  if (selectedMotions.length > 0 || localSlot1.length > 0 || selectedVideoKitBlocks.length > 0) {
    lines.push('', '### ① 动效 · 60fps 积木 · Vibe 资产（怎么动 / 用哪套骨架）');
    let idx = 1;
    selectedMotions.forEach((m) => {
      const fileInfo = m.absoluteFilePath ? `本地文件：\`${m.absoluteFilePath}\`` : m.repoUrl ? `仓库：${m.repoUrl}` : '';
      const badge = m.source === 'vibe-motion' ? 'Vibe Motion' : '内置动效';
      lines.push(`${idx++}. **[${badge}] ${m.name}**（ID: \`${m.id}\`｜技术栈：${(m.stacks || []).join(' / ') || '-'}）\n   - 效果：${m.description}${fileInfo ? `\n   - ${fileInfo}` : ''}`);
    });
    localSlot1.forEach((loc) => {
      const pathStr = loc.primaryFilePath || loc.absoluteDir || loc.folderRel || '';
      const badge = classifyLocalItem(loc) === 'vibe-motion' ? '本地 Vibe 仓' : '本地动效';
      lines.push(`${idx++}. **[${badge}] ${loc.name}**（ID: \`${loc.id}\`${loc.sourceRepo ? `｜来源：${loc.sourceRepo}` : ''}）\n   - 说明：${loc.description || loc.summary || '-'}${pathStr ? `\n   - 本地路径：\`${pathStr}\`` : ''}`);
    });
    selectedVideoKitBlocks.forEach((b) => {
      lines.push(`${idx++}. **[60fps 确定性积木] ${b.name}**（\`type: "${b.type}"\`｜来源：${b.sourceLib || 'video-ui-kit'}｜默认 ${b.defaultBeats || 4} 拍 · ${b.defaultThemeRole || 'primary'}）\n   - 用途：${b.description || '-'}`);
    });
  }

  if (effectiveSkins.length > 0) {
    lines.push('', `### ② 选定的视觉皮肤与结构基因（共 ${effectiveSkins.length} 套 · 严禁只换配色）`);
    effectiveSkins.forEach((u, idx) => {
      const ds = u.designSpec || {};
      const absImg = getStylePreviewAbsPath(u);
      lines.push(
        `${idx + 1}. **${u.name}**（ID: \`${u.id}\`｜分类：${u.category}${u.subGroup ? ` / ${u.subGroup}` : ''}｜原型：\`${u.uiArchetype || u.cardVariant || 'custom'}\`${ds.microMotif ? `｜母题：\`${ds.microMotif}\`` : ''}）`
      );
      if (absImg) {
        lines.push(`   - 🖼️ 参考原图（务必先 \`read_file\` 审阅再复刻）：\`${absImg}\``);
      }
      lines.push(`   - 工业级视觉复刻通道：${getReplicationChannelGuide(u)}`);
      if (u.brushwork) lines.push(`   - 🖌️ 笔触与肌理：${u.brushwork}`);
      if (u.atmosphere) lines.push(`   - 🌫️ 整体氛围感：${u.atmosphere}`);
      lines.push(`   - 视觉规范：${u.description}`);
      if (ds.containerShape) lines.push(`   - 容器造型：${ds.containerShape}`);
      if (ds.layoutGrammar) lines.push(`   - 排版语法：${ds.layoutGrammar}`);
      if (Array.isArray(ds.ornaments) && ds.ornaments.length) lines.push(`   - 标志装饰：${ds.ornaments.join(' / ')}`);
      if (u.usageHint) lines.push(`   - 克制规范：${u.usageHint}`);
      lines.push(`   - Design Tokens：\n\`\`\`json\n${JSON.stringify(u.tokens || {}, null, 2)}\n\`\`\``);
    });
  }

  if (localSlot2Ui.length > 0) {
    lines.push('', `### 本地开源 UI 仓库 / 物理笔触与水墨引擎 / UI 组件（共 ${localSlot2Ui.length} 项）`);
    localSlot2Ui.forEach((loc, idx) => {
      const pathStr = loc.primaryFilePath || loc.absoluteDir || loc.folderRel || '';
      lines.push(`${idx + 1}. **${loc.name}**（ID: \`${loc.id}\`${loc.sourceRepo ? `｜分类：${loc.sourceRepo}` : ''}）\n   - 说明：${loc.description || loc.summary || '-'}${pathStr ? `\n   - 本地路径：\`${pathStr}\`` : ''}`);
    });
  }

  if (selectedUiComps.length > 0) {
    lines.push('', `### 选定的开源 UI 源码组件（共 ${selectedUiComps.length} 个 · 请帧化为 60fps 确定性组件）`);
    selectedUiComps.forEach((c, idx) => {
      lines.push(`${idx + 1}. **${c.name}**（ID: \`${c.id}\`｜仓库：\`${c.repo}\`｜分类：${c.category || 'ui'}｜T${c.tier || 2}）\n   - 源码路径：\`${c.absolutePath || `${c.repo}/${c.relPath}`}\``);
    });
  }

  if (selectedPacings.length > 0 || localSlot2Pacing.length > 0) {
    lines.push('', '### 剪辑节奏骨架（直接替代手动调速）');
    let idx = 1;
    selectedPacings.forEach((p) => {
      const segSummary = (p.segments || []).map((s) => `${s.label}(${s.sec}s)`).join(' → ');
      lines.push(`${idx++}. **${p.name}**（ID: \`${p.id}\`｜BPM：${p.bpm || '-'}｜切镜：${p.cutInterval || '-'}）\n   - 节奏时间轴：${segSummary}`);
    });
    localSlot2Pacing.forEach((loc) => {
      lines.push(`${idx++}. **[本地节奏] ${loc.name}**（ID: \`${loc.id}\`）\n   - 本地路径：\`${loc.primaryFilePath || loc.absoluteDir || loc.folderRel}\``);
    });
  }

  if (selectedRefs.length > 0) {
    lines.push('', `### 参考站与灵感来源（共 ${selectedRefs.length} 个）`);
    selectedRefs.forEach((r, idx) => {
      lines.push(`${idx + 1}. **${r.name}**（分类：${r.category}）— ${r.url}\n   - 特点：${r.description}`);
    });
  }

  if (finalSfx.length > 0 || localSlot3Sfx.length > 0) {
    lines.push('', `### ③ 对应本地 CC0 音效（怎么响${selectedSfx.length === 0 && localSlot3Sfx.length === 0 ? ' · 已按当前配方智能匹配' : ''}）`);
    let idx = 1;
    finalSfx.forEach((s) => {
      lines.push(`${idx++}. **${s.name}**（ID: \`${s.id}\`｜时长：${s.durationSec}s｜人声下：${s.underVoiceoverDb ?? -14} dB）${s.absoluteAudioPath ? `\n   - 本地 WAV：\`${s.absoluteAudioPath}\`` : ''}`);
    });
    localSlot3Sfx.forEach((loc) => {
      lines.push(`${idx++}. **[本地音效] ${loc.name}**（ID: \`${loc.id}\`）\n   - 本地路径：\`${loc.primaryFilePath || loc.absoluteDir || loc.folderRel}\``);
    });
  }

  if (state.aiMarkers.length > 0) {
    lines.push('', '### 📍 画面点选 AI 精准微调标记');
    state.aiMarkers.forEach((mk, idx) => {
      lines.push(`${idx + 1}. [${mk.targetName}] @ \`${mk.timeSec.toFixed(2)}s\` 坐标 \`(x:${mk.xPct}%, y:${mk.yPct}%)\`：${mk.note}`);
    });
  }

  lines.push(
    '',
    `请优先调用 \`get_motion_details\`（参数 \`ids: ${JSON.stringify(allDetailIds)}\`）${kit ? `与 \`get_style_kit({ id: "${kit.id}" })\`` : ''} 读取完整动效源码、原图路径、笔触/氛围基因、本地引擎路径与 WAV 路径，按此全套配方直接制作与混音。`
  );
  return lines.filter((l) => l !== '').join('\n');
}

async function sendBasketToWorkbench() {
  const snap = getBasketSelectionSnapshot();
  const added = [];

  if (snap.selectedUiStyles.length > 0) {
    const firstSkin = snap.selectedUiStyles[0];
    state.activeUiStyleId = firstSkin.id;
    const matchedKit = state.styleKits.find((k) => (k.roles || [])[0]?.uiStyleId === firstSkin.id);
    if (matchedKit) {
      state.wb.selectedKitId = matchedKit.id;
    } else {
      try {
        const sc = await callServer('app_save_style_kit', {
          name: `${firstSkin.name.split('·')[0].trim()} · 单风格锁`,
          mode: 'single',
          description: firstSkin.description || `基于「${firstSkin.name}」创建的单风格视觉锁`,
          roles: [{ role: 'primary', label: '全片主视觉', ratio: '100%', uiStyleId: firstSkin.id, note: firstSkin.origin || firstSkin.category || '' }],
          activate: true,
        });
        ingestStatePayload(sc, false);
        if (sc?.activeKitId) state.wb.selectedKitId = sc.activeKitId;
      } catch {}
    }
    added.push(`视觉皮肤「${firstSkin.name.split('·')[0].trim()}」${snap.selectedUiStyles.length > 1 ? `等${snap.selectedUiStyles.length}套` : ''}`);
  }

  if (snap.selectedPacings.length > 0) {
    const p = snap.selectedPacings[0];
    state.wb.selectedPacingId = p.id;
    if (p.bpm) state.wb.bpm = Number(p.bpm);
    added.push(`节奏「${p.name.split('·')[0].trim()}」`);
  }

  if (snap.selectedVideoKitBlocks.length > 0) {
    for (const b of snap.selectedVideoKitBlocks) {
      state.wb.scenes.push(createSceneFromBlock(b));
    }
    added.push(`${snap.selectedVideoKitBlocks.length} 个 60fps 积木`);
  }

  if (snap.selectedUiComps.length > 0) {
    const fallbackBlock = getVideoUiKitScenes().find((b) => b.type === 'ui-glass-feature-stack') || FALLBACK_VIDEO_UI_KIT[0];
    for (const comp of snap.selectedUiComps) {
      state.wb.scenes.push(
        createSceneFromBlock(fallbackBlock, {
          title: `${comp.name} (${comp.repo})`,
          isL0Climax: true,
          customSourceRef: `${comp.repo}/${comp.relPath}`,
          props: { title: comp.name, sourceComponentId: comp.id, sourceRepo: comp.repo, relPath: comp.relPath },
        })
      );
    }
    added.push(`${snap.selectedUiComps.length} 个源码组件`);
  }

  state.tab = 'workbench';
  state.prevTab = 'workbench';
  state.wb.step = snap.selectedVideoKitBlocks.length > 0 || snap.selectedUiComps.length > 0 || snap.selectedPacings.length > 0 ? 3 : snap.selectedUiStyles.length > 0 ? 2 : 3;
  render();
  showToast(`🎬 已送入整片工作台：${added.join(' + ') || '已同步当前已选配方'}`);
}

function matchesUiSkinCategory(u, cat) {
  if (!cat || cat === '全部') return true;
  if (cat === '★ 已收藏') return Boolean(u.favorite);
  if (cat === '🌐 开源 UI 库与灵感站') return false;
  if (cat === '中国传统名画与工艺') {
    const tags = Array.isArray(u.tags) ? u.tags.map((t) => String(t)) : [];
    if (tags.some((t) => /中国传统|中国名画|传世名画|中国工艺|故宫|千里江山|万里江山/.test(t))) return true;
    const id = String(u.id || '').toLowerCase();
    return /wangximeng|zhangzeduan|huanggongwang|fankuan|guoxi|huizong|guhongzhong|gukaizhi|zhoufang|zhaomengfu|tangyin|langshining|qibaishi|zhangdaqian|xubeihong|wuguanzhong|dunhuang|yonglegong|forbidden-city|cloisonne|celadon|porcelain|lacquer|ancient-book/.test(id);
  }
  const c = String(u.category || '');
  if (cat === '艺术品与流派设计') return c === '艺术品与流派设计' || c === '艺术品与流派';
  if (cat === '经典视觉皮肤') {
    const newMain = new Set(['优秀艺术家画风', '游戏风格设计', '网站与产品设计', '艺术品与流派设计', '艺术品与流派']);
    return c === '经典视觉皮肤' || !newMain.has(c);
  }
  return c === cat;
}

function matchesArtistRegion(u, region) {
  if (!region || region === 'all') return true;
  const tags = Array.isArray(u.tags) ? u.tags.map((t) => String(t)) : [];
  if (tags.includes(region)) return true;
  const meta = `${u.subGroup || ''} ${u.origin || ''} ${u.name || ''} ${tags.join(' ')}`;
  if (region === '中国美术史') {
    return /中国传统|中国水墨|宋代青绿|中国名画|国画|北宋|南宋|元代|明代|清代|唐代|五代|东晋|齐白石|张大千|王希孟|徐悲鸿|吴冠中|张择端|黄公望|范宽|郭熙|宋徽宗|顾闳中|顾恺之|周昉|赵孟頫|唐寅|郎世宁|八大山人|石涛|徐渭|龚贤|弘仁|倪瓒|李唐|马远|梁楷|仇英|陈洪绶|金农|吴昌硕|林风眠|潘天寿|傅抱石/.test(meta);
  }
  if (region === '日本美术史') {
    return /日本|浮世绘|江户|琳派|新版画|吉卜力|宫崎骏|新海诚|今敏|大友克洋|天野喜孝|空山基|草间弥生|村上隆|奈良美智|盐田千春|杉本博司|葛饰北斋|歌川广重|川濑巴水|长谷川等伯|尾形光琳|俵屋宗达|伊藤若冲|吉田博|月冈芳年|横山大观/.test(meta);
  }
  if (region === '西方与世界美术史') {
    return !matchesArtistRegion(u, '中国美术史') && !matchesArtistRegion(u, '日本美术史');
  }
  return true;
}

function matchesGameSub(u, sub) {
  if (!sub || sub === 'all') return true;
  const tags = Array.isArray(u.tags) ? u.tags.map((t) => String(t)) : [];
  if (tags.includes(sub)) return true;
  const officialGameSubs = ['独立艺术手绘', '像素与复古', '3A史诗与科幻', '东方国风与潮流'];
  if (tags.some((t) => officialGameSubs.includes(t))) return false;
  const meta = `${u.subGroup || ''} ${u.origin || ''} ${u.name || ''} ${u.description || ''} ${tags.join(' ')}`.toLowerCase();
  if (sub === '像素与复古') return /像素|pixel|16-bit|8-bit|1-bit|hd-2d|复古|街机|gb|dmg|crt|katana|blasphemous|celeste|stardew|undertale|dead cells|obra dinn|animal well|sea of stars|hyper light|octopath|cuphead/.test(meta);
  if (sub === '东方国风与潮流') return /国风|水墨|和风|浮世绘|中国传统|东亚|jrpg|道朋克|悟空|只狼|对马岛|大神|墨境|师父|三伏|九日|女神异闻录|绝区零|明日方舟|崩坏|蔚蓝|逆转裁判|十三机兵|怪物猎人|街头霸王|persona|sekiro|okami|tsushima|sifu|sanfu|nine sols|realm of ink/.test(meta);
  if (sub === '3A史诗与科幻') return /3a|史诗|科幻|赛博|魂系|开放世界|战术|赛车|艾尔登|赛博朋克|死亡搁浅|尼尔|控制|生化奇兵|命运|暗喻幻想|镜之边缘|传送门|血源|大镖客|生还者|巫师|博德之门|无人深空|耻辱|elden|cyberpunk|stranding|nier|bioshock|destiny|metaphor|mirror|portal|bloodborne|witcher|baldur|dishonored/.test(meta);
  if (sub === '独立艺术手绘') return /独立|手绘|水彩|绘本|解谜|艺术|空洞骑士|哈迪斯|纪念碑谷|极乐迪斯科|茶杯头|gris|journey|ori|firewatch|inside|kentucky|nightmares|stray|sable|neon white|hi-fi|darkest|inscryption|outer wilds|balatro|pentiment|gorogoa/.test(meta);
  return true;
}

function getFilteredUiStyles() {
  const q = state.search.trim().toLowerCase();
  return state.uiStyles.filter((u) => {
    if (!matchesUiSkinCategory(u, state.category)) return false;
    if (state.category === '优秀艺术家画风' && state.artistRegionFilter && state.artistRegionFilter !== 'all') {
      if (!matchesArtistRegion(u, state.artistRegionFilter)) return false;
    }
    if (state.category === '游戏风格设计' && state.gameSubFilter && state.gameSubFilter !== 'all') {
      if (!matchesGameSub(u, state.gameSubFilter)) return false;
    }
    if (q) {
      const ds = u.designSpec || {};
      const hay = `${u.id} ${u.name} ${u.enName || ''} ${u.origin || ''} ${u.subGroup || ''} ${u.category || ''} ${u.brushwork || ''} ${u.atmosphere || ''} ${u.cardVariant || ''} ${u.uiArchetype || ''} ${ds.microMotif || ''} ${ds.containerShape || ''} ${ds.layoutGrammar || ''} ${ds.typographyRule || ''} ${ds.motionSignature || ''} ${ds.previewCaption || ''} ${(ds.ornaments || []).join(' ')} ${(ds.componentExamples || []).join(' ')} ${(ds.microDetails || []).join(' ')} ${u.tokens?.pattern || ''} ${u.description || ''} ${u.usageHint || ''} ${(u.tags || []).join(' ')} ${(u.referenceLibraries || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function buildGroupedUiStyleOptions(selId, allowEmpty = false, emptyLabel = '（不使用 / 留空）') {
  const groups = [
    { cat: '优秀艺术家画风', label: '🎨 优秀艺术家画风' },
    { cat: '游戏风格设计', label: '🎮 游戏风格设计' },
    { cat: '网站与产品设计', label: '🌐 网站与产品设计' },
    { cat: '艺术品与流派设计', label: '🏛️ 艺术品与流派' },
    { cat: '经典视觉皮肤', label: '✨ 经典视觉皮肤' },
  ];
  const emptyOpt = allowEmpty ? `<option value="" ${!selId ? 'selected' : ''}>${escapeHtml(emptyLabel)}</option>` : '';
  const body = groups
    .map((g) => {
      const items = state.uiStyles.filter((u) => matchesUiSkinCategory(u, g.cat));
      if (!items.length) return '';
      return `<optgroup label="${escapeHtml(g.label)} (${items.length})">${items
        .map((u) => `<option value="${escapeHtml(u.id)}" ${selId === u.id ? 'selected' : ''}>${escapeHtml(u.name)}${u.origin ? ` · ${escapeHtml(String(u.origin).split('·')[0].trim())}` : ''}</option>`)
        .join('')}</optgroup>`;
    })
    .join('');
  return `${emptyOpt}${body}`;
}

function getUiReferenceSites() {
  const q = state.search.trim().toLowerCase();
  return state.references.filter((r) => {
    if (r.category !== 'UI组件与风格') return false;
    if (q) {
      const hay = `${r.name} ${r.url} ${r.description} ${r.license || ''} ${(r.tags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

// ==================== Local-Library Zero-Loss Classification & Merging ====================

function classifyLocalItem(item) {
  if (!item) return 'library';
  if (item.kind === 'sfx') return 'sfx';
  if (item.kind === 'pacing') return 'pacing';

  const id = String(item.id || '').toLowerCase();
  const rel = String(item.folderRel || item.fileRel || '').toLowerCase();
  const repo = String(item.sourceRepo || '').toLowerCase();
  const cat = String(item.category || '');

  // Anime.js belongs in 动效库 (library)
  if (id.includes('animejs') || repo === 'anime.js' || rel.startsWith('local-library/animejs')) {
    return 'library';
  }

  // Vibe Motion / Remotion / MG Style Prompt Atlas -> Vibe tab
  if (
    repo === 'vibe motion' ||
    repo === 'remotion' ||
    id.startsWith('local-vm-') ||
    id.startsWith('local-vibe-motion') ||
    id.startsWith('local-create-vibe-motion') ||
    id.includes('mg-style-prompt-atlas') ||
    id.includes('remotion-tiktok') ||
    rel.startsWith('local-library/vibe-motion') ||
    rel.startsWith('local-library/create-vibe-motion') ||
    rel.startsWith('local-library/mg-style') ||
    rel.startsWith('local-library/remotion-template') ||
    cat === '代码视频框架' ||
    cat === 'AI动效与复刻'
  ) {
    return 'vibe-motion';
  }

  // 15 UI Library repos + 105 local 卡片UI components -> UI风格与组件 tab
  if (item.kind === 'ui-library' || cat === '卡片UI' || repo === '开源 ui 仓库') {
    return 'ui-styles';
  }

  // Remaining local motion/FX items (Animate.css, React Bits, Magic UI, Motion Primitives, web-capture, etc.) -> 动效库
  return 'library';
}

function partitionLocalItems() {
  const byTab = {
    library: [],
    'ui-styles': [],
    'vibe-motion': [],
    sfx: [],
    pacing: [],
  };
  for (const loc of state.localItems || []) {
    const target = classifyLocalItem(loc);
    (byTab[target] || byTab.library).push(loc);
  }
  return byTab;
}

function getVibeCatalogWithLocal() {
  const vibeMotions = state.motions.filter((m) => m.source === 'vibe-motion');
  const localVibe = partitionLocalItems()['vibe-motion'];
  const matchedLocalIds = new Set();

  const enrichedVibe = vibeMotions.map((m) => {
    const slug = m.id.replace(/^vm-/, '').toLowerCase();
    const matched = localVibe.find(
      (l) =>
        l.sourceId === m.id ||
        (l.folderRel && l.folderRel.toLowerCase().endsWith('/' + slug)) ||
        (m.repoUrl && l.sourceUrl && l.sourceUrl === m.repoUrl)
    );
    if (matched) matchedLocalIds.add(matched.id);
    return matched ? { ...m, downloadedLocally: true, _localItem: matched } : m;
  });

  const extraLocalVibe = localVibe.filter((l) => !matchedLocalIds.has(l.id));
  return { enrichedVibe, extraLocalVibe };
}

function getFilteredMotions() {
  const q = state.search.trim().toLowerCase();
  const isVibeTab = state.tab === 'vibe-motion';
  if (state.tab === 'library' && state.motionSourceFilter === 'local') return [];
  const sourceList = isVibeTab
    ? getVibeCatalogWithLocal().enrichedVibe
    : state.motions.filter((m) => m.source !== 'vibe-motion');

  return sourceList.filter((m) => {
    if (state.category === '★ 已收藏' && !m.favorite && !m._localItem?.favorite) return false;
    if (state.category !== '全部' && state.category !== '★ 已收藏' && m.category !== state.category) return false;
    if (state.stackFilter !== '全部' && !(m.stacks || []).includes(state.stackFilter)) return false;
    if (q) {
      const hay = `${m.id} ${m.name} ${m.description} ${m.category} ${(m.tags || []).join(' ')} ${(m.stacks || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function getFilteredLibraryLocalMotions() {
  if (state.motionSourceFilter === 'builtin') return [];
  const q = state.search.trim().toLowerCase();
  const pool = partitionLocalItems().library;
  return pool.filter((l) => {
    if (state.category === '★ 已收藏' && !l.favorite) return false;
    if (state.category !== '全部' && state.category !== '★ 已收藏' && (l.category || l.kind) !== state.category) return false;
    if (state.motionRepoFilter !== '全部' && (l.sourceRepo || '其他') !== state.motionRepoFilter) return false;
    if (state.stackFilter !== '全部' && !(l.stacks || []).includes(state.stackFilter)) return false;
    if (q) {
      const hay = `${l.id} ${l.name} ${l.description} ${l.category} ${l.sourceRepo || ''} ${l.sourceUrl || ''} ${(l.tags || []).join(' ')} ${(l.stacks || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function getFilteredExtraLocalVibe() {
  const q = state.search.trim().toLowerCase();
  const { extraLocalVibe } = getVibeCatalogWithLocal();
  return extraLocalVibe.filter((l) => {
    if (state.category === '★ 已收藏' && !l.favorite) return false;
    if (state.category !== '全部' && state.category !== '★ 已收藏' && (l.category || l.kind) !== state.category) return false;
    if (state.stackFilter !== '全部' && !(l.stacks || []).includes(state.stackFilter)) return false;
    if (q) {
      const hay = `${l.id} ${l.name} ${l.description} ${l.category} ${l.sourceRepo || ''} ${l.sourceUrl || ''} ${(l.tags || []).join(' ')} ${(l.stacks || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function getFilteredUiLocalBundle() {
  const q = state.search.trim().toLowerCase();
  const allLocalUi = partitionLocalItems()['ui-styles'];
  const repos = [];
  const components = [];
  for (const l of allLocalUi) {
    if (l.kind === 'ui-library') repos.push(l);
    else components.push(l);
  }
  const match = (l) => {
    if (state.category === '★ 已收藏' && !l.favorite) return false;
    if (q) {
      const hay = `${l.id} ${l.name} ${l.description} ${l.category} ${l.sourceRepo || ''} ${l.folderRel || ''} ${(l.tags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  };
  const filteredRepos = repos.filter(match);
  const filteredComponents = components.filter((l) => {
    if (!match(l)) return false;
    if (state.uiLocalRepoFilter !== '全部' && (l.sourceRepo || '其他') !== state.uiLocalRepoFilter) return false;
    return true;
  });
  return { allLocalUi, repos, components, filteredRepos, filteredComponents };
}

async function searchUiTabRepos(overrideRepo = null) {
  if (overrideRepo !== null) state.uiRepoBrowser.repo = overrideRepo;
  state.uiRepoBrowser.loading = true;
  state.uiRepoBrowser.loadedOnce = true;
  render();
  try {
    const q = (state.uiRepoBrowser.query || state.search || '').trim();
    const args = {
      limit: 36,
      ...(q ? { query: q } : {}),
      ...(state.uiRepoBrowser.repo && state.uiRepoBrowser.repo !== 'all' ? { repo: state.uiRepoBrowser.repo } : {}),
      ...(state.uiRepoBrowser.category && state.uiRepoBrowser.category !== 'all' ? { category: state.uiRepoBrowser.category } : {}),
    };
    const res = await callServer(SERVER_TOOLS.searchUiComponents, args);
    const items = res?.items || res?.components || res?.results || [];
    state.uiRepoBrowser.items = Array.isArray(items) ? items : [];
    state.uiRepoBrowser.totalMatched = Number(res?.totalMatched ?? state.uiRepoBrowser.items.length);
  } catch (err) {
    state.uiRepoBrowser.items = [];
    state.uiRepoBrowser.totalMatched = 0;
    showToast('检索本地 UI 组件索引失败：' + String(err.message || err));
  } finally {
    state.uiRepoBrowser.loading = false;
    render();
  }
}

function getFilteredPacings() {
  const q = state.search.trim().toLowerCase();
  return state.pacings.filter((p) => {
    if (state.category === '★ 已收藏' && !p.favorite) return false;
    if (state.category !== '全部' && state.category !== '★ 已收藏' && p.category !== state.category) return false;
    if (q) {
      const segText = (p.segments || []).map((s) => `${s.label} ${s.note}`).join(' ');
      const hay = `${p.id} ${p.name} ${p.description} ${p.audioTip || ''} ${p.category} ${p.cutInterval || ''} ${(p.tags || []).join(' ')} ${segText}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

const SFX_HOT_KEYWORDS = ['扫风', '重击', '低音', '气泡', '点击', '键盘', '金币', '通知', '数据', '科技', '推升', '写字', '倒计时', '欢呼', '故障', '扫光'];

const SFX_SYNONYMS = {
  '转场': ['whoosh', 'swipe', 'swish', 'zip', 'reverse', '扫风', '滑屏'],
  '扫风': ['whoosh', 'reverse', 'swish', '风声', '转场'],
  '风声': ['whoosh', 'swish', 'airy', '扫风'],
  '重击': ['impact', 'hit', 'drum', 'boom', 'slam', '砸', '盖章'],
  '盖章': ['impact', 'hit', 'thud', 'heavy', '重击'],
  '爆炸': ['boom', 'impact', 'burst', 'bass', '轰鸣'],
  '低音': ['bass', 'boom', 'sub', '808', 'deep', 'low'],
  '鼓': ['drum', 'hit', 'cinematic', 'impact', '重拍'],
  '气泡': ['pop', 'bubble', 'bounce', '泡泡', '弹出'],
  '弹出': ['pop', 'appear', 'bounce', 'bubble', '气泡'],
  '点击': ['click', 'tap', 'button', 'interface', 'ui', '鼠标'],
  '鼠标': ['click', 'tap', 'button', 'hover', 'interface'],
  '键盘': ['keyboard', 'typing', 'key', 'enter', 'spacebar', '打字'],
  '打字': ['keyboard', 'typing', 'key', 'type', '键盘'],
  '金币': ['money', 'coin', 'cash', 'register', 'card', '钱', '支付'],
  '钱': ['money', 'coin', 'cash', 'register', '金币', '价格'],
  '价格': ['money', 'coin', 'cash', 'data', 'counter', '金币'],
  '微信': ['notification', 'alert', 'message', 'pop', 'chime', '通知'],
  '通知': ['notification', 'alert', 'chime', 'ding', 'tone', '消息', '提示'],
  '消息': ['notification', 'alert', 'pop', 'chime', '通知'],
  '提示': ['tone', 'ding', 'notification', 'alert', 'chime', 'bell'],
  '叮': ['ding', 'tone', 'bell', 'chime', 'coin'],
  '数据': ['data', 'bar', 'counter', 'tick', 'digital', 'chart'],
  '科技': ['digital', 'blip', 'scan', 'glitch', 'data', 'synth'],
  '故障': ['glitch', 'digital', 'error', 'static', 'blip'],
  '推升': ['riser', 'ascend', 'up', 'build', 'reverse', '蓄力'],
  '写字': ['writing', 'chalk', 'pen', 'marker', 'pencil', 'draw', 'brush'],
  '纸': ['paper', 'page', 'book', 'foley', 'card', 'slide'],
  '倒计时': ['time', 'clock', 'tick', 'alarm', 'timer', 'countdown'],
  '时钟': ['time', 'clock', 'tick', 'timer', 'mechanical'],
  '欢呼': ['celebration', 'applause', 'cheer', 'confetti', 'fanfare', '掌声'],
  '掌声': ['applause', 'celebration', 'cheer', 'clap'],
  '烟花': ['fireworks', 'confetti', 'burst'],
  '手机': ['phone', 'dial', 'vibrate', 'notification'],
  '快门': ['camera', 'shutter', 'click'],
  '柔和': ['soft', 'light', 'gentle', 'warm', 'smooth'],
  '强劲': ['hard', 'heavy', 'big', 'deep'],
  '扫光': ['shimmer', 'sparkle', 'glint', 'bright', 'sting', '流光'],
  '闪光': ['shimmer', 'sparkle', 'glint', 'bright', 'burst'],
  '片头': ['sting', 'logo', 'cinematic', 'shimmer', 'impact'],
};

function scoreSfxItem(s, rawQuery) {
  const tokens = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return 1;
  const primary = `${s.id} ${s.name} ${s.enName || ''}`.toLowerCase();
  const meta = `${s.subGroup || ''} ${s.category} ${(s.tags || []).join(' ')}`.toLowerCase();
  const body = `${s.description || ''} ${s.useFor || ''}`.toLowerCase();
  const kw = `${s.searchKeywords || ''}`.toLowerCase();
  let score = 0;
  for (const tok of tokens) {
    const alts = SFX_SYNONYMS[tok] || [];
    if (primary.includes(tok)) score += 100;
    else if (meta.includes(tok)) score += 45;
    else if (alts.some((a) => primary.includes(a))) score += 40;
    else if (body.includes(tok)) score += 20;
    else if (alts.some((a) => meta.includes(a))) score += 18;
    else if (kw.includes(tok)) score += 10;
    else if (alts.some((a) => body.includes(a) || kw.includes(a))) score += 8;
    else return 0;
  }
  return score + (s.favorite ? 2 : 0);
}

function matchesSfxQuery(hay, rawQuery) {
  const tokens = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  return tokens.every((tok) => {
    if (hay.includes(tok)) return true;
    const alts = SFX_SYNONYMS[tok];
    if (alts && alts.some((a) => hay.includes(a))) return true;
    return false;
  });
}

function getFilteredSfx() {
  const q = state.search.trim();
  const scored = [];
  for (const s of state.sfxItems) {
    if (state.category === '★ 已收藏' && !s.favorite) continue;
    if (
      state.category !== '全部' &&
      state.category !== '★ 已收藏' &&
      state.category !== '🌐 开源/免费音效站' &&
      s.category !== state.category
    ) {
      continue;
    }
    if (state.sfxGroupFilter !== '全部' && (s.subGroup || '其他') !== state.sfxGroupFilter) {
      continue;
    }
    const sc = q ? scoreSfxItem(s, q) : 1;
    if (sc > 0) scored.push({ s, sc });
  }
  if (q) scored.sort((a, b) => b.sc - a.sc);
  return scored.map((x) => x.s);
}

function getSfxReferenceSites() {
  const q = state.search.trim();
  return state.references.filter((r) => {
    if (r.category !== '音效与配乐') return false;
    if (q) {
      const hay = `${r.name} ${r.url} ${r.description} ${r.license || ''} ${(r.tags || []).join(' ')}`.toLowerCase();
      if (!matchesSfxQuery(hay, q)) return false;
    }
    return true;
  });
}

function getFilteredReferences() {
  const q = state.search.trim().toLowerCase();
  return state.references.filter((r) => {
    if (state.category === '★ 已收藏' && !r.favorite) return false;
    if (state.category !== '全部' && state.category !== '★ 已收藏' && r.category !== state.category) return false;
    if (q) {
      const hay = `${r.name} ${r.url} ${r.description} ${r.category} ${(r.tags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function getFilteredLocalItems() {
  const q = state.search.trim().toLowerCase();
  return state.localItems.filter((l) => {
    if (state.category === '★ 已收藏' && !l.favorite) return false;
    if (state.category !== '全部' && state.category !== '★ 已收藏' && (l.category || l.kind) !== state.category) return false;
    if (state.localSourceFilter !== '全部' && (l.sourceRepo || '其他') !== state.localSourceFilter) return false;
    if (q) {
      const hay = `${l.id} ${l.name} ${l.description} ${l.category} ${l.sourceRepo || ''} ${l.sourceUrl || ''} ${(l.tags || []).join(' ')} ${(l.stacks || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function openExternalUrl(url) {
  if (!url) return;
  if (state.hostCaps?.openLinks) {
    app.openLink({ url }).catch(() => {
      copyText(url);
      showToast('已复制网址到剪贴板');
    });
  } else {
    copyText(url).then(() => showToast('已复制链接：' + url));
  }
}

function openEmbeddedWebview(refItem) {
  state.detailItem = null;
  state.detailPacing = null;
  state.detailLocal = null;
  state.modalForm = null;
  state.captureInput = '';
  state.activeWebview = {
    refId: refItem.id,
    name: refItem.name,
    url: refItem.url,
    embeddable: refItem.embeddable !== false,
  };
  render();
}

async function openFileInAuxPane(absPath) {
  if (!absPath) return;
  try {
    const uri = 'file://' + encodeURI(absPath);
    const res = await app.request(
      { method: 'com.google.antigravity/toggle-aux-pane', params: { tabType: 'fileView', uri } },
      z.object({ isError: z.boolean().optional() }).passthrough()
    );
    if (res?.isError) {
      await copyText(absPath);
      showToast('当前视图不支持侧边打开，已复制本地路径');
    } else {
      showToast('已在侧边栏打开本地文件');
    }
  } catch {
    await copyText(absPath);
    showToast('已复制本地文件路径');
  }
}

async function openDetail(item) {
  state.detailPacing = null;
  state.detailLocal = null;
  state.detailItem = item;
  state.detailParams = { ...(item.defaultParams || {}) };
  state.detailPlaying = true;
  state.detailSpeed = 1;
  state.detailTime = 0;
  state.detailCode = null;
  state.detailLoadingCode = Boolean(item.hasLocalFile);
  renderModal();

  if (item.hasLocalFile) {
    try {
      const res = await callServer('app_get_motion_code', { id: item.id });
      if (state.detailItem?.id === item.id) {
        state.detailCode = res;
        state.detailLoadingCode = false;
        renderModal();
      }
    } catch {
      if (state.detailItem?.id === item.id) {
        state.detailLoadingCode = false;
        renderModal();
      }
    }
  }
}

function openPacingDetail(pacing) {
  state.detailItem = null;
  state.detailLocal = null;
  state.detailPacing = pacing;
  state.detailPlaying = true;
  state.detailSpeed = 1;
  state.detailTime = 0;
  renderModal();
}

function openLocalDetail(loc) {
  state.detailItem = null;
  state.detailPacing = null;
  state.detailLocal = loc;
  state.detailPlaying = true;
  state.detailSpeed = 1;
  state.detailTime = 0;
  renderModal();
}

function cleanupOldCanvases() {
  for (const canvas of canvasMeta.keys()) io.unobserve(canvas);
  canvasMeta.clear();
  visibleCanvases.clear();
}

function renderEmbeddedWebview() {
  const wv = state.activeWebview;
  const refObj = state.references.find((r) => r.id === wv.refId);
  const isFav = Boolean(refObj?.favorite);
  const isDl = state.downloadingKey === 'webview-capture';
  const canMsg = Boolean(state.hostCaps?.message);
  const embedSites = state.references.filter((r) => r.embeddable !== false).slice(0, 7);

  return `
    <div class="webview-shell">
      <div class="webview-bar">
        <button class="btn" id="wv-back">← 返回库</button>
        <div class="webview-title-wrap">
          <div class="webview-title">${escapeHtml(wv.name)}</div>
          <div class="webview-url">${escapeHtml(wv.url)}</div>
        </div>
        <div class="actions-row">
          ${wv.refId ? `<button class="btn ${isFav ? 'btn-fav-top active' : ''}" id="wv-fav" title="收藏此网站">${isFav ? '★' : '☆'}</button>` : ''}
          <button class="btn btn-ghost" id="wv-reload" title="刷新网页">↻</button>
          <button class="btn" id="wv-open-ext" title="在外部浏览器打开">↗ 外开</button>
        </div>
      </div>

      <div class="quick-sites">
        ${embedSites
          .map(
            (s) =>
              `<button class="pill ${s.url === wv.url ? 'active' : ''}" data-wv-switch="${escapeHtml(s.id)}">${escapeHtml(s.name.split('（')[0].split(' ')[0])}</button>`
          )
          .join('')}
      </div>

      <div class="capture-dock">
        <input id="wv-capture-input" class="capture-input" value="${escapeHtml(state.captureInput)}" placeholder="看中组件后粘贴链接 / npx shadcn add ... / 组件名（留空默认当前页）" />
        <button class="btn btn-primary" id="wv-copy-ai">📋 复制 AI 指令</button>
        <button class="btn" id="wv-download-local" ${isDl ? 'disabled' : ''}>${isDl ? '下载中...' : '↓ 本地下载'}</button>
        ${canMsg ? `<button class="btn" id="wv-send-ai">✈ 发给对话</button>` : ''}
      </div>

      ${
        !wv.embeddable
          ? `<div class="embed-warn">
              <span>⚠️ 该站点限制 iframe 内嵌；如画面空白请点右上角「↗ 外开」，再把看中的链接粘到上方一键复制/下载。</span>
            </div>`
          : ''
      }

      <div class="webview-frame-wrap">
        <div id="wv-loading" class="webview-loading">
          <div>正在右侧内嵌加载 <b>${escapeHtml(wv.name)}</b> ...</div>
          <div style="font-size:11px;color:var(--fg-muted);">若长时间空白或站点拒绝嵌套，可点右上角「↗ 外开」</div>
        </div>
        <iframe
          id="wv-iframe"
          class="webview-frame"
          src="${escapeHtml(wv.url)}"
          allow="clipboard-read; clipboard-write; fullscreen; autoplay"
        ></iframe>
      </div>
    </div>
    <div id="toast" class="toast hidden"></div>
  `;
}

function bindWebviewEvents() {
  const wv = state.activeWebview;
  const iframeEl = document.getElementById('wv-iframe');
  const loadingEl = document.getElementById('wv-loading');
  const hideLoading = () => loadingEl?.classList.add('hidden');
  iframeEl?.addEventListener('load', hideLoading);
  setTimeout(hideLoading, 4500);

  document.getElementById('wv-back')?.addEventListener('click', () => {
    state.activeWebview = null;
    render();
  });
  document.getElementById('wv-reload')?.addEventListener('click', () => {
    loadingEl?.classList.remove('hidden');
    if (iframeEl) iframeEl.src = wv.url;
  });
  document.getElementById('wv-open-ext')?.addEventListener('click', () => openExternalUrl(wv.url));
  document.getElementById('wv-fav')?.addEventListener('click', async () => {
    if (!wv.refId) return;
    const sc = await callServer('app_toggle_favorite', { kind: 'reference', id: wv.refId });
    ingestStatePayload(sc, false);
  });
  document.querySelectorAll('[data-wv-switch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = state.references.find((x) => x.id === btn.getAttribute('data-wv-switch'));
      if (r) openEmbeddedWebview(r);
    });
  });
  document.getElementById('wv-capture-input')?.addEventListener('input', (e) => {
    state.captureInput = e.target.value;
  });
  document.getElementById('wv-copy-ai')?.addEventListener('click', async () => {
    const cmd = buildWebCaptureAiCommand(wv.name, wv.url, state.captureInput);
    const ok = await copyText(cmd);
    showToast(ok ? '已复制 AI 指令！粘贴到聊天框即可自动抓取并本地下载' : '复制受限，请点「✈ 发给对话」');
  });
  document.getElementById('wv-send-ai')?.addEventListener('click', async () => {
    const cmd = buildWebCaptureAiCommand(wv.name, wv.url, state.captureInput);
    await sendPromptToChat(cmd);
  });
  document.getElementById('wv-download-local')?.addEventListener('click', async () => {
    const raw = state.captureInput.trim() || wv.url;
    await triggerDownload('webview-capture', {
      kind: 'url',
      url: raw,
      title: state.captureInput.trim() ? '' : wv.name,
      note: `捕获自侧边内嵌网页：${wv.name}`,
    });
  });
}

function renderStyleKitBar() {
  const kit = getActiveKit();
  const activeUi = getActiveUiStyle();
  const roles = kit?.roles || [];
  const canMsg = Boolean(state.hostCaps?.message);

  return `
    <div class="kit-bar ${kit ? 'locked' : ''}" id="kit-bar">
      <span class="kit-label">${kit ? '🔒 风格锁' : '🎨 风格方案'}</span>
      <select id="kit-select" class="kit-select" title="切换项目风格锁（单风格锁 / 2~3风格色板）">
        <option value="" ${!kit ? 'selected' : ''}>自由模式（不锁风格）</option>
        ${state.styleKits
          .map(
            (k) =>
              `<option value="${escapeHtml(k.id)}" ${kit?.id === k.id ? 'selected' : ''}>${k.mode === 'single' ? '🔒' : '🎨'} ${escapeHtml(k.name)}</option>`
          )
          .join('')}
      </select>
      <div class="kit-roles">
        ${
          kit
            ? roles
                .map((r, idx) => {
                  const u = state.uiStyles.find((x) => x.id === r.uiStyleId);
                  const isAct = activeUi?.id === r.uiStyleId;
                  return `<button class="role-pill ${isAct ? 'active' : ''}" data-kit-role="${idx}" title="${escapeHtml(r.note || '')}"><span class="swatch-dot" style="background:${escapeHtml(u?.tokens?.accent || '#6366F1')}"></span>${escapeHtml(r.label)} ${r.ratio ? `<span style="opacity:.75">${escapeHtml(r.ratio)}</span>` : ''}</button>`;
                })
                .join('')
            : activeUi
              ? `<span class="role-pill active" title="当前动效画布实时换肤预览"><span class="swatch-dot" style="background:${escapeHtml(activeUi.tokens?.accent || '#6366F1')}"></span>预览换肤：${escapeHtml(activeUi.name)}</span><button class="btn btn-ghost" id="btn-clear-ui-skin" style="font-size:10.5px;padding:2px 6px;">还原原色</button>`
              : `<span style="color:var(--fg-muted);font-size:10.5px;">工作流：① 选动效 → ② 套 UI风格 → ③ 配音效</span>`
        }
      </div>
      <div class="actions-row" style="gap:4px;">
        ${kit ? `<button class="btn" id="btn-copy-kit-ai" style="font-size:10.5px;padding:2px 7px;" title="复制此项目风格锁指令给做视频对话">📋 复制方案</button>` : ''}
        ${kit ? `<button class="btn btn-ghost" id="btn-edit-kit" style="font-size:10.5px;padding:2px 6px;" title="编辑风格方案">✎</button>` : ''}
        <button class="btn" id="btn-new-kit" style="font-size:10.5px;padding:2px 7px;" title="新建单风格锁或 2~3 风格色板">+ 方案</button>
      </div>
    </div>
  `;
}

// ==================== v4「整片工作台」4-Step Causal Chain Engine ====================

function getVideoUiKitScenes() {
  const loaded = state.videoUiKit?.scenes || (Array.isArray(state.videoUiKit) ? state.videoUiKit : null);
  if (Array.isArray(loaded) && loaded.length > 0) return loaded;
  return FALLBACK_VIDEO_UI_KIT;
}

function getVideoUiKitBackdrops() {
  const loaded = state.videoUiKit?.backdrops;
  if (Array.isArray(loaded) && loaded.length > 0) return loaded;
  return FALLBACK_BACKDROPS;
}

function getWbStyleKit() {
  const id = state.wb.selectedKitId || state.activeKitId;
  return state.styleKits.find((k) => k.id === id) || state.styleKits[0] || null;
}

function getWbPacing() {
  const kit = getWbStyleKit();
  const id = state.wb.selectedPacingId || kit?.defaultPacingId;
  return state.pacings.find((p) => p.id === id) || state.pacings[0] || null;
}

function slugifyProjectName(title) {
  const raw = String(title || '').trim();
  if (!raw) return 'video-project-' + Date.now().toString(36).slice(-4);
  const cleaned = raw
    .replace(/[\s/\\:*?"<>|]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 42);
  return cleaned || 'video-project';
}

function analyzeScriptCopy(rawText) {
  const text = String(rawText || '').trim();
  const nonWs = text.replace(/\s+/g, '');
  const charCount = nonWs.length;
  const paragraphs = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const estDurationSec = charCount === 0 ? 0 : Math.max(6, Math.round(charCount / 4.3));

  const rules = [
    { tag: '数据指标', icon: '📊', re: /\d+(\.\d+)?\s*[%万亿倍元块小时分钟秒天次抽]|数据|财报|增长|暴跌|占比|排行|Top|均价|成本/i },
    { tag: '冲突对比', icon: '⚡', re: /VS|对比|原来|以前|但是|然而|反常识|误区|坑|别再|千万别|差距|腰斩/i },
    { tag: '对话/通知', icon: '💬', re: /微信|消息|通知|弹窗|评论|聊天|吐槽|群里|老板|粉丝|私信|提醒|锁屏/i },
    { tag: '金句反转', icon: '✨', re: /真相|其实|反转|核心|本质|说白了|一句话|结论|真正|记住/i },
    { tag: '高潮爆点', icon: '🔥', re: /爆|炸|离谱|暴击|直接|秒杀|震惊|彻底|一招|王炸|实锤|高燃|血条/i },
    { tag: '设计美学', icon: '🍏', re: /苹果|极简|设计|美学|玻璃|质感|心流|专注|高级|秩序|UI/i },
    { tag: '游戏拆解', icon: '🎮', re: /游戏|像素|机制|血条|关卡|BOSS|钻石|抽卡|战力|保底|赛季/i },
  ];

  const signals = [];
  for (const r of rules) {
    if (r.re.test(text)) signals.push({ tag: r.tag, icon: r.icon });
  }
  return { charCount, paragraphCount: paragraphs.length, paragraphs, estDurationSec, signals };
}

function rankStyleKitsForCopy(analysis, rawText) {
  const signalTags = new Set((analysis?.signals || []).map((s) => s.tag));
  const textLower = String(rawText || '').toLowerCase();

  return (state.styleKits || [])
    .map((kit) => {
      const suitable = Array.isArray(kit.suitableCopyTags) ? kit.suitableCopyTags : [];
      const matchedTags = [];
      let score = 0;

      for (const t of suitable) {
        if (signalTags.has(t)) {
          score += 30;
          matchedTags.push(t);
        } else if (textLower && textLower.includes(t.toLowerCase())) {
          score += 18;
          matchedTags.push(t);
        }
      }

      // Heuristic tie-breakers for rich recommendations
      if (kit.id === 'kit-finance-gold' && /财报|钻石|价格|商业|经济|黄金|成本|暴跌/.test(rawText)) score += 35;
      if (kit.id === 'kit-pixel-arcade' && /游戏|像素|抽卡|血条|boss|128bpm|数值/i.test(rawText)) score += 40;
      if (kit.id === 'kit-minimal-flagship' && /苹果|极简|心流|设计|美学|专注|留白/.test(rawText)) score += 32;
      if (kit.id === 'kit-minimal-duo' && signalTags.has('金句反转') && signalTags.has('设计美学')) score += 28;
      if (kit.id === 'kit-douyin-burst' && signalTags.has('高潮爆点') && signalTags.has('冲突对比')) score += 25;

      return { kit, score, matchedTags: Array.from(new Set(matchedTags)) };
    })
    .sort((a, b) => b.score - a.score);
}

let wbSceneUidCounter = 1;

function createSceneFromBlock(block, overrides = {}) {
  const uid = 'sc-' + (wbSceneUidCounter++) + '-' + Math.random().toString(36).slice(2, 6);
  const cat = block.category || 'card';
  const defaultSfx =
    cat === 'hook'
      ? [{ atLocalBeat: 0, role: 'whoosh', gainDb: -10 }, { atLocalBeat: 1, role: 'impact', gainDb: -8 }]
      : cat === 'data'
        ? [{ atLocalBeat: 0, role: 'whoosh', gainDb: -12 }, { atLocalBeat: 0.5, role: 'data', gainDb: -10 }]
        : cat === 'mockup'
          ? [{ atLocalBeat: 0, role: 'pop', gainDb: -10 }, { atLocalBeat: 1.5, role: 'click', gainDb: -12 }]
          : cat === 'fx'
            ? [{ atLocalBeat: 0, role: 'impact', gainDb: -6 }]
            : [{ atLocalBeat: 0, role: 'whoosh', gainDb: -12 }, { atLocalBeat: 1, role: 'pop', gainDb: -12 }];

  return {
    uid,
    id: overrides.id || `scene_${wbSceneUidCounter}`,
    type: block.type,
    name: block.name,
    title: overrides.title || block.name,
    category: cat,
    sourceLib: block.sourceLib || 'video-ui-kit',
    timingMode: overrides.timingMode || 'beats',
    beats: Number(overrides.beats ?? block.defaultBeats ?? 4),
    seconds: Number(overrides.seconds ?? 2.5),
    themeRole: overrides.themeRole || block.defaultThemeRole || 'primary',
    isL0Climax: Boolean(overrides.isL0Climax),
    l0Backdrop: overrides.l0Backdrop || block.defaultBackdrop || 'aurora-mesh-canvas',
    transition: overrides.transition || (cat === 'fx' ? 'flash-cut' : cat === 'hook' ? 'zoom-punch' : 'cut'),
    props: { ...(block.defaultProps || {}), ...(overrides.props || {}) },
    localSfx: overrides.localSfx || defaultSfx,
    customSourceRef: overrides.customSourceRef || null,
  };
}

function autoPopulateScenesFromCopy() {
  const analysis = analyzeScriptCopy(state.wb.scriptText);
  const catalog = getVideoUiKitScenes();
  const byType = new Map(catalog.map((b) => [b.type, b]));
  const pick = (t) => byType.get(t) || catalog[0];

  const kit = getWbStyleKit();
  const hasAccent = Boolean(kit?.roles?.some((r) => r.role === 'accent'));
  const hasSecondary = Boolean(kit?.roles?.some((r) => r.role === 'secondary'));
  const isPixel = kit?.id === 'kit-pixel-arcade';

  const lines = analysis.paragraphs.length > 0
    ? analysis.paragraphs
    : [
        '为什么高级的视频自带节奏秩序感？',
        '3组关键数据揭晓 340% 完播率差距',
        '旧工作流痛点 VS 新工作台按拍顺移',
        '三步完成文案、风格、UI 与 BGM 联动',
        '真相其实很简单：克制一致才有高级感',
        '点赞收藏，立即打开 Studio 实时预览',
      ];

  const scenes = [];
  lines.forEach((line, idx) => {
    const isFirst = idx === 0;
    const isLast = idx === lines.length - 1 && lines.length >= 3;
    const shortTitle = line.replace(/[？?！!。，,：:]/g, ' ').trim().slice(0, 18) || `分镜 ${idx + 1}`;
    let block = pick('ui-glass-feature-stack');
    let themeRole = 'primary';
    let isL0Climax = false;
    let beats = 4;
    let extraProps = {};

    if (isFirst) {
      themeRole = hasAccent ? 'accent' : 'primary';
      beats = 4;
      if (/通知|锁屏|消息/.test(line)) {
        block = pick('hook-lockscreen-flood');
        const numMatch = line.match(/(\d+)/);
        extraProps = {
          caption: line.slice(0, 28),
          ...(numMatch ? { alertCount: Number(numMatch[1]) } : {}),
        };
      } else if (/千万别|坑|警告|避雷/.test(line)) {
        block = pick('hook-warning-tape');
        extraProps = { headline: shortTitle, detail: line.slice(0, 48) };
      } else if (/苹果|极简|心流/.test(line)) {
        block = pick('hook-apple-titanium');
        extraProps = { headline: shortTitle, subline: line.slice(0, 38) };
      } else if (/[？?]/.test(line)) {
        block = pick('hook-question-pop');
        extraProps = { question: line.slice(0, 34), answerTeaser: state.wb.projectTitle || '核心拆解 →' };
      } else {
        block = pick('hero-kinetic-title');
        extraProps = {
          lines: line.length > 12 ? [line.slice(0, Math.ceil(line.length / 2)), line.slice(Math.ceil(line.length / 2))] : [line, state.wb.projectTitle || '深度拆解'],
          subtitle: state.wb.projectTitle || '',
        };
      }
    } else if (isLast) {
      themeRole = 'primary';
      beats = 4;
      if (/要点|总结|复盘/.test(line)) {
        block = pick('outro-recap-checklist');
        extraProps = { title: shortTitle };
      } else {
        block = pick('outro-cta-card');
        extraProps = { headline: line.slice(0, 28), subtitle: state.wb.projectTitle || '点赞收藏，随时回看' };
      }
    } else if (/VS|对比|以前|但是|差距/i.test(line)) {
      block = pick('ui-compare-vs');
      themeRole = 'primary';
      beats = 6;
      extraProps = { title: shortTitle };
    } else if (/价格|元|块|成本|腰斩|暴跌|省/.test(line) && /\d/.test(line)) {
      block = pick('data-price-slash');
      themeRole = hasAccent ? 'accent' : 'primary';
      beats = 4;
      extraProps = { headline: line.slice(0, 28) };
    } else if (/血条|抽卡|保底|爆率|boss/i.test(line)) {
      block = pick('fx-hp-boss-bar');
      themeRole = hasAccent ? 'accent' : 'primary';
      isL0Climax = true;
      beats = 4;
      extraProps = { bossName: shortTitle, hitText: line.slice(0, 22) };
    } else if (/\d+(\.\d+)?[%万亿倍]|数据|财报|占比|提升|增长/.test(line)) {
      themeRole = 'primary';
      beats = 6;
      if (idx % 2 === 0) {
        block = pick('data-big-counter');
        const mNum = line.match(/(\d+(?:\.\d+)?)\s*([%万亿倍次分钟小时元]?)/);
        extraProps = {
          label: shortTitle,
          caption: line.slice(0, 48),
          ...(mNum ? { to: Number(mNum[1]), suffix: mNum[2] || '' } : {}),
        };
      } else {
        block = pick('data-bar-chart');
        extraProps = { title: shortTitle };
      }
    } else if (/群里|吐槽|聊天|评论|微信|消息/.test(line)) {
      themeRole = 'primary';
      beats = 6;
      if (/评论/.test(line)) {
        block = pick('mock-danmu-comments');
        extraProps = { featuredComment: line.slice(0, 56) };
      } else {
        block = pick('mock-chat-stream');
        extraProps = { statusText: shortTitle };
      }
    } else if (/第一步|第二步|第三步|三步|步骤/.test(line)) {
      block = pick('ui-step-timeline');
      themeRole = 'primary';
      beats = 6;
      extraProps = { title: shortTitle };
    } else if (/真相|反转|实锤|本质|说白了|核心|暴击|爆/.test(line)) {
      themeRole = hasAccent ? 'accent' : 'primary';
      isL0Climax = true;
      beats = 4;
      if (idx === lines.length - 2) {
        block = pick('fx-slam-stamp');
        const parts = line.split(/[：:，,]/).map((s) => s.trim()).filter(Boolean);
        extraProps = {
          statement: (parts[0] || line).slice(0, 28),
          subStatement: (parts.slice(1).join('，') || state.wb.projectTitle || '一锤定音').slice(0, 34),
        };
      } else {
        block = pick('fx-highlighter-quote');
        const segs = line.split(/[，,：:。]/).map((s) => s.trim()).filter(Boolean);
        extraProps = {
          leadText: segs.length >= 2 ? `${segs[0]}，` : '',
          highlight1: (segs[1] || segs[0] || line).slice(0, 18),
          middleText: segs.length >= 3 ? '，' : '',
          highlight2: (segs[2] || '').slice(0, 18),
        };
      }
    } else {
      beats = 6;
      if (hasSecondary && idx % 3 === 2) {
        block = pick('ui-editorial-quote');
        themeRole = 'secondary';
        extraProps = { quote: line.slice(0, 54), highlightPhrase: shortTitle.slice(0, 14) };
      } else {
        block = pick('ui-bento-metrics');
        themeRole = 'primary';
        extraProps = { title: shortTitle };
      }
    }

    scenes.push(
      createSceneFromBlock(block, {
        id: `scene_${String(idx + 1).padStart(2, '0')}`,
        title: shortTitle,
        beats,
        themeRole,
        isL0Climax,
        l0Backdrop: isPixel ? 'pixel-diorama-canvas' : isL0Climax ? 'spectrum-pulse-canvas' : block.defaultBackdrop || 'aurora-mesh-canvas',
        props: extraProps,
      })
    );
  });

  state.wb.scenes = scenes;
  render();
  showToast(`⚡ 已按文案智能装配 ${scenes.length} 个确定性 60fps 分镜！`);
}

function computeWorkbenchMetrics() {
  const bpm = Math.max(40, Math.min(240, Number(state.wb.bpm) || 120));
  const secPerBeat = 60 / bpm;
  let totalBeats = 0;
  let totalSec = 0;
  let totalSfx = 0;
  for (const s of state.wb.scenes) {
    if (s.timingMode === 'seconds') {
      const dur = Math.max(0.4, Number(s.seconds) || 2.5);
      totalSec += dur;
      totalBeats += dur / secPerBeat;
    } else {
      const b = Math.max(1, Number(s.beats) || 4);
      totalBeats += b;
      totalSec += b * secPerBeat;
    }
    totalSfx += Array.isArray(s.localSfx) ? s.localSfx.length : 0;
  }
  return {
    sceneCount: state.wb.scenes.length,
    totalBeats: Number(totalBeats.toFixed(1)),
    totalSec: Number(totalSec.toFixed(1)),
    totalSfx,
    bpm,
  };
}

function buildStoryboardJsonPayload() {
  const kit = getWbStyleKit();
  const pacing = getWbPacing();
  const bpm = Math.max(40, Math.min(240, Number(state.wb.bpm) || pacing?.bpm || 120));
  const slug = (state.wb.projectSlug || slugifyProjectName(state.wb.projectTitle)).trim();
  const isVert = state.aspectRatio !== '16:9';

  const scenes = (state.wb.scenes || []).map((s, idx) => {
    const timing =
      s.timingMode === 'seconds'
        ? { mode: 'seconds', duration: Math.max(0.4, Number(s.seconds) || 2.5) }
        : { mode: 'beats', count: Math.max(1, Number(s.beats) || 4) };

    return {
      id: s.id || `scene_${String(idx + 1).padStart(2, '0')}`,
      type: s.type,
      title: s.title || s.name,
      themeRole: s.themeRole || 'primary',
      l0Backdrop: s.l0Backdrop || (s.isL0Climax ? 'spectrum-pulse-canvas' : 'aurora-mesh-canvas'),
      isL0Climax: Boolean(s.isL0Climax),
      timing,
      transition: { type: s.transition || 'cut', durationSec: s.transition === 'cut' ? 0 : 0.24 },
      props: s.props || {},
      localSfx: Array.isArray(s.localSfx) ? s.localSfx : [],
      ...(s.customSourceRef ? { sourceRef: s.customSourceRef } : {}),
    };
  });

  const width = isVert ? 1080 : 1920;
  const height = isVert ? 1920 : 1080;

  return {
    version: '4.0.0',
    slug,
    title: state.wb.projectTitle.trim() || '未命名整片项目',
    description: `${kit?.name || 'Style Kit'} · ${pacing?.name?.split('·')[0]?.trim() || '节奏'} · ${scenes.length} 镜整片工程`,
    copy: state.wb.scriptText || '',
    styleKitId: kit?.id || 'kit-minimal-flagship',
    pacingId: pacing?.id || kit?.defaultPacingId || 'pace-3sec-hook-punch',
    canvas: {
      width,
      height,
      fps: 60,
    },
    audio: {
      bpm,
      beatOffsetSec: 0,
      bgmPath: state.wb.bgmPath.trim() || '',
      bgmStartSec: Number(state.wb.bgmOffsetSec) || 0,
      bgmGainDb: -4,
      sfxGainDb: 0,
      fadeInSec: 0.25,
      fadeOutSec: 0.6,
      ...(state.wb.srtPath.trim() ? { srtPath: state.wb.srtPath.trim() } : {}),
    },
    scenes,
  };
}

function buildWorkbenchCopyCoCreatePrompt() {
  const analysis = analyzeScriptCopy(state.wb.scriptText);
  const ranked = rankStyleKitsForCopy(analysis, state.wb.scriptText);
  const topKit = ranked[0]?.kit;
  const sigText = analysis.signals.map((s) => `${s.icon}${s.tag}`).join('、') || '待挖掘';

  return [
    `[整片工作台 · ① 文案与思路共创] 我准备做一条 9:16 竖屏短视频，以下是我的初步文案/思路（约 ${analysis.charCount} 字，预计 ${analysis.estDurationSec}s）：`,
    '',
    '```',
    state.wb.scriptText.trim() || '（尚未填写完整文案，请根据我的主题帮我起草 45 秒高完播短视频文案）',
    '```',
    '',
    `- 已识别文案信号：${sigText}`,
    topKit ? `- 推荐视觉风格锁候选：**${topKit.name}**（\`${topKit.id}\`，默认节奏 \`${topKit.defaultPacingId}\`）` : '',
    `请帮我按「前3秒黄金钩子 → 数据/对比拆解 → 高潮反转 → 互动收尾」优化文案分段（每段一句，适合拆成 6~8 个确定性 UI 分镜），并确认最契合的 Style Kit 方案。`,
  ]
    .filter((l) => l !== '')
    .join('\n');
}

function buildWorkbenchDirectorPrompt() {
  const sb = buildStoryboardJsonPayload();
  const kit = getWbStyleKit();
  const pacing = getWbPacing();
  const metrics = computeWorkbenchMetrics();
  const analysis = analyzeScriptCopy(state.wb.scriptText);

  const sceneLines = sb.scenes.map((sc, i) => {
    const durStr = sc.timing.mode === 'beats' ? `${sc.timing.count}拍` : `${sc.timing.duration}s`;
    const l0Str = sc.isL0Climax ? ` · ★L0定制高潮(${sc.l0Backdrop})` : ` · 背景:${sc.l0Backdrop}`;
    const refStr = sc.sourceRef ? ` · 参考源码:\`${sc.sourceRef}\`` : '';
    return `${i + 1}. **${sc.title}**（\`${sc.type}\`｜${durStr}｜角色:\`${sc.themeRole}\`｜转场:\`${sc.transition.type}\`${l0Str}${refStr}）`;
  });

  return [
    `[v4 整片导演方案：文案 → 风格 → 节奏与UI → BGM启动] 项目：**${sb.title}**（Slug: \`${sb.slug}\`｜${sb.canvas.width}×${sb.canvas.height} @ ${sb.canvas.fps}fps）`,
    '',
    `### ① 文案与信号（${analysis.charCount} 字 · 预计 ${metrics.totalSec}s）`,
    state.wb.scriptText.trim() ? `> ${state.wb.scriptText.trim().replace(/\n+/g, '\n> ')}` : '> （未填正文，按以下分镜直接制作）',
    '',
    `### ② 锁定 Style Kit（文案定风格 · 真实 UI 结构复刻）`,
    kit ? `- **${kit.name}**（ID: \`${kit.id}\`）— ${kit.description}` : `- ID: \`${sb.styleKitId}\``,
    ...(kit?.roles || []).map((r) => {
      const u = state.uiStyles.find((x) => x.id === r.uiStyleId);
      const ds = u?.designSpec || {};
      if (!u) return '';
      const absImg = getStylePreviewAbsPath(u);
      return `- [${r.label}] **${u.name}**（原型:\`${u.uiArchetype || u.cardVariant || ''}\`${ds.microMotif ? `｜母题:\`${ds.microMotif}\`` : ''}）${ds.containerShape ? `：${ds.containerShape}` : ''}${Array.isArray(ds.ornaments) && ds.ornaments.length ? `；装饰：${ds.ornaments.slice(0, 3).join(' / ')}` : ''}${absImg ? `\n  - 🖼️ 参考原图（先 read_file 审阅再复刻）：${absImg}` : ''}\n  - 复刻通道：${getReplicationChannelGuide(u)}`;
    }).filter(Boolean),
    kit?.sfxPalette ? `- 5槽位自动 SFX 音色包：${Object.entries(kit.sfxPalette).map(([k, v]) => `${k}=\`${v}\``).join(' / ')}` : '',
    '',
    `### ③ 锁定剪辑节奏 & 已装配分镜（共 ${metrics.sceneCount} 镜 · ${metrics.totalBeats} 拍 ≈ ${metrics.totalSec}s）`,
    pacing ? `- 剪辑节奏：**${pacing.name}**（ID: \`${pacing.id}\`｜${pacing.bpm} BPM｜${pacing.cutInterval || ''}）` : `- 节奏 ID: \`${sb.pacingId}\``,
    ...(sceneLines.length ? sceneLines : ['- （尚未装配分镜，请基于文案自动选用 `video-ui-kit` 30套组件组合 7 镜）']),
    '',
    `### ④ 节奏定 BGM & Studio 工程落盘`,
    `- 目标 BPM：\`${sb.audio.bpm}\`｜BGM 路径：\`${sb.audio.bgmPath || '待选配'}\`${sb.audio.srtPath ? `｜SRT 字幕：\`${sb.audio.srtPath}\`` : ''}`,
    `- 自动绑定 SFX 提示数：\`${metrics.totalSfx}\` 处`,
    '',
    `请直接调用 \`save_storyboard_project({ projectSlug: "${sb.slug}", storyboard: ... })\` 落盘工程，如需为标记「L0定制高潮」的镜头编写自定义 Canvas+React 双层场景，请在 \`videos/${sb.slug}/scenes/\` 下创建组件并调用 \`launch_video_studio({ projectSlug: "${sb.slug}" })\` 启动 Studio 实时预览！`,
  ]
    .filter((l) => l !== '')
    .join('\n');
}

async function searchLocalUiRepos() {
  state.wb.repoSearchLoading = true;
  state.wb.repoSearchLoadedOnce = true;
  render();
  try {
    const args = {
      limit: 36,
      ...(state.wb.repoSearchQuery.trim() ? { query: state.wb.repoSearchQuery.trim() } : {}),
      ...(state.wb.repoFilter && state.wb.repoFilter !== 'all' ? { repo: state.wb.repoFilter } : {}),
      ...(state.wb.repoCategoryFilter && state.wb.repoCategoryFilter !== 'all' ? { category: state.wb.repoCategoryFilter } : {}),
    };
    const res = await callServer(SERVER_TOOLS.searchUiComponents, args);
    const items = res?.items || res?.components || res?.results || [];
    state.wb.repoSearchResults = Array.isArray(items) ? items : [];
    state.wb.repoSearchTotalMatched = Number(res?.totalMatched ?? state.wb.repoSearchResults.length);
  } catch (err) {
    state.wb.repoSearchResults = [];
    state.wb.repoSearchTotalMatched = 0;
    showToast('检索本地 UI 仓失败：' + String(err.message || err));
  } finally {
    state.wb.repoSearchLoading = false;
    render();
  }
}

async function saveWorkbenchStoryboard() {
  if (state.wb.scenes.length === 0) {
    autoPopulateScenesFromCopy();
  }
  const sb = buildStoryboardJsonPayload();
  state.wb.savingProject = true;
  render();
  try {
    const res = await callServer(SERVER_TOOLS.saveStoryboard, {
      projectSlug: sb.slug,
      storyboard: sb,
    });
    state.wb.savingProject = false;
    if (res?.ok === false || res?.error) {
      render();
      showToast('生成 storyboard.json 失败：' + String(res.error || '未知错误'));
      return null;
    }
    state.wb.lastSavedPath = res?.storyboardPath || res?.path || `${state.workspaceDir}/videos/${sb.slug}/storyboard.json`;
    if (Array.isArray(res?.videoProjects)) state.videoProjects = res.videoProjects;
    showToast(`✓ 已生成 storyboard.json（${res?.sceneCount ?? sb.scenes.length} 镜 · ${res?.durationSec ? Number(res.durationSec).toFixed(1) + 's' : ''}）`);
    refreshState(true);
    render();
    return res?.projectSlug || sb.slug;
  } catch (err) {
    state.wb.savingProject = false;
    render();
    showToast('生成 storyboard.json 失败：' + String(err.message || err));
    return null;
  }
}

async function launchWorkbenchStudio(slugOverride = null) {
  let slug = slugOverride;
  if (!slug) {
    slug = await saveWorkbenchStoryboard();
    if (!slug) return;
  }
  state.wb.launchingStudio = true;
  render();
  try {
    const res = await callServer(SERVER_TOOLS.launchStudio, { projectSlug: slug });
    state.wb.launchingStudio = false;
    if (res?.ok === false || res?.error) {
      render();
      showToast('启动 Studio 失败：' + String(res.error || '请确认 studio-core 已就绪'));
      return;
    }
    const url = res?.url || res?.studioUrl || `http://127.0.0.1:${res?.port || 4173}`;
    state.wb.studioUrl = url;
    state.wb.studioStatusText = res?.alreadyRunning
      ? '已连接运行中的 Studio 实例'
      : res?.ready
        ? 'Studio 已就绪 · 60fps 实时预览'
        : 'Studio 后台启动中（几秒后点击打开）';
    render();
    showToast(`🚀 ${state.wb.studioStatusText}：${url}`);
  } catch (err) {
    state.wb.launchingStudio = false;
    render();
    showToast('启动 Studio 失败：' + String(err.message || err));
  }
}

async function analyzeWorkbenchBgm() {
  const audioPath = state.wb.bgmPath.trim();
  if (!audioPath) return showToast('请先填写或选择一个本地 BGM 音频路径');
  state.wb.analyzingBgm = true;
  render();
  try {
    const res = await callServer(SERVER_TOOLS.analyzeBgm, {
      audioPath,
      hintBpm: Number(state.wb.bpm) || 120,
    });
    state.wb.analyzingBgm = false;
    if (res?.ok === false || res?.error) {
      render();
      showToast('BGM 节奏分析失败：' + String(res.error || '音频文件不可读'));
      return;
    }
    state.wb.bgmAnalysis = res || null;
    if (res?.bpm && Number.isFinite(Number(res.bpm))) {
      showToast(`🎚 分析完成：检测到 ${res.bpm} BPM，发现 ${(res.drops || res.dropTimestamps || []).length} 个高能 Drop 点`);
    } else {
      showToast('🎚 BGM 节奏分析完成');
    }
    render();
  } catch (err) {
    state.wb.analyzingBgm = false;
    render();
    showToast('BGM 节奏分析失败：' + String(err.message || err));
  }
}

function renderWbSignalsHtml(analysis) {
  return `
    <span class="wb-metric-pill">字数 <b>${analysis.charCount}</b></span>
    <span class="wb-metric-pill">分段 <b>${analysis.paragraphCount}</b> 句</span>
    <span class="wb-metric-pill">预计口播 <b>~${analysis.estDurationSec}s</b></span>
    ${
      analysis.signals.length > 0
        ? analysis.signals
            .map((s) => `<span class="wb-signal-chip">${s.icon} ${escapeHtml(s.tag)}</span>`)
            .join('')
        : `<span style="font-size:11px;color:var(--fg-muted);">输入含数字、对比、通知或金句的文案，将自动识别视觉信号</span>`
    }
  `;
}

function renderWbKitBlocksGridHtml() {
  const allBlocks = getVideoUiKitScenes();
  const q = state.wb.blockSearch.trim().toLowerCase();
  const filtered = allBlocks.filter((b) => {
    if (state.wb.blockCat !== 'all' && b.category !== state.wb.blockCat) return false;
    if (q) {
      const hay = `${b.type} ${b.name} ${b.sourceLib || ''} ${b.description || ''} ${(b.tags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    return `<div class="empty-state" style="grid-column:1/-1;padding:24px;">没有匹配的 UI 积木，试试切换分类或清空搜索词。</div>`;
  }

  return filtered
    .map((b) => {
      const catLabel = WB_BLOCK_CATS.find((c) => c.id === b.category)?.label || b.categoryLabel || b.category;
      const inCartCount = state.wb.scenes.filter((s) => s.type === b.type).length;
      return `
        <div class="wb-block-card">
          <div class="wb-block-head">
            <div class="wb-block-title">${escapeHtml(b.name)}</div>
            <span class="wb-block-cat">${escapeHtml(catLabel)}</span>
          </div>
          <div class="wb-block-source">${escapeHtml(b.sourceLib || 'video-ui-kit · 60fps')}</div>
          <div class="wb-block-desc">${escapeHtml(b.description || '')}</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:2px;">
            <span class="tag">${escapeHtml(b.defaultBeats || 4)}拍</span>
            <button class="btn btn-sm ${inCartCount > 0 ? 'btn-soft' : 'btn-primary'}" data-wb-add-block="${escapeHtml(b.type)}">
              ${inCartCount > 0 ? `+ 再加 (已选${inCartCount})` : '+ 加入分镜'}
            </button>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderWbRepoSearchPanel() {
  const summary = state.uiComponentIndexSummary;
  const repoStats = summary?.repoStats || {};
  const repoNames = Object.keys(repoStats);
  const totalIndexed = summary?.totalComponents || repoNames.reduce((acc, k) => acc + (repoStats[k]?.componentCount || 0), 0);
  const repoCategories = [
    ['all', '全分类'],
    ['card', '卡片 card'],
    ['data', '数据 data'],
    ['mockup', '界面 mockup'],
    ['text', '文字 text'],
    ['fx', '特效 fx'],
    ['background', '背景 bg'],
    ['control', '控件 control'],
    ['layout', '布局 layout'],
  ];
  const displayItems =
    state.wb.repoSearchResults.length > 0
      ? state.wb.repoSearchResults
      : !state.wb.repoSearchLoadedOnce && Array.isArray(summary?.featuredComponents)
        ? summary.featuredComponents
        : [];

  const totalRepos = summary?.totalRepos || repoNames.length || 18;
  return `
    <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
      <input id="wb-repo-search" class="search-input" type="search" value="${escapeHtml(state.wb.repoSearchQuery)}" placeholder="搜索 ${totalRepos} 套本地开源 UI 仓组件（如 bento / chart / card / dock / dialog / beam）..." />
      <select id="wb-repo-filter" class="select-input">
        <option value="all" ${state.wb.repoFilter === 'all' ? 'selected' : ''}>全部 ${totalRepos} 仓 (${totalIndexed || '已索引'})</option>
        ${repoNames
          .map(
            (r) =>
              `<option value="${escapeHtml(r)}" ${state.wb.repoFilter === r ? 'selected' : ''}>${escapeHtml(r)} (${repoStats[r]?.componentCount || 0})</option>`
          )
          .join('')}
      </select>
      <select id="wb-repo-cat-filter" class="select-input">
        ${repoCategories
          .map(([v, l]) => `<option value="${v}" ${state.wb.repoCategoryFilter === v ? 'selected' : ''}>${l}</option>`)
          .join('')}
      </select>
      <button class="btn btn-primary btn-sm" id="wb-repo-search-btn" ${state.wb.repoSearchLoading ? 'disabled' : ''}>
        ${state.wb.repoSearchLoading ? '检索中...' : '🔍 检索'}
      </button>
    </div>
    ${
      state.wb.repoSearchLoadedOnce && !state.wb.repoSearchLoading
        ? `<div style="font-size:11px;color:var(--fg-sec);">命中 <b>${state.wb.repoSearchTotalMatched}</b> 个开源组件（显示前 ${displayItems.length} 项）</div>`
        : ''
    }
    <div class="wb-block-grid">
      ${
        state.wb.repoSearchLoading
          ? `<div class="empty-state" style="grid-column:1/-1;padding:26px;">正在毫秒检索 17 套本地开源 UI 仓库索引...</div>`
          : displayItems.length === 0
            ? `<div class="empty-state" style="grid-column:1/-1;padding:24px;">
                ${state.wb.repoSearchLoadedOnce ? '未检索到匹配的开源组件，换个英文关键词如 card / chart / marquee / bento 试试。' : '点击上方「🔍 检索」即可从 17 套本地开源 UI 仓秒搜真实组件源码！'}
               </div>`
            : displayItems
                .map(
                  (c) => `
              <div class="wb-block-card">
                <div class="wb-block-head">
                  <div class="wb-block-title">${escapeHtml(c.name)}</div>
                  <span class="wb-block-cat">T${escapeHtml(c.tier || 2)}</span>
                </div>
                <div class="wb-block-source">${escapeHtml(c.repo)} · ${escapeHtml(c.category || 'ui')}</div>
                <div class="wb-block-desc" style="font-family:var(--mono);font-size:10px;word-break:break-all;">${escapeHtml(c.relPath || '')}</div>
                <div style="display:flex;gap:4px;margin-top:2px;">
                  <button class="btn btn-sm btn-primary" style="flex:1;" data-wb-add-repo-comp="${escapeHtml(c.id)}">+ 定制镜</button>
                  <button class="btn btn-sm" data-wb-copy-repo-comp="${escapeHtml(c.id)}" title="复制给 AI 做确定性帧化">📋</button>
                  ${c.absolutePath ? `<button class="btn btn-sm" data-wb-open-repo-file="${escapeHtml(c.absolutePath)}" title="侧边打开组件源码">📂</button>` : ''}
                </div>
              </div>
            `
                )
                .join('')
      }
    </div>
  `;
}

function renderWbStep1(analysis) {
  return `
    <section class="wb-card">
      <div class="wb-card-head">
        <div>
          <div class="wb-card-title">① 文案 / 思路输入</div>
          <div class="wb-card-desc">一切从内容出发：粘贴你的短视频口播文案或粗略想法，系统会实时提炼情绪信号，自动推荐最匹配的视觉风格。</div>
        </div>
        <div class="actions-row">
          <button class="btn btn-sm" id="wb-clear-script">清空</button>
        </div>
      </div>

      <div class="wb-preset-row">
        <span style="font-size:11px;font-weight:600;color:var(--fg-muted);">一键体验样片文案：</span>
        ${WB_COPY_PRESETS.map(
          (p) => `<button class="wb-preset-chip" data-wb-preset="${escapeHtml(p.id)}">${escapeHtml(p.label)}</button>`
        ).join('')}
      </div>

      <div style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;">
        <input id="wb-step1-title" class="search-input" value="${escapeHtml(state.wb.projectTitle)}" placeholder="视频项目标题（例如：苹果极简心流重启）" />
        <div class="ratio-toggle" title="目标视频画幅">
          <button class="ratio-btn ${state.aspectRatio === '9:16' ? 'active' : ''}" data-ratio="9:16">9:16 竖屏</button>
          <button class="ratio-btn ${state.aspectRatio === '16:9' ? 'active' : ''}" data-ratio="16:9">16:9 横屏</button>
        </div>
      </div>

      <textarea id="wb-script-input" class="wb-script-area" placeholder="在这里粘贴你的口播文案、分点提纲，或随手写一句选题想法（建议每句换行，后续可一键按段落智能配镜）...">${escapeHtml(state.wb.scriptText)}</textarea>

      <div class="wb-signals-bar" id="wb-signals-bar">
        ${renderWbSignalsHtml(analysis)}
      </div>

      <div class="wb-footer-bar">
        <button class="btn" id="wb-copy-cocreate">📋 复制给 AI 共创思路与文案</button>
        <div class="actions-row">
          <button class="btn btn-primary btn-lg" id="wb-next-step2">按文案智能推荐风格 →</button>
        </div>
      </div>
    </section>
  `;
}

function renderWbStep2(analysis) {
  const ranked = rankStyleKitsForCopy(analysis, state.wb.scriptText);
  const currentKit = getWbStyleKit();
  const uiMap = new Map(state.uiStyles.map((u) => [u.id, u]));
  const pacingMap = new Map(state.pacings.map((p) => [p.id, p]));

  return `
    <section class="wb-card">
      <div class="wb-card-head">
        <div>
          <div class="wb-card-title">② 文案定风格（Style Kit 视觉锁）</div>
          <div class="wb-card-desc">基于第 ① 步识别到的文案信号（${analysis.signals.map((s) => s.tag).join(' / ') || '通用叙事'}），已为你智能排序全片视觉与音色方案。锁定 1 套即可管住整片统一感。</div>
        </div>
        <button class="btn btn-sm" id="wb-btn-new-kit">+ 自定义新方案</button>
      </div>

      <div class="wb-kit-grid">
        ${
          ranked.length === 0
            ? `<div class="empty-state" style="grid-column:1/-1;">${state.loading ? '正在同步本地 Style Kit 方案...' : '暂未找到 Style Kit 方案，可点击右上角「+ 自定义新方案」创建。'}</div>`
            : ranked
                .map(({ kit, score, matchedTags }, idx) => {
            const isSelected = currentKit?.id === kit.id;
            const isTop = idx === 0 && score > 0;
            const roles = kit.roles || [];
            const swatches = roles.flatMap((r) => {
              const u = uiMap.get(r.uiStyleId);
              return [u?.tokens?.bg, u?.tokens?.surfaceSolid || u?.tokens?.surface, u?.tokens?.accent].filter(Boolean);
            });
            const defPacing = pacingMap.get(kit.defaultPacingId);
            const bpmRange = kit.recommendedBpm ? `${kit.recommendedBpm.min}~${kit.recommendedBpm.max} BPM` : defPacing ? `${defPacing.bpm} BPM` : '120 BPM';

            return `
              <article class="wb-kit-card ${isSelected ? 'active' : ''}" data-wb-pick-kit="${escapeHtml(kit.id)}">
                <div class="wb-card-head" style="gap:6px;">
                  <div style="font-size:13.5px;font-weight:700;color:var(--fg);">${escapeHtml(kit.name)}</div>
                  ${
                    isSelected
                      ? `<span class="wb-rec-badge">✓ 已锁定</span>`
                      : isTop
                        ? `<span class="wb-rec-badge subtle">✨ 最匹配文案</span>`
                        : ''
                  }
                </div>

                ${
                  swatches.length
                    ? `<div class="wb-kit-swatches">${swatches
                        .slice(0, 6)
                        .map((c) => `<span class="wb-kit-swatch-seg" style="background:${escapeHtml(c)}" title="${escapeHtml(c)}"></span>`)
                        .join('')}</div>`
                    : ''
                }

                <div style="font-size:11.5px;color:var(--fg-sec);line-height:1.45;">${escapeHtml(kit.description || '')}</div>

                <div class="wb-kit-roles-list">
                  ${roles
                    .map((r) => {
                      const u = uiMap.get(r.uiStyleId);
                      return `
                        <div class="wb-kit-role-line">
                          <span><span class="swatch-dot" style="background:${escapeHtml(u?.tokens?.accent || '#0071E3')};margin-right:5px;"></span>${escapeHtml(r.label)}</span>
                          <span class="wb-kit-role-ratio">${escapeHtml(r.ratio || '100%')}</span>
                        </div>
                      `;
                    })
                    .join('')}
                </div>

                <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
                  <span class="pacing-badge">🎬 ${escapeHtml(defPacing ? defPacing.name.split('·')[0].trim() : kit.defaultPacingId || '默认节奏')}</span>
                  <span class="tag">${escapeHtml(bpmRange)}</span>
                  ${matchedTags.slice(0, 2).map((t) => `<span class="wb-signal-chip" style="padding:1.5px 7px;font-size:10px;">匹配:${escapeHtml(t)}</span>`).join('')}
                </div>

                <div class="wb-sfx-chips">
                  ${Object.entries(kit.sfxPalette || {})
                    .map(([slot]) => `<span class="wb-sfx-chip">🔊 ${escapeHtml(slot)}</span>`)
                    .join('')}
                </div>
              </article>
            `;
          })
          .join('')
        }
      </div>

      <div class="seg-row" style="gap:8px;padding:11px 12px;margin-top:4px;">
        <div class="wb-card-head" style="gap:6px;">
          <span style="font-size:12px;font-weight:700;color:var(--fg);">🎨 或直接从全部 ${state.uiStyles.length} 套大师/游戏/产品/流派视觉皮肤一键锁定</span>
          <button class="btn btn-ghost btn-sm" id="wb-browse-all-skins">去画廊看实时预览 →</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <select id="wb-quick-skin-select" class="select-input" style="flex:1;min-width:200px;">
            ${buildGroupedUiStyleOptions(state.activeUiStyleId || '', true, `选择任意大师画风 / 游戏 / 产品 / 流派皮肤 (${state.uiStyles.length} 套)...`)}
          </select>
          <button class="btn btn-soft btn-sm" id="wb-apply-quick-skin">🔒 设为单风格方案并锁定</button>
        </div>
      </div>

      <div class="wb-footer-bar">
        <button class="btn" id="wb-back-step1">← 返回第①步文案</button>
        <div class="actions-row">
          <button class="btn btn-primary btn-lg" id="wb-next-step3">锁定风格，进入节奏与 UI 积木 →</button>
        </div>
      </div>
    </section>
  `;
}

function renderWbStep3() {
  const kit = getWbStyleKit();
  const pacing = getWbPacing();
  const segs = pacing?.segments || [];
  const totalSegSec = Math.max(1, segs.reduce((acc, s) => acc + (Number(s.sec) || 1), 0));
  const metrics = computeWorkbenchMetrics();
  const backdrops = getVideoUiKitBackdrops();
  const totalBlocks = getVideoUiKitScenes().length;
  const totalRepos = state.uiComponentIndexSummary?.totalRepos || Object.keys(state.uiComponentIndexSummary?.repoStats || {}).length || 18;
  const totalRepoComps = state.uiComponentIndexSummary?.totalComponents || 0;

  return `
    <div class="wb-pacing-strip">
      <div class="wb-card-head">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:13px;font-weight:700;color:var(--fg);">③ 剪辑节奏骨架</span>
          ${kit?.defaultPacingId === pacing?.id ? `<span class="wb-rec-badge subtle">⭐ 随风格自动推荐</span>` : ''}
          ${pacing ? `<span class="pacing-badge">${escapeHtml(pacing.bpm || 120)} BPM</span>` : ''}
          ${pacing?.cutInterval ? `<span class="tag">${escapeHtml(pacing.cutInterval)}</span>` : ''}
        </div>
        <span style="font-size:11px;color:var(--fg-sec);">当前风格锁：<b>${escapeHtml(kit?.name || '未选')}</b></span>
      </div>

      <div class="wb-pacing-pills">
        ${state.pacings
          .map((p) => {
            const isAct = pacing?.id === p.id;
            const isRec = kit?.defaultPacingId === p.id;
            return `<button class="pill ${isAct ? 'active' : ''}" data-wb-pick-pacing="${escapeHtml(p.id)}">${isRec ? '⭐ ' : ''}${escapeHtml(p.name.split('·')[0].trim())} · ${escapeHtml(p.bpm || 120)}BPM</button>`;
          })
          .join('')}
      </div>

      ${
        segs.length
          ? `<div class="wb-energy-strip" title="${escapeHtml(pacing?.description || '')}">
              ${segs
                .map((s) => {
                  const pct = ((Number(s.sec) || 1) / totalSegSec) * 100;
                  const hPct = Math.max(38, Math.round((s.energy ?? 0.7) * 100));
                  return `<div class="wb-energy-seg" style="width:${pct.toFixed(1)}%;height:${hPct}%;background:${escapeHtml(s.color || '#0071E3')};" title="${escapeHtml(s.label)} (${s.sec}s · 能量${Math.round((s.energy ?? 0.7) * 100)}%)">${escapeHtml(s.label)}</div>`;
                })
                .join('')}
            </div>`
          : ''
      }
    </div>

    <div class="wb-step3-grid">
      <section class="wb-blocks-panel">
        <div class="wb-card-head">
          <div class="wb-card-title" style="font-size:13.5px;">UI 积木与开源组件库</div>
          <div class="ratio-toggle">
            <button class="ratio-btn ${state.wb.uiSourceMode === 'kit30' ? 'active' : ''}" data-wb-source-mode="kit30">🎬 ${totalBlocks}套确定性积木</button>
            <button class="ratio-btn ${state.wb.uiSourceMode === 'repos17' ? 'active' : ''}" data-wb-source-mode="repos17">📦 ${totalRepos}套开源仓${totalRepoComps ? `(${totalRepoComps})` : ''}</button>
          </div>
        </div>

        ${
          state.wb.uiSourceMode === 'kit30'
            ? `
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <input id="wb-block-search" class="search-input" type="search" value="${escapeHtml(state.wb.blockSearch)}" placeholder="搜索 30 套 60fps 积木（如 Bento / 柱状图 / 锁屏 / 灵动岛 / 红章）..." />
          </div>
          <div class="pills" style="padding:2px 0;">
            ${WB_BLOCK_CATS.map(
              (c) => `<button class="pill ${state.wb.blockCat === c.id ? 'active' : ''}" data-wb-block-cat="${escapeHtml(c.id)}">${escapeHtml(c.label)}</button>`
            ).join('')}
          </div>
          <div class="wb-block-grid" id="wb-block-grid">
            ${renderWbKitBlocksGridHtml()}
          </div>
        `
            : renderWbRepoSearchPanel()
        }
      </section>

      <aside class="wb-cart-panel">
        <div class="wb-card-head">
          <div>
            <div class="wb-card-title" style="font-size:13.5px;">🎞 整片分镜装配车 (${metrics.sceneCount})</div>
            <div style="font-size:11px;color:var(--fg-sec);font-family:var(--mono);" id="wb-cart-summary">${metrics.totalBeats} 拍 ≈ ${metrics.totalSec}s @ ${metrics.bpm} BPM</div>
          </div>
          <div class="actions-row">
            <button class="btn btn-soft btn-sm" id="wb-auto-populate" title="按第①步文案自动智能配镜">⚡ 按文案自动配镜</button>
            ${state.wb.scenes.length ? `<button class="btn btn-ghost btn-sm" id="wb-clear-cart">清空</button>` : ''}
          </div>
        </div>

        <div class="wb-cart-list">
          ${
            state.wb.scenes.length === 0
              ? `<div class="empty-state" style="padding:26px 12px;">
                  <div style="font-weight:700;color:var(--fg);margin-bottom:5px;">装配车还是空的</div>
                  <div style="font-size:11.5px;margin-bottom:10px;">点左侧任意积木「+ 加入分镜」，或点上方一键智能配镜！</div>
                  <button class="btn btn-primary btn-sm" id="wb-auto-populate-empty">⚡ 按第①步文案一键配镜</button>
                 </div>`
              : state.wb.scenes
                  .map((s, idx) => {
                    const num = String(idx + 1).padStart(2, '0');
                    return `
                      <div class="wb-cart-item ${s.isL0Climax ? 'is-l0' : ''}" data-wb-cart-idx="${idx}">
                        <div class="wb-cart-row-top">
                          <span class="wb-scene-idx">${num}</span>
                          <input class="wb-cart-title-input" data-wb-scene-title="${idx}" value="${escapeHtml(s.title)}" title="点击直接改镜头标题" />
                          <button class="btn btn-ghost btn-sm" style="padding:2px 4px;" data-wb-scene-up="${idx}" ${idx === 0 ? 'disabled' : ''} title="上移">↑</button>
                          <button class="btn btn-ghost btn-sm" style="padding:2px 4px;" data-wb-scene-down="${idx}" ${idx === state.wb.scenes.length - 1 ? 'disabled' : ''} title="下移">↓</button>
                          <button class="btn btn-ghost btn-sm" style="padding:2px 4px;color:var(--danger);" data-wb-scene-del="${idx}" title="移除">✕</button>
                        </div>
                        <div class="wb-cart-controls">
                          <span class="tag">${escapeHtml(s.type)}</span>
                          <select class="wb-mini-select" data-wb-scene-tmode="${idx}" title="时长模式">
                            <option value="beats" ${s.timingMode !== 'seconds' ? 'selected' : ''}>拍</option>
                            <option value="seconds" ${s.timingMode === 'seconds' ? 'selected' : ''}>秒</option>
                          </select>
                          <input class="wb-mini-num" type="number" step="${s.timingMode === 'seconds' ? '0.5' : '1'}" min="${s.timingMode === 'seconds' ? '0.5' : '1'}" data-wb-scene-tval="${idx}" value="${escapeHtml(s.timingMode === 'seconds' ? s.seconds : s.beats)}" />
                          <button class="wb-toggle-chip role-accent ${s.themeRole === 'accent' ? 'active' : ''}" data-wb-scene-role="${idx}" title="切换 primary 主视觉 / accent 爆点反转 / secondary 辅色">
                            ${s.themeRole === 'accent' ? '🔥 accent' : s.themeRole === 'secondary' ? '📄 secondary' : '⚪ primary'}
                          </button>
                          <button class="wb-toggle-chip ${s.isL0Climax ? 'active' : ''}" data-wb-scene-l0="${idx}" title="标记为 L0 60fps 定制高潮镜（开启双层动态 Canvas 背景）">
                            ${s.isL0Climax ? '★ L0高潮' : 'L0高潮'}
                          </button>
                        </div>
                        ${
                          s.isL0Climax
                            ? `<div class="wb-cart-controls" style="padding-top:2px;">
                                <span style="color:var(--accent);font-weight:600;">L0 背景：</span>
                                <select class="wb-mini-select" style="flex:1;" data-wb-scene-backdrop="${idx}">
                                  ${backdrops
                                    .map((bd) => `<option value="${escapeHtml(bd.id)}" ${s.l0Backdrop === bd.id ? 'selected' : ''}>${escapeHtml(bd.name)}</option>`)
                                    .join('')}
                                </select>
                                <select class="wb-mini-select" data-wb-scene-trans="${idx}" title="转场">
                                  ${WB_TRANSITIONS.map((tr) => `<option value="${tr.id}" ${s.transition === tr.id ? 'selected' : ''}>${escapeHtml(tr.label)}</option>`).join('')}
                                </select>
                              </div>`
                            : ''
                        }
                      </div>
                    `;
                  })
                  .join('')
          }
        </div>

        <div class="wb-footer-bar" style="margin-top:4px;">
          <button class="btn btn-sm" id="wb-back-step2">← 风格</button>
          <button class="btn btn-primary" id="wb-next-step4">下一步：定 BGM & 启动 →</button>
        </div>
      </aside>
    </div>
  `;
}

function renderWbStep4() {
  const kit = getWbStyleKit();
  const pacing = getWbPacing();
  const metrics = computeWorkbenchMetrics();
  const bpmRange = kit?.recommendedBpm
    ? `${kit.recommendedBpm.min}~${kit.recommendedBpm.max} BPM（推荐 ${kit.recommendedBpm.ideal} BPM）`
    : `${pacing?.bpm || 120} BPM`;
  const bgmInfo = state.wb.bgmAnalysis;
  const drops = bgmInfo?.drops || bgmInfo?.dropTimestamps || [];

  return `
    <div class="wb-step4-grid">
      <section class="wb-card">
        <div class="wb-card-head">
          <div>
            <div class="wb-card-title">④ 节奏定 BGM & 吸拍分析</div>
            <div class="wb-card-desc">由第 ③ 步锁定的「${escapeHtml(pacing?.name?.split('·')[0] || '节奏')}」推导目标节拍区间：<b>${escapeHtml(bpmRange)}</b>。</div>
          </div>
        </div>

        <div class="form-grid">
          <div style="display:grid;grid-template-columns:110px 1fr;gap:8px;">
            <div class="field">
              <label>目标 BPM</label>
              <input id="wb-bpm-input" type="number" min="40" max="240" value="${escapeHtml(state.wb.bpm)}" />
            </div>
            <div class="field">
              <label>BGM 起点偏移（秒）</label>
              <input id="wb-bgm-offset" type="number" step="0.1" min="0" value="${escapeHtml(state.wb.bgmOffsetSec)}" />
            </div>
          </div>

          <div class="field">
            <label>本地 BGM 音频路径（MP3 / WAV）</label>
            <input id="wb-bgm-path" value="${escapeHtml(state.wb.bgmPath)}" placeholder="./audio/demo-120bpm.wav" />
          </div>

          <div class="wb-preset-row">
            <span style="font-size:11px;color:var(--fg-muted);">快捷选曲：</span>
            <button class="wb-preset-chip" data-wb-bgm-preset="./audio/demo-120bpm.wav" data-wb-bgm-bpm="120">🎵 demo-120bpm.wav (120 BPM)</button>
            <button class="wb-preset-chip" data-wb-bgm-preset="" data-wb-bgm-bpm="128">🔇 无 BGM / 128 BPM 纯音效轨</button>
          </div>

          <div class="field">
            <label>可选：口播 / TTS 字幕文件（SRT 路径）</label>
            <input id="wb-srt-path" value="${escapeHtml(state.wb.srtPath)}" placeholder="留空按 BPM 拍点驱动；填入 .srt 可自动驱动字幕叠加" />
          </div>

          <div class="actions-row" style="flex-wrap:wrap;">
            <button class="btn btn-soft" id="wb-analyze-bgm" ${state.wb.analyzingBgm ? 'disabled' : ''}>
              ${state.wb.analyzingBgm ? '正在 FFmpeg 分析波形...' : '🎚 分析 BGM 节拍与高能 Drop 点'}
            </button>
          </div>

          ${
            bgmInfo
              ? (() => {
                  const bgmSegs = Array.isArray(bgmInfo.segments) ? bgmInfo.segments : [];
                  const totalDur = Number(bgmInfo.durationSec) || bgmSegs.reduce((a, s) => Math.max(a, Number(s.endSec) || 0), 1);
                  const recSlice = bgmInfo.recommendedSlice;
                  return `<div class="seg-row">
                  <div class="seg-row-top">
                    <span>🎚 BGM 分析：<b>${escapeHtml(bgmInfo.bpm || state.wb.bpm)} BPM</b>${bgmInfo.durationSec ? ` · ${Number(bgmInfo.durationSec).toFixed(1)}s` : ''}</span>
                    <div class="actions-row" style="gap:4px;">
                      ${bgmInfo.bpm ? `<button class="btn btn-sm btn-soft" id="wb-apply-detected-bpm">应用 BPM</button>` : ''}
                      ${recSlice && Number.isFinite(Number(recSlice.startSec)) ? `<button class="btn btn-sm" id="wb-apply-rec-slice">用推荐起点 ${Number(recSlice.startSec).toFixed(1)}s</button>` : ''}
                    </div>
                  </div>
                  ${
                    bgmSegs.length
                      ? `<div class="wb-energy-strip" style="min-height:28px;height:30px;">
                          ${bgmSegs
                            .map((sg, i) => {
                              const wPct = Math.max(4, (((Number(sg.endSec) || 0) - (Number(sg.startSec) || 0)) / Math.max(1, totalDur)) * 100);
                              const hPct = Math.max(36, Math.min(100, Math.round((Number(sg.avgEnergy) || 0.5) * 100)));
                              const col = sg.type === 'drop' || sg.type === 'climax' ? '#0071E3' : sg.type === 'valley' || sg.type === 'breakdown' ? '#86868B' : SEGMENT_PALETTE[i % SEGMENT_PALETTE.length];
                              return `<div class="wb-energy-seg" style="width:${wPct.toFixed(1)}%;height:${hPct}%;background:${col};" title="${escapeHtml(sg.label || sg.type)} (${Number(sg.startSec).toFixed(1)}s-${Number(sg.endSec).toFixed(1)}s)">${escapeHtml(sg.label || '')}</div>`;
                            })
                            .join('')}
                        </div>`
                      : ''
                  }
                  ${
                    drops.length
                      ? `<div class="wb-drop-pills">
                          <span style="font-size:10.5px;color:var(--fg-sec);">高能 Drop 点（点击设为起点）：</span>
                          ${drops
                            .slice(0, 8)
                            .map((d) => {
                              const ts = Number(typeof d === 'number' ? d : d.t ?? d.time ?? 0);
                              return `<button type="button" class="wb-drop-pill" style="border:none;cursor:pointer;" data-wb-set-offset="${ts.toFixed(2)}">⚡ ${ts.toFixed(2)}s</button>`;
                            })
                            .join('')}
                        </div>`
                      : `<div style="font-size:11px;color:var(--fg-muted);">音轨能量平稳，可直接按 ${escapeHtml(bgmInfo.bpm || state.wb.bpm)} BPM 均匀吸拍。</div>`
                  }
                </div>`;
                })()
              : ''
          }
        </div>
      </section>

      <section class="wb-card">
        <div class="wb-card-head">
          <div>
            <div class="wb-card-title">🚀 整片工程落盘 & 启动 Studio</div>
            <div class="wb-card-desc">一键生成 <code>storyboard.json</code>，自动绑定风格色板与 CC0 音效，立刻在 Apple 极简银白 Studio 中实时试看、拖拉分镜与画布 AI Pin！</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div class="field">
            <label>项目名称</label>
            <input id="wb-project-title" value="${escapeHtml(state.wb.projectTitle)}" />
          </div>
          <div class="field">
            <label>工程目录名（Slug）</label>
            <input id="wb-project-slug" value="${escapeHtml(state.wb.projectSlug)}" style="font-family:var(--mono);" />
          </div>
        </div>

        <div class="wb-stat-strip" id="wb-step4-stats">
          <div class="wb-stat-box">
            <span class="wb-stat-label">已装配分镜</span>
            <span class="wb-stat-val">${metrics.sceneCount}</span>
          </div>
          <div class="wb-stat-box">
            <span class="wb-stat-label">预计总时长</span>
            <span class="wb-stat-val">${metrics.totalSec}s</span>
          </div>
          <div class="wb-stat-box">
            <span class="wb-stat-label">节拍基准</span>
            <span class="wb-stat-val">${metrics.bpm}</span>
          </div>
          <div class="wb-stat-box">
            <span class="wb-stat-label">自动绑定 SFX</span>
            <span class="wb-stat-val">${metrics.totalSfx}</span>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="btn btn-lg" id="wb-save-storyboard" ${state.wb.savingProject ? 'disabled' : ''}>
              ${state.wb.savingProject ? '保存中...' : '💾 生成 storyboard.json'}
            </button>
            <button class="btn btn-primary btn-lg" id="wb-launch-studio" ${state.wb.launchingStudio ? 'disabled' : ''}>
              ${state.wb.launchingStudio ? '启动 Studio 中...' : '🚀 启动 Studio 实时预览'}
            </button>
          </div>
          <button class="btn" id="wb-copy-director-prompt">📋 复制整片导演方案给 AI（含文案 / 风格 / 分镜 / BGM）</button>
        </div>

        ${
          state.wb.lastSavedPath
            ? `<div style="font-size:11px;font-family:var(--mono);color:var(--success-ink);background:var(--success-soft);padding:7px 10px;border-radius:9px;">✓ 已落盘：${escapeHtml(state.wb.lastSavedPath)}</div>`
            : ''
        }

        ${
          state.wb.studioUrl
            ? `<div class="wb-launch-banner">
                <div>
                  <div style="font-size:12.5px;font-weight:700;color:var(--fg);">🎉 ${escapeHtml(state.wb.studioStatusText || 'Studio 实时预览已就绪')}</div>
                  <div style="font-size:11px;font-family:var(--mono);color:var(--accent);">${escapeHtml(state.wb.studioUrl)}</div>
                </div>
                <div class="actions-row">
                  <button class="btn btn-primary btn-sm" id="wb-open-studio-url">↗ 打开 Studio 窗口</button>
                  <button class="btn btn-sm" id="wb-copy-studio-url">复制地址</button>
                </div>
              </div>`
            : ''
        }

        <div class="wb-footer-bar">
          <button class="btn btn-sm" id="wb-back-step3">← 返回调整分镜</button>
          <span style="font-size:11px;color:var(--fg-muted);">风格：${escapeHtml(kit?.name?.split('·')[0] || '默认')}</span>
        </div>
      </section>
    </div>

    <section class="wb-card">
      <div class="wb-card-head">
        <div class="wb-card-title" style="font-size:13.5px;">📂 已有整片项目（1键续剪 / 启动 Studio）</div>
        <button class="btn btn-ghost btn-sm" id="wb-refresh-projects">↻ 刷新列表</button>
      </div>
      ${
        state.videoProjects.length === 0
          ? `<div style="font-size:12px;color:var(--fg-muted);padding:6px 2px;">暂无已落盘的整片项目；点击上方「生成 storyboard.json」即可创建第一条整片！</div>`
          : `<div style="display:flex;flex-direction:column;gap:7px;">
              ${state.videoProjects
                .map(
                  (proj) => `
                <div class="wb-project-row">
                  <div>
                    <div style="font-size:13px;font-weight:700;color:var(--fg);">${escapeHtml(proj.title || proj.slug || proj.projectSlug)}</div>
                    <div style="font-size:11px;color:var(--fg-sec);font-family:var(--mono);margin-top:2px;">
                      ${escapeHtml(proj.slug || proj.projectSlug || '')} · ${escapeHtml(proj.sceneCount ?? '-')} 镜${proj.durationSec ? ` · ${Number(proj.durationSec).toFixed(1)}s` : ''}${proj.bpm ? ` · ${proj.bpm} BPM` : ''}${proj.styleKitId ? ` · ${escapeHtml(proj.styleKitId)}` : ''}${proj.hasBgm ? ' · 🎵BGM' : ''}
                    </div>
                  </div>
                  <div class="actions-row">
                    <button class="btn btn-primary btn-sm" data-wb-resume-studio="${escapeHtml(proj.slug || proj.projectSlug || '')}">🚀 启动 Studio</button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>`
      }
    </section>
  `;
}

function renderWorkbenchSection() {
  const analysis = analyzeScriptCopy(state.wb.scriptText);
  const kit = getWbStyleKit();
  const metrics = computeWorkbenchMetrics();
  const step = state.wb.step || 1;

  const stepsMeta = [
    { num: 1, label: '文案 / 思路', sub: analysis.charCount ? `${analysis.charCount}字 · ${analysis.signals.length}信号` : '输入主题或脚本', done: analysis.charCount >= 10 },
    { num: 2, label: '文案定风格', sub: kit ? kit.name.split('·')[0].trim() : '选择 Style Kit', done: Boolean(state.wb.selectedKitId) },
    { num: 3, label: '风格定节奏与 UI', sub: metrics.sceneCount ? `已配 ${metrics.sceneCount} 镜 (${metrics.totalSec}s)` : '节奏 + 30套积木', done: metrics.sceneCount > 0 },
    { num: 4, label: '节奏定 BGM & 启动', sub: `${metrics.bpm} BPM · 一键出片`, done: Boolean(state.wb.lastSavedPath || state.wb.studioUrl) },
  ];

  return `
    <div class="wb-shell">
      <nav class="wb-stepper" aria-label="整片工作流步骤">
        ${stepsMeta
          .map(
            (st) => `
          <button class="wb-step-pill ${step === st.num ? 'active' : ''} ${st.done ? 'done' : ''}" data-wb-step="${st.num}">
            <span class="wb-step-num">${st.done && step !== st.num ? '✓' : st.num}</span>
            <span class="wb-step-meta">
              <span class="wb-step-label">${escapeHtml(st.label)}</span>
              <span class="wb-step-sub">${escapeHtml(st.sub)}</span>
            </span>
          </button>
        `
          )
          .join('')}
      </nav>

      ${
        step === 1
          ? renderWbStep1(analysis)
          : step === 2
            ? renderWbStep2(analysis)
            : step === 3
              ? renderWbStep3()
              : renderWbStep4()
      }
    </div>
  `;
}

function bindWbBlockAddButtons() {
  document.querySelectorAll('[data-wb-add-block]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-wb-add-block');
      const block = getVideoUiKitScenes().find((b) => b.type === type);
      if (!block) return;
      state.wb.scenes.push(createSceneFromBlock(block));
      render();
      showToast(`+ 已加入分镜「${block.name}」`);
    });
  });
}

function bindWorkbenchEvents() {
  // Stepper navigation
  document.querySelectorAll('[data-wb-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.wb.step = Number(btn.getAttribute('data-wb-step')) || 1;
      render();
    });
  });

  // Step 1 events
  document.querySelectorAll('[data-wb-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = WB_COPY_PRESETS.find((x) => x.id === btn.getAttribute('data-wb-preset'));
      if (!p) return;
      state.wb.scriptText = p.text;
      state.wb.projectTitle = p.title;
      state.wb.projectSlug = p.slug;
      state.wb.slugEdited = false;
      render();
      showToast(`已填入样片文案：${p.title}`);
    });
  });
  document.getElementById('wb-clear-script')?.addEventListener('click', () => {
    state.wb.scriptText = '';
    render();
  });
  document.getElementById('wb-step1-title')?.addEventListener('input', (e) => {
    state.wb.projectTitle = e.target.value;
    if (!state.wb.slugEdited) state.wb.projectSlug = slugifyProjectName(e.target.value);
  });
  document.getElementById('wb-script-input')?.addEventListener('input', (e) => {
    state.wb.scriptText = e.target.value;
    const bar = document.getElementById('wb-signals-bar');
    if (bar) bar.innerHTML = renderWbSignalsHtml(analyzeScriptCopy(state.wb.scriptText));
  });
  document.getElementById('wb-copy-cocreate')?.addEventListener('click', async () => {
    await copyText(buildWorkbenchCopyCoCreatePrompt());
    showToast('已复制文案共创提示词！粘贴给 AI 即可一起打磨文案');
  });
  document.getElementById('wb-next-step2')?.addEventListener('click', () => {
    const analysis = analyzeScriptCopy(state.wb.scriptText);
    const ranked = rankStyleKitsForCopy(analysis, state.wb.scriptText);
    if (ranked[0]?.score > 0) {
      const topKit = ranked[0].kit;
      state.wb.selectedKitId = topKit.id;
      if (topKit.defaultPacingId) state.wb.selectedPacingId = topKit.defaultPacingId;
      const pObj = state.pacings.find((p) => p.id === state.wb.selectedPacingId);
      state.wb.bpm = Number(topKit.recommendedBpm?.ideal || pObj?.bpm || 120);
    }
    state.wb.step = 2;
    render();
  });

  // Step 2 events
  document.getElementById('wb-btn-new-kit')?.addEventListener('click', () => {
    state.modalForm = { kind: 'kit' };
    renderModal();
  });
  document.querySelectorAll('[data-wb-pick-kit]').forEach((card) => {
    card.addEventListener('click', async () => {
      const kitId = card.getAttribute('data-wb-pick-kit');
      const kit = state.styleKits.find((k) => k.id === kitId);
      if (!kit) return;
      state.wb.selectedKitId = kit.id;
      state.activeKitId = kit.id;
      if (kit.defaultPacingId) state.wb.selectedPacingId = kit.defaultPacingId;
      const pObj = state.pacings.find((p) => p.id === state.wb.selectedPacingId);
      state.wb.bpm = Number(kit.recommendedBpm?.ideal || pObj?.bpm || 120);
      render();
      showToast(`已锁定风格「${kit.name}」并同步推荐节奏`);
      try {
        await callServer('app_set_active_kit', { kitId: kit.id });
      } catch {}
    });
  });
  document.getElementById('wb-back-step1')?.addEventListener('click', () => { state.wb.step = 1; render(); });
  document.getElementById('wb-next-step3')?.addEventListener('click', () => { state.wb.step = 3; render(); });
  document.getElementById('wb-browse-all-skins')?.addEventListener('click', () => {
    state.tab = 'ui-styles';
    state.uiSubTab = 'skins';
    state.category = '优秀艺术家画风';
    state.uiSkinsLimit = 36;
    render();
  });
  document.getElementById('wb-apply-quick-skin')?.addEventListener('click', async () => {
    const sel = document.getElementById('wb-quick-skin-select');
    const uiId = sel?.value;
    if (!uiId) return showToast('请先从下拉框选择一套视觉皮肤');
    const u = state.uiStyles.find((x) => x.id === uiId);
    if (!u) return;
    try {
      const sc = await callServer('app_save_style_kit', {
        name: `${u.name.split('·')[0].trim()} · 单风格锁`,
        mode: 'single',
        description: u.description || `基于「${u.name}」创建的单风格视觉锁`,
        roles: [{ role: 'primary', label: '全片主视觉', ratio: '100%', uiStyleId: u.id, note: u.origin || u.category || '' }],
        activate: true,
      });
      ingestStatePayload(sc, false);
      if (sc?.activeKitId) state.wb.selectedKitId = sc.activeKitId;
      state.activeUiStyleId = u.id;
      render();
      showToast(`🔒 已将「${u.name}」锁定为当前项目视觉方案`);
    } catch (err) {
      showToast('创建单风格方案失败：' + String(err.message || err));
    }
  });

  // Step 3 events
  document.querySelectorAll('[data-wb-pick-pacing]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-wb-pick-pacing');
      const p = state.pacings.find((x) => x.id === pid);
      if (!p) return;
      state.wb.selectedPacingId = p.id;
      if (p.bpm) state.wb.bpm = Number(p.bpm);
      render();
      showToast(`已切换节奏「${p.name.split('·')[0].trim()}」(${p.bpm || 120} BPM)`);
    });
  });
  document.querySelectorAll('[data-wb-source-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-wb-source-mode');
      state.wb.uiSourceMode = mode;
      render();
      if (mode === 'repos17' && !state.wb.repoSearchLoadedOnce) {
        searchLocalUiRepos();
      }
    });
  });
  document.querySelectorAll('[data-wb-block-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.wb.blockCat = btn.getAttribute('data-wb-block-cat');
      render();
    });
  });
  const blockSearchEl = document.getElementById('wb-block-search');
  blockSearchEl?.addEventListener('input', (e) => {
    state.wb.blockSearch = e.target.value;
    const grid = document.getElementById('wb-block-grid');
    if (grid) {
      grid.innerHTML = renderWbKitBlocksGridHtml();
      bindWbBlockAddButtons();
    }
  });
  bindWbBlockAddButtons();

  // 17 Local UI Repos search events
  document.getElementById('wb-repo-search')?.addEventListener('input', (e) => {
    state.wb.repoSearchQuery = e.target.value;
  });
  document.getElementById('wb-repo-search')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchLocalUiRepos();
    }
  });
  document.getElementById('wb-repo-filter')?.addEventListener('change', (e) => {
    state.wb.repoFilter = e.target.value;
    searchLocalUiRepos();
  });
  document.getElementById('wb-repo-cat-filter')?.addEventListener('change', (e) => {
    state.wb.repoCategoryFilter = e.target.value;
    searchLocalUiRepos();
  });
  document.getElementById('wb-repo-search-btn')?.addEventListener('click', () => searchLocalUiRepos());
  const findRepoComp = (cid) =>
    state.wb.repoSearchResults.find((x) => x.id === cid) ||
    (state.uiComponentIndexSummary?.featuredComponents || []).find((x) => x.id === cid);
  document.querySelectorAll('[data-wb-add-repo-comp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cid = btn.getAttribute('data-wb-add-repo-comp');
      const comp = findRepoComp(cid);
      if (!comp) return;
      const fallbackBlock = getVideoUiKitScenes().find((b) => b.type === 'ui-glass-feature-stack') || FALLBACK_VIDEO_UI_KIT[0];
      state.wb.scenes.push(
        createSceneFromBlock(fallbackBlock, {
          title: `${comp.name} (${comp.repo})`,
          isL0Climax: true,
          customSourceRef: `${comp.repo}/${comp.relPath}`,
          props: { title: comp.name, sourceComponentId: comp.id, sourceRepo: comp.repo, relPath: comp.relPath },
        })
      );
      render();
      showToast(`+ 已将开源组件「${comp.name}」作为定制镜加入分镜车`);
    });
  });
  document.querySelectorAll('[data-wb-copy-repo-comp]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const cid = btn.getAttribute('data-wb-copy-repo-comp');
      const comp = findRepoComp(cid);
      if (!comp) return;
      const prompt = `[复用本地开源 UI 组件] 请调用 \`get_motion_details({ ids: ["${comp.id}"] })\` 读取本地仓库 \`${comp.repo}/${comp.relPath}\` 的源码，将其改写为基于 \`useSceneClock()\` 与 \`useStyleTokens()\` 的 60fps 确定性视频分镜组件。`;
      await copyText(prompt);
      showToast(`已复制「${comp.name}」源码帧化指令给 AI`);
    });
  });
  document.querySelectorAll('[data-wb-open-repo-file]').forEach((btn) => {
    btn.addEventListener('click', () => openFileInAuxPane(btn.getAttribute('data-wb-open-repo-file')));
  });

  // Scene cart events
  document.getElementById('wb-auto-populate')?.addEventListener('click', () => autoPopulateScenesFromCopy());
  document.getElementById('wb-auto-populate-empty')?.addEventListener('click', () => autoPopulateScenesFromCopy());
  document.getElementById('wb-clear-cart')?.addEventListener('click', () => {
    state.wb.scenes = [];
    render();
  });
  document.querySelectorAll('[data-wb-scene-title]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const idx = Number(inp.getAttribute('data-wb-scene-title'));
      if (state.wb.scenes[idx]) state.wb.scenes[idx].title = e.target.value;
    });
  });
  document.querySelectorAll('[data-wb-scene-tmode]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const idx = Number(sel.getAttribute('data-wb-scene-tmode'));
      if (state.wb.scenes[idx]) {
        state.wb.scenes[idx].timingMode = e.target.value;
        render();
      }
    });
  });
  document.querySelectorAll('[data-wb-scene-tval]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const idx = Number(inp.getAttribute('data-wb-scene-tval'));
      const sc = state.wb.scenes[idx];
      if (!sc) return;
      const val = parseFloat(e.target.value);
      if (Number.isFinite(val) && val > 0) {
        if (sc.timingMode === 'seconds') sc.seconds = val;
        else sc.beats = val;
        const sumEl = document.getElementById('wb-cart-summary');
        if (sumEl) {
          const m = computeWorkbenchMetrics();
          sumEl.textContent = `${m.totalBeats} 拍 ≈ ${m.totalSec}s @ ${m.bpm} BPM`;
        }
      }
    });
  });
  document.querySelectorAll('[data-wb-scene-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-wb-scene-role'));
      const sc = state.wb.scenes[idx];
      if (!sc) return;
      const order = ['primary', 'accent', 'secondary'];
      sc.themeRole = order[(order.indexOf(sc.themeRole) + 1) % order.length];
      render();
    });
  });
  document.querySelectorAll('[data-wb-scene-l0]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-wb-scene-l0'));
      if (state.wb.scenes[idx]) {
        state.wb.scenes[idx].isL0Climax = !state.wb.scenes[idx].isL0Climax;
        render();
      }
    });
  });
  document.querySelectorAll('[data-wb-scene-backdrop]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const idx = Number(sel.getAttribute('data-wb-scene-backdrop'));
      if (state.wb.scenes[idx]) state.wb.scenes[idx].l0Backdrop = e.target.value;
    });
  });
  document.querySelectorAll('[data-wb-scene-trans]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const idx = Number(sel.getAttribute('data-wb-scene-trans'));
      if (state.wb.scenes[idx]) state.wb.scenes[idx].transition = e.target.value;
    });
  });
  document.querySelectorAll('[data-wb-scene-up]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-wb-scene-up'));
      if (idx > 0) {
        const arr = state.wb.scenes;
        [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
        render();
      }
    });
  });
  document.querySelectorAll('[data-wb-scene-down]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-wb-scene-down'));
      const arr = state.wb.scenes;
      if (idx >= 0 && idx < arr.length - 1) {
        [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
        render();
      }
    });
  });
  document.querySelectorAll('[data-wb-scene-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-wb-scene-del'));
      state.wb.scenes.splice(idx, 1);
      render();
    });
  });
  document.getElementById('wb-back-step2')?.addEventListener('click', () => { state.wb.step = 2; render(); });
  document.getElementById('wb-next-step4')?.addEventListener('click', () => { state.wb.step = 4; render(); });

  // Step 4 events
  document.getElementById('wb-bpm-input')?.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    if (Number.isFinite(v) && v >= 40 && v <= 240) {
      state.wb.bpm = v;
      const statsEl = document.getElementById('wb-step4-stats');
      if (statsEl) {
        const m = computeWorkbenchMetrics();
        const vals = statsEl.querySelectorAll('.wb-stat-val');
        if (vals[1]) vals[1].textContent = `${m.totalSec}s`;
        if (vals[2]) vals[2].textContent = String(m.bpm);
      }
    }
  });
  document.getElementById('wb-bgm-offset')?.addEventListener('input', (e) => {
    state.wb.bgmOffsetSec = Number(e.target.value) || 0;
  });
  document.getElementById('wb-bgm-path')?.addEventListener('input', (e) => {
    state.wb.bgmPath = e.target.value;
  });
  document.getElementById('wb-srt-path')?.addEventListener('input', (e) => {
    state.wb.srtPath = e.target.value;
  });
  document.querySelectorAll('[data-wb-bgm-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.wb.bgmPath = btn.getAttribute('data-wb-bgm-preset') || '';
      const bpm = Number(btn.getAttribute('data-wb-bgm-bpm'));
      if (bpm) state.wb.bpm = bpm;
      render();
    });
  });
  document.getElementById('wb-analyze-bgm')?.addEventListener('click', () => analyzeWorkbenchBgm());
  document.getElementById('wb-apply-detected-bpm')?.addEventListener('click', () => {
    if (state.wb.bgmAnalysis?.bpm) {
      state.wb.bpm = Math.round(Number(state.wb.bgmAnalysis.bpm));
      render();
      showToast(`已将目标 BPM 同步为 ${state.wb.bpm}`);
    }
  });
  document.getElementById('wb-apply-rec-slice')?.addEventListener('click', () => {
    const startSec = Number(state.wb.bgmAnalysis?.recommendedSlice?.startSec);
    if (Number.isFinite(startSec)) {
      state.wb.bgmOffsetSec = Number(startSec.toFixed(2));
      render();
      showToast(`已应用推荐高潮起点：${state.wb.bgmOffsetSec}s`);
    }
  });
  document.querySelectorAll('[data-wb-set-offset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ts = Number(btn.getAttribute('data-wb-set-offset'));
      if (Number.isFinite(ts)) {
        state.wb.bgmOffsetSec = Number(ts.toFixed(2));
        render();
        showToast(`已将 BGM 起点偏移设为 Drop 点 ${state.wb.bgmOffsetSec}s`);
      }
    });
  });
  document.getElementById('wb-project-title')?.addEventListener('input', (e) => {
    state.wb.projectTitle = e.target.value;
    if (!state.wb.slugEdited) {
      state.wb.projectSlug = slugifyProjectName(e.target.value);
      const slugInp = document.getElementById('wb-project-slug');
      if (slugInp) slugInp.value = state.wb.projectSlug;
    }
  });
  document.getElementById('wb-project-slug')?.addEventListener('input', (e) => {
    state.wb.projectSlug = e.target.value;
    state.wb.slugEdited = true;
  });
  document.getElementById('wb-save-storyboard')?.addEventListener('click', () => saveWorkbenchStoryboard());
  document.getElementById('wb-launch-studio')?.addEventListener('click', () => launchWorkbenchStudio(null));
  document.getElementById('wb-copy-director-prompt')?.addEventListener('click', async () => {
    await copyText(buildWorkbenchDirectorPrompt());
    showToast('已复制整片导演方案！粘贴给 AI 即可协同精修或扩展 L0 高潮镜头');
  });
  document.getElementById('wb-open-studio-url')?.addEventListener('click', () => {
    if (state.wb.studioUrl) openExternalUrl(state.wb.studioUrl);
  });
  document.getElementById('wb-copy-studio-url')?.addEventListener('click', async () => {
    if (state.wb.studioUrl) {
      await copyText(state.wb.studioUrl);
      showToast('已复制 Studio 地址：' + state.wb.studioUrl);
    }
  });
  document.getElementById('wb-back-step3')?.addEventListener('click', () => { state.wb.step = 3; render(); });
  document.getElementById('wb-refresh-projects')?.addEventListener('click', () => refreshState(false));
  document.querySelectorAll('[data-wb-resume-studio]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slug = btn.getAttribute('data-wb-resume-studio');
      if (slug) launchWorkbenchStudio(slug);
    });
  });
}

function renderDownloadJumpNotice() {
  const n = state.lastDownloadNotice;
  if (!n) return '';
  return `
    <div class="dl-jump-banner">
      <span>✓ 已本地下载 <b>「${escapeHtml(n.name)}」</b> 并自动归入 <b>「${escapeHtml(n.targetLabel)}」</b></span>
      <div class="actions-row">
        <button class="btn btn-primary btn-sm" id="btn-jump-downloaded">立即前往「${escapeHtml(n.targetLabel)}」→</button>
        <button class="btn btn-ghost btn-sm" id="btn-dismiss-dl-notice">✕</button>
      </div>
    </div>
  `;
}

function mountVisibleTabCanvases(ctx) {
  if (ctx.isLibraryTab) {
    mountPreviewCanvases(ctx.motionsList);
    mountLocalCanvases(ctx.visibleLibraryLocal);
  }
  if (ctx.isVibeTab) {
    mountPreviewCanvases(ctx.motionsList);
    mountLocalCanvases(ctx.extraLocalVibe);
  }
  if (ctx.isUiTab) {
    if (state.uiSubTab === 'skins') {
      mountUiStyleCanvases(ctx.visibleUiStyles);
      attachStyleImgFallbacks(ctx.visibleUiStyles);
      hydrateStylePreviewImages(ctx.visibleUiStyles);
    }
    if (state.uiSubTab === 'local-ui') mountLocalCanvases(ctx.visibleUiLocalComps);
  }
  if (ctx.isPacingTab) {
    mountPacingCanvases(ctx.pacingsList);
    mountLocalCanvases(ctx.extraLocalPacing);
  }
  if (ctx.isSfxTab) {
    mountLocalCanvases(ctx.extraLocalSfx);
  }
  if (ctx.isFavTab) {
    const favSkins = state.uiStyles.filter((u) => u.favorite);
    mountUiStyleCanvases(favSkins);
    attachStyleImgFallbacks(favSkins);
    hydrateStylePreviewImages(favSkins);
    mountPreviewCanvases(state.motions.filter((m) => m.favorite));
    mountPacingCanvases(state.pacings.filter((p) => p.favorite));
    mountLocalCanvases(state.localItems.filter((l) => l.favorite));
  }
}

function buildRenderContext() {
  if (state.tab === 'local') {
    state.tab = 'library';
    state.motionSourceFilter = 'local';
  }
  const isWorkbenchTab = state.tab === 'workbench';
  const isLibraryTab = state.tab === 'library';
  const isVibeTab = state.tab === 'vibe-motion';
  const isUiTab = state.tab === 'ui-styles';
  const isRefTab = state.tab === 'references';
  const isPacingTab = state.tab === 'pacing';
  const isSfxTab = state.tab === 'sfx';
  const isFavTab = state.tab === 'favorites';
  const isMotionTab = isLibraryTab || isVibeTab;

  const localPart = partitionLocalItems();
  const vibeBundle = getVibeCatalogWithLocal();
  const builtinTotal = state.motions.filter((m) => m.source !== 'vibe-motion').length;

  const motionsList = isMotionTab ? getFilteredMotions() : [];
  const libraryLocalAll = isLibraryTab ? getFilteredLibraryLocalMotions() : [];
  const remainingSlots = Math.max(0, state.libraryLimit - motionsList.length);
  const visibleLibraryLocal = isLibraryTab ? libraryLocalAll.slice(0, remainingSlots) : [];
  const extraLocalVibe = isVibeTab ? getFilteredExtraLocalVibe() : [];
  const uiStylesList = isUiTab && state.uiSubTab === 'skins' ? getFilteredUiStyles() : [];
  const visibleUiStyles = isUiTab && state.uiSubTab === 'skins' ? uiStylesList.slice(0, state.uiSkinsLimit) : [];
  const uiLocalBundle = isUiTab ? getFilteredUiLocalBundle() : null;
  const visibleUiLocalComps = isUiTab && state.uiSubTab === 'local-ui' ? (uiLocalBundle?.filteredComponents || []).slice(0, state.uiLocalLimit) : [];
  const pacingsList = isPacingTab ? getFilteredPacings() : [];
  const pacingIds = new Set(state.pacings.map((p) => p.id));
  const extraLocalPacing = isPacingTab ? localPart.pacing.filter((l) => !pacingIds.has(l.sourceId)) : [];
  const sfxList = isSfxTab ? getFilteredSfx() : [];
  const sfxIds = new Set(state.sfxItems.map((s) => s.id));
  const extraLocalSfx = isSfxTab ? localPart.sfx.filter((l) => !sfxIds.has(l.sourceId)) : [];
  const refsList = isRefTab ? getFilteredReferences() : [];

  const counts = {
    library: builtinTotal + localPart.library.length,
    uiStyles: state.uiStyles.length + getVideoUiKitScenes().length + localPart['ui-styles'].length,
    sfx: (state.stats.sfxCount || state.sfxItems.length) + localPart.sfx.filter((l) => !sfxIds.has(l.sourceId)).length,
    pacing: (state.stats.pacingCount || state.pacings.length) + localPart.pacing.filter((l) => !pacingIds.has(l.sourceId)).length,
    vibe: vibeBundle.enrichedVibe.length + vibeBundle.extraLocalVibe.length,
    refs: state.stats.refCount || state.references.length,
    builtinTotal,
    localLibraryTotal: localPart.library.length,
  };

  return {
    isWorkbenchTab,
    isLibraryTab,
    isVibeTab,
    isUiTab,
    isRefTab,
    isPacingTab,
    isSfxTab,
    isFavTab,
    isMotionTab,
    localPart,
    motionsList,
    libraryLocalAll,
    visibleLibraryLocal,
    extraLocalVibe,
    uiStylesList,
    visibleUiStyles,
    uiLocalBundle,
    visibleUiLocalComps,
    pacingsList,
    extraLocalPacing,
    sfxList,
    extraLocalSfx,
    refsList,
    counts,
  };
}

function renderActiveSection(ctx) {
  if (ctx.isWorkbenchTab) return renderWorkbenchSection();
  if (state.loading) return `<div class="empty-state">正在加载本地素材库...</div>`;
  const dlNotice = renderDownloadJumpNotice();
  if (ctx.isFavTab) return `${dlNotice}${renderFavoritesSection()}`;
  if (ctx.isUiTab) return `${dlNotice}${renderUiStylesSection(ctx.uiStylesList, ctx.visibleUiStyles, ctx.uiLocalBundle)}`;
  if (ctx.isRefTab) return `${dlNotice}${renderReferencesSection(ctx.refsList)}`;
  if (ctx.isSfxTab) return `${dlNotice}${renderSfxSection(ctx.sfxList, ctx.extraLocalSfx)}`;
  if (ctx.isPacingTab) return `${dlNotice}${renderPacingsSection(ctx.pacingsList, ctx.extraLocalPacing)}`;
  return `${dlNotice}${renderMotionsSection(ctx)}`;
}

function render() {
  cleanupOldCanvases();
  const root = document.getElementById('app');
  if (!root) return;

  if (state.activeWebview) {
    root.innerHTML = renderEmbeddedWebview();
    bindWebviewEvents();
    return;
  }

  const ctx = buildRenderContext();
  const { isWorkbenchTab, isLibraryTab, isVibeTab, isUiTab, isRefTab, isPacingTab, isSfxTab, isFavTab, isMotionTab, counts } = ctx;

  const cats = isUiTab
    ? UI_STYLE_CATEGORIES
    : isRefTab
      ? REF_CATEGORIES
      : isPacingTab
        ? PACING_CATEGORIES
        : isSfxTab
          ? SFX_CATEGORIES
          : isVibeTab
            ? VIBE_CATEGORIES
            : MOTION_CATEGORIES;
  if ((isMotionTab || (isUiTab && state.uiSubTab === 'skins') || isPacingTab || isSfxTab || isRefTab) && !cats.includes(state.category)) {
    state.category = '全部';
  }

  const showTopCategoryPills = !isWorkbenchTab && !isFavTab && !isUiTab;
  const createLabel = isWorkbenchTab ? '+ 风格方案' : isUiTab ? '+ UI风格' : isRefTab ? '+ 参考站' : isPacingTab ? '+ 节奏' : isSfxTab ? '+ 音效' : '+ 动效';
  const searchPlaceholder = isUiTab
    ? state.uiSubTab === 'kit30'
      ? '搜索 30 套 60fps 确定性 UI 积木（如 Bento / 锁屏 / 柱状图 / 灵动岛）...'
      : state.uiSubTab === 'local-ui'
        ? '过滤本地 15 套开源 UI 仓与 105 个本地卡片组件（如 shadcn / tremor / Bento / Dock）...'
        : `搜索 ${state.uiStyles.length} 套视觉皮肤（千里江山图 / 清明上河图 / 梵高 / 歧路旅人 / Apple / 包豪斯 / 敦煌）...`
    : isRefTab
      ? '搜索参考网站（如 shadcn / tweakcn / 21st.dev / MotionHarness / UISFX）...'
      : isPacingTab
        ? '搜索剪辑节奏、BPM、留白、钩子...'
        : isSfxTab
          ? '搜索音效名称、场景（扫风/重击/气泡/点击/金币）或开源音效站...'
          : isVibeTab
            ? '搜索 Vibe Motion 技能、Remotion / Three.js 模板...'
            : isFavTab
              ? '搜索我的收藏夹...'
              : '搜索全部 345 项动效（内置预设 + Animate.css / React Bits / Magic UI / Motion Primitives）...';

  root.innerHTML = `
    <div class="app-shell" style="${isWorkbenchTab ? 'padding-bottom:28px;' : ''}">
      <header class="topbar">
        <div class="topbar-row">
          <div class="brand">
            <span class="brand-icon">▶</span>
            <div>
              <div class="brand-title">素材库 <span class="ver-badge">v4.1</span></div>
              <div class="brand-sub">文案 → 风格 → 节奏与UI → BGM启动 · 全本地资产已归类融合</div>
            </div>
          </div>
          <div class="actions-row">
            <button class="btn btn-fav-top ${isFavTab ? 'active' : ''}" id="btn-favorites" title="查看全部收藏">★ 收藏 ${state.stats.favoriteCount || 0}</button>
            <button class="btn btn-ghost" id="btn-refresh" title="同步本地目录">↻</button>
            <button class="btn btn-primary" id="btn-create">${createLabel}</button>
          </div>
        </div>

        <div class="tabs">
          <button class="tab-btn tab-workbench ${isWorkbenchTab ? 'active' : ''}" data-tab="workbench">
            🎬 整片工作台 <span class="tab-count">${state.wb.scenes.length || 4}</span>
          </button>
          <button class="tab-btn ${isLibraryTab ? 'active' : ''}" data-tab="library">
            动效库 <span class="tab-count">${counts.library}</span>
          </button>
          <button class="tab-btn ${isUiTab ? 'active' : ''}" data-tab="ui-styles">
            UI风格与组件 <span class="tab-count">${counts.uiStyles}</span>
          </button>
          <button class="tab-btn ${isSfxTab ? 'active' : ''}" data-tab="sfx">
            音效库 <span class="tab-count">${counts.sfx}</span>
          </button>
          <button class="tab-btn ${isPacingTab ? 'active' : ''}" data-tab="pacing">
            剪辑节奏 <span class="tab-count">${counts.pacing}</span>
          </button>
          <button class="tab-btn ${isVibeTab ? 'active' : ''}" data-tab="vibe-motion">
            Vibe <span class="tab-count">${counts.vibe}</span>
          </button>
          <button class="tab-btn ${isRefTab ? 'active' : ''}" data-tab="references">
            参考站 <span class="tab-count">${counts.refs}</span>
          </button>
        </div>

        ${!isWorkbenchTab ? renderStyleKitBar() : ''}

        ${
          !isWorkbenchTab
            ? `
        <div class="filters">
          <input id="search-input" class="search-input" type="search" value="${escapeHtml(state.search)}" placeholder="${searchPlaceholder}" />
          ${
            isMotionTab
              ? `
            <select id="stack-select" class="select-input" title="按技术栈筛选">
              ${['全部', 'HTML/Canvas', 'Remotion', 'Three.js', 'Vibe Skill', 'React', 'CSS', 'Tailwind']
                .map((s) => `<option value="${s}" ${state.stackFilter === s ? 'selected' : ''}>${s === '全部' ? '全技术栈' : s}</option>`)
                .join('')}
            </select>
          `
              : ''
          }
          ${
            isSfxTab && state.category !== '🌐 开源/免费音效站'
              ? (() => {
                  const pool =
                    state.category !== '全部' && state.category !== '★ 已收藏'
                      ? state.sfxItems.filter((x) => x.category === state.category)
                      : state.category === '★ 已收藏'
                        ? state.sfxItems.filter((x) => x.favorite)
                        : state.sfxItems;
                  const groups = ['全部', ...Array.from(new Set(pool.map((x) => x.subGroup || '其他')))];
                  return `
            <select id="sfx-group-select" class="select-input" title="按细分音效包筛选">
              ${groups
                .map((g) => `<option value="${escapeHtml(g)}" ${state.sfxGroupFilter === g ? 'selected' : ''}>${g === '全部' ? `全细分包 (${pool.length})` : g}</option>`)
                .join('')}
            </select>
          `;
                })()
              : ''
          }
          ${
            isMotionTab || (isUiTab && state.uiSubTab === 'local-ui') || isFavTab
              ? `
            <div class="ratio-toggle" title="切换预览画幅">
              <button class="ratio-btn ${state.aspectRatio === '9:16' ? 'active' : ''}" data-ratio="9:16">9:16</button>
              <button class="ratio-btn ${state.aspectRatio === '16:9' ? 'active' : ''}" data-ratio="16:9">16:9</button>
            </div>
          `
              : ''
          }
        </div>

        ${
          showTopCategoryPills
            ? `
          <div class="pills">
            ${cats
              .map(
                (c) => `<button class="pill ${state.category === c ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
              )
              .join('')}
          </div>
        `
            : ''
        }
        `
            : ''
        }
      </header>

      <main class="content" id="main-content">
        ${renderActiveSection(ctx)}
      </main>
    </div>

    ${!isWorkbenchTab ? renderBasket() : ''}
    <div id="modal-root"></div>
    <div id="toast" class="toast hidden"></div>
  `;

  bindMainEvents();
  bindContentEvents();
  if (isWorkbenchTab) bindWorkbenchEvents();
  mountVisibleTabCanvases(ctx);
  renderModal();
}

function rerenderContentOnly() {
  cleanupOldCanvases();
  const mainEl = document.getElementById('main-content');
  if (!mainEl) return render();
  const ctx = buildRenderContext();
  mainEl.innerHTML = renderActiveSection(ctx);
  bindContentEvents();
  if (ctx.isWorkbenchTab) bindWorkbenchEvents();
  mountVisibleTabCanvases(ctx);
}

function renderUiStyleCardHtml(u) {
  const activeUi = getActiveUiStyle();
  const isAct = activeUi?.id === u.id;
  const isPicked = state.selectedUiStyleIds.has(u.id);
  const kit = getActiveKit();
  const kitRole = kit?.roles?.find((r) => r.uiStyleId === u.id);
  const tk = u.tokens || {};
  const ds = u.designSpec || {};
  const swatches = [tk.bg, tk.bg2, tk.surfaceSolid || tk.surface, tk.accent, tk.accent2].filter(Boolean).slice(0, 5);
  const originMeta = [u.origin, u.subGroup].filter(Boolean).join(' · ');
  const cardOrnaments = Array.isArray(ds.ornaments) ? ds.ornaments.slice(0, 2) : [];
  const hasRealImg = Boolean(u.previewImageRel);
  const realImgSrc = hasRealImg ? getStylePreviewSrc(u) : '';
  const isGame = u.category === '游戏风格设计';
  const isWeb = u.category === '网站与产品设计';
  const imgLabel = isGame
    ? '游戏实机'
    : isWeb
      ? '官网实拍'
      : u.previewImageLabel || '原画真迹';
  const rightPaneLabel = isGame ? '1:1 HUD 演示' : isWeb ? '1:1 UI 演示' : 'UI 演示稿';
  const viewMode = state.uiSkinViewMode || 'dual';
  // Restore universal dual-split across ALL 270 styles (incl. all 80 Games & all 34 Websites!)
  const showDual = viewMode === 'dual' && hasRealImg;
  const showOrigOnly = viewMode === 'orig' && hasRealImg;
  const statusBadge = isAct
    ? `<span class="ui-style-active-badge">✓ 应用换肤中</span>`
    : isPicked
      ? `<span class="ui-style-active-badge">✓ 已选入配方</span>`
      : kitRole
        ? `<span class="ui-style-active-badge" style="background:rgba(52,199,89,0.94);">🔒 ${escapeHtml(kitRole.label)}</span>`
        : '';

  const stageHtml = showDual
    ? `
      <div class="stage-wrap ratio-ui-style skin-dual-stage" data-open-skin-lightbox="${escapeHtml(u.id)}">
        <div class="skin-dual-pane pane-orig">
          <img class="style-real-img" data-style-preview-img="${escapeHtml(u.id)}" ${realImgSrc ? `src="${escapeHtml(realImgSrc)}"` : ''} alt="${escapeHtml(u.name)}" loading="lazy" decoding="async" />
          <span class="skin-pane-tag tag-left">原作</span>
        </div>
        <div class="skin-dual-pane pane-ui">
          <canvas class="stage-canvas" data-ui-canvas-id="${escapeHtml(u.id)}"></canvas>
          <span class="skin-pane-tag tag-right">${escapeHtml(rightPaneLabel)}</span>
        </div>
        <div class="stage-badges">
          <span class="badge-chip">${escapeHtml(u.subGroup || u.category)}</span>
          <button class="star-btn ${u.favorite ? 'active' : ''}" data-star-ui="${escapeHtml(u.id)}" title="收藏">${u.favorite ? '★' : '☆'}</button>
        </div>
        ${statusBadge}
      </div>`
    : showOrigOnly
      ? `
      <div class="stage-wrap ratio-ui-style has-real-img" data-open-skin-lightbox="${escapeHtml(u.id)}">
        <img class="style-real-img" data-style-preview-img="${escapeHtml(u.id)}" ${realImgSrc ? `src="${escapeHtml(realImgSrc)}"` : ''} alt="${escapeHtml(u.name)}" loading="lazy" decoding="async" />
        <div class="stage-badges">
          <span class="badge-chip">${escapeHtml(u.subGroup || u.category)}</span>
          <button class="star-btn ${u.favorite ? 'active' : ''}" data-star-ui="${escapeHtml(u.id)}" title="收藏">${u.favorite ? '★' : '☆'}</button>
        </div>
        <div class="style-img-footer">
          <span class="style-img-zoom-cue">🔍 看原图</span>
          <span class="style-img-label-pill">${escapeHtml(imgLabel)}</span>
        </div>
        ${statusBadge}
      </div>`
      : `
      <div class="stage-wrap ratio-ui-style" data-open-skin-lightbox="${escapeHtml(u.id)}">
        <canvas class="stage-canvas" data-ui-canvas-id="${escapeHtml(u.id)}"></canvas>
        <div class="stage-badges">
          <span class="badge-chip">${escapeHtml(u.subGroup || u.category)}</span>
          <button class="star-btn ${u.favorite ? 'active' : ''}" data-star-ui="${escapeHtml(u.id)}" title="收藏">${u.favorite ? '★' : '☆'}</button>
        </div>
        <span class="skin-pane-tag tag-right">${escapeHtml(rightPaneLabel)}</span>
        ${statusBadge}
      </div>`;

  return `
    <article class="card ${isAct || isPicked ? 'selected' : ''}" data-ui-card="${escapeHtml(u.id)}">
      ${stageHtml}
      <div class="card-body">
        <div class="card-title">${escapeHtml(u.name)}</div>
        ${originMeta ? `<div class="skin-origin">${escapeHtml(originMeta)}</div>` : ''}
        <div class="swatch-strip">
          ${swatches
            .map((c) => `<span class="swatch-chip swatch-dot-5" style="background:${escapeHtml(c)}" title="${escapeHtml(c)}"></span>`)
            .join('')}
          <span class="tag">${tk.mode === 'light' ? '浅色' : '暗色'}</span>
          ${u.uiArchetype ? `<span class="tag">${escapeHtml(u.uiArchetype)}</span>` : tk.pattern ? `<span class="tag">${escapeHtml(tk.pattern)}</span>` : `<span class="tag">圆角 ${tk.radius ?? 12}px</span>`}
        </div>
        ${
          ds.containerShape || cardOrnaments.length
            ? `<div class="skin-dna-row">
                ${ds.containerShape ? `<span class="skin-shape-pill" title="容器造型：${escapeHtml(ds.containerShape)}">◇ ${escapeHtml(ds.containerShape)}</span>` : ''}
                ${cardOrnaments.map((orn) => `<span class="skin-orn-chip" title="标志装饰：${escapeHtml(orn)}">${escapeHtml(orn)}</span>`).join('')}
              </div>`
            : ''
        }
        ${
          u.brushwork || u.atmosphere
            ? `<div class="skin-craft-lines">
                ${u.brushwork ? `<div class="skin-craft-line" title="笔触与肌理：${escapeHtml(u.brushwork)}"><b>🖌️ 笔触</b><span>${escapeHtml(u.brushwork)}</span></div>` : ''}
                ${u.atmosphere ? `<div class="skin-craft-line" title="整体氛围感：${escapeHtml(u.atmosphere)}"><b>🌫️ 氛围</b><span>${escapeHtml(u.atmosphere)}</span></div>` : ''}
              </div>`
            : ''
        }
        <div class="card-desc">${escapeHtml(u.description)}</div>
        <div class="card-actions-grid">
          <button class="btn ${isPicked ? 'btn-primary' : ''}" data-select-ui="${escapeHtml(u.id)}" title="加入底部通用配方栏（支持多套混搭）">${isPicked ? '✓ 已选' : '+ 选用'}</button>
          <button class="btn ${isAct ? 'btn-soft' : ''}" data-apply-ui="${escapeHtml(u.id)}" title="立刻套用到所有动效画布实时换肤预览">${isAct ? '✓ 预览中' : '🎨 应用预览皮肤'}</button>
          <button class="btn" data-copy-ui-ai="${escapeHtml(u.id)}" title="复制完整 UI Token 指令给 AI">📋 复制给AI用</button>
          <button class="btn" data-detail-ui="${escapeHtml(u.id)}">🔍 查看详情</button>
        </div>
        <div class="actions-row" style="justify-content:flex-end;margin-top:1px;">
          <button class="btn btn-ghost" data-preview-ui-motions="${escapeHtml(u.id)}" style="font-size:10.5px;padding:2px 6px;" title="切到动效页看该皮肤实时效果">▶ 看动效效果</button>
        </div>
      </div>
    </article>
  `;
}

function renderUiStylesSection(list, visibleList, uiLocalBundle) {
  const kit30 = getVideoUiKitScenes();
  const localUiAll = uiLocalBundle?.allLocalUi || partitionLocalItems()['ui-styles'];
  const subTabsBar = `
    <div class="sub-tabs-bar">
      <div class="sub-tabs" role="tablist">
        <button class="sub-tab-btn ${state.uiSubTab === 'skins' ? 'active' : ''}" data-ui-subtab="skins">
          🎨 视觉皮肤 <span class="tab-count">${state.uiStyles.length}</span>
        </button>
        <button class="sub-tab-btn ${state.uiSubTab === 'kit30' ? 'active' : ''}" data-ui-subtab="kit30">
          🎬 60fps 积木 <span class="tab-count">${kit30.length}</span>
        </button>
        <button class="sub-tab-btn ${state.uiSubTab === 'local-ui' ? 'active' : ''}" data-ui-subtab="local-ui">
          📦 本地 UI 库与组件 <span class="tab-count">${localUiAll.length}</span>
        </button>
      </div>
      ${
        state.wb.scenes.length > 0
          ? `<button class="btn btn-soft btn-sm" id="btn-ui-goto-wb">🎬 工作台已装 ${state.wb.scenes.length} 镜 →</button>`
          : ''
      }
    </div>
  `;

  if (state.uiSubTab === 'kit30') {
    const q = state.search.trim().toLowerCase();
    const filteredBlocks = kit30.filter((b) => {
      if (state.uiKitBlockCat !== 'all' && b.category !== state.uiKitBlockCat) return false;
      if (q) {
        const hay = `${b.type} ${b.name} ${b.sourceLib || ''} ${b.description || ''} ${(b.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return `
      ${subTabsBar}
      <div class="info-banner">
        <span>🎬 <b>${kit30.length} 套确定性 60fps 视频 UI 积木</b>（零闪帧，自动响应当前 Style Kit 色板）。点「<b>+ 加入分镜</b>」直接送入整片工作台！</span>
        <button class="btn btn-primary btn-sm" id="btn-ui-goto-wb-step3">前往工作台第③步 →</button>
      </div>
      <div class="pills" style="padding:0 0 10px;">
        ${WB_BLOCK_CATS.map(
          (c) => `<button class="pill ${state.uiKitBlockCat === c.id ? 'active' : ''}" data-ui-kit-cat="${escapeHtml(c.id)}">${escapeHtml(c.label)}</button>`
        ).join('')}
      </div>
      ${
        filteredBlocks.length === 0
          ? `<div class="empty-state">没有匹配的 60fps 积木，试试切换分类或清空搜索词。</div>`
          : `<div class="wb-block-grid" style="max-height:none;">
              ${filteredBlocks
                .map((b) => {
                  const catLabel = WB_BLOCK_CATS.find((c) => c.id === b.category)?.label || b.categoryLabel || b.category;
                  const inCartCount = state.wb.scenes.filter((s) => s.type === b.type).length;
                  const isPicked = state.selectedVideoKitTypes.has(b.type);
                  return `
                    <div class="wb-block-card ${isPicked ? 'selected' : ''}" style="background:var(--surface);box-shadow:var(--shadow-card);">
                      <div class="wb-block-head">
                        <div class="wb-block-title">${escapeHtml(b.name)}</div>
                        <span class="wb-block-cat">${escapeHtml(catLabel)}</span>
                      </div>
                      <div class="wb-block-source">${escapeHtml(b.sourceLib || 'video-ui-kit · 60fps')}</div>
                      <div class="wb-block-desc">${escapeHtml(b.description || '')}</div>
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:4px;flex-wrap:wrap;">
                        <span class="tag">${escapeHtml(b.defaultBeats || 4)}拍 · ${escapeHtml(b.defaultThemeRole || 'primary')}</span>
                        <div style="display:flex;gap:5px;align-items:center;">
                          <button class="btn btn-sm ${isPicked ? 'btn-primary' : ''}" data-select-videokit="${escapeHtml(b.type)}" title="加入底部通用配方栏">${isPicked ? '✓ 已选' : '+ 选用'}</button>
                          <button class="btn btn-sm ${inCartCount > 0 ? 'btn-soft' : ''}" data-ui-add-block="${escapeHtml(b.type)}">
                            ${inCartCount > 0 ? `+ 再加 (已装${inCartCount})` : '+ 加入分镜'}
                          </button>
                        </div>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    `;
  }

  if (state.uiSubTab === 'local-ui') {
    const bundle = uiLocalBundle || getFilteredUiLocalBundle();
    const summary = state.uiComponentIndexSummary;
    const repoStats = summary?.repoStats || {};
    const repoNames = Object.keys(repoStats);
    const totalRepos = summary?.totalRepos || repoNames.length || 18;
    const totalIndexed = summary?.totalComponents || repoNames.reduce((acc, k) => acc + (repoStats[k]?.componentCount || 0), 0);
    const br = state.uiRepoBrowser;
    const repoCategories = [
      ['all', '全分类'],
      ['card', '卡片 card'],
      ['data', '数据 data'],
      ['mockup', '界面 mockup'],
      ['text', '文字 text'],
      ['fx', '特效 fx'],
      ['background', '背景 bg'],
      ['control', '控件 control'],
      ['layout', '布局 layout'],
    ];

    const compRepos = ['全部', ...Array.from(new Set(bundle.components.map((x) => x.sourceRepo || '其他')))];
    const visibleComps = bundle.filteredComponents.slice(0, state.uiLocalLimit);
    const remainComps = bundle.filteredComponents.length - visibleComps.length;

    const indexPanel = `
      <div class="ui-index-box">
        <div class="wb-card-head">
          <div>
            <div style="font-size:13px;font-weight:700;color:var(--fg);">🔍 ${totalRepos} 套本地开源 UI 仓 · ${totalIndexed || 1601} 个真实组件源码秒搜</div>
            <div style="font-size:11px;color:var(--fg-sec);">点击下方任意开源仓库卡片或直接搜索英文组件名，即可直查源码并一键加入分镜或发给 AI 帧化。</div>
          </div>
          ${br.repo !== 'all' ? `<button class="btn btn-ghost btn-sm" id="ui-idx-clear-repo">× 取消仓库筛选 (${escapeHtml(br.repo)})</button>` : ''}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <input id="ui-idx-search" class="search-input" type="search" value="${escapeHtml(br.query)}" placeholder="搜索 ${totalIndexed || 1601} 个已索引源码组件（如 bento / chart / card / dialog / beam / dock）..." />
          <select id="ui-idx-repo" class="select-input">
            <option value="all" ${br.repo === 'all' ? 'selected' : ''}>全部 ${totalRepos} 仓 (${totalIndexed})</option>
            ${repoNames
              .map((r) => `<option value="${escapeHtml(r)}" ${br.repo === r ? 'selected' : ''}>${escapeHtml(r)} (${repoStats[r]?.componentCount || 0})</option>`)
              .join('')}
          </select>
          <select id="ui-idx-cat" class="select-input">
            ${repoCategories.map(([v, l]) => `<option value="${v}" ${br.category === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
          <button class="btn btn-primary btn-sm" id="ui-idx-btn" ${br.loading ? 'disabled' : ''}>${br.loading ? '检索中...' : '🔍 检索'}</button>
        </div>
        ${
          br.loading
            ? `<div style="font-size:12px;color:var(--fg-sec);padding:10px 4px;">正在毫秒检索 ${totalRepos} 套开源 UI 仓组件索引...</div>`
            : br.loadedOnce
              ? br.items.length === 0
                ? `<div style="font-size:12px;color:var(--fg-muted);padding:8px 4px;">未命中匹配组件，可换个关键词或清空分类筛选。</div>`
                : `
                  <div style="font-size:11px;color:var(--fg-sec);">命中 <b>${br.totalMatched}</b> 个组件源码（展示前 ${br.items.length} 项${br.repo !== 'all' ? ` · 仓库 <b>${escapeHtml(br.repo)}</b>` : ''}）</div>
                  <div class="wb-block-grid" style="max-height:300px;">
                    ${br.items
                      .map((c) => {
                        const isPicked = state.selectedUiCompIds.has(c.id);
                        return `
                      <div class="wb-block-card ${isPicked ? 'selected' : ''}">
                        <div class="wb-block-head">
                          <div class="wb-block-title">${escapeHtml(c.name)}</div>
                          <span class="wb-block-cat">T${escapeHtml(c.tier || 2)}</span>
                        </div>
                        <div class="wb-block-source">${escapeHtml(c.repo)} · ${escapeHtml(c.category || 'ui')}</div>
                        <div class="wb-block-desc" style="font-family:var(--mono);font-size:10px;word-break:break-all;">${escapeHtml(c.relPath || '')}</div>
                        <div style="display:flex;gap:4px;margin-top:2px;">
                          <button class="btn btn-sm ${isPicked ? 'btn-primary' : ''}" data-select-uicomp="${escapeHtml(c.id)}" title="加入底部通用配方栏">${isPicked ? '✓ 已选' : '+ 选用'}</button>
                          <button class="btn btn-sm btn-soft" style="flex:1;" data-ui-idx-add="${escapeHtml(c.id)}">+ 加入分镜</button>
                          <button class="btn btn-sm" data-ui-idx-copy="${escapeHtml(c.id)}" title="复制给 AI 做 60fps 帧化">📋</button>
                          ${c.absolutePath ? `<button class="btn btn-sm" data-open-local-file="${escapeHtml(c.absolutePath)}" title="侧边打开源码">📂</button>` : ''}
                        </div>
                      </div>
                    `;
                      })
                      .join('')}
                  </div>`
              : ''
        }
      </div>
    `;

    const reposBlock =
      bundle.filteredRepos.length > 0
        ? `
        <div class="section-heading">
          <span>📦 本地开源 UI 仓库（${bundle.filteredRepos.length} 套完整仓库 · 点击直查该仓组件）</span>
        </div>
        <div class="ui-repo-grid">
          ${bundle.filteredRepos
            .map((loc) => {
              const folderKey = String(loc.folderRel || '').split('/').pop() || '';
              const compCount = repoStats[folderKey]?.componentCount || 0;
              const isSelectedRepo = br.repo === folderKey && br.loadedOnce;
              const isSel = state.selectedLocalIds.has(loc.id);
              return `
                <article class="ui-repo-card ${isSelectedRepo ? 'active' : ''} ${isSel ? 'selected' : ''}" data-local-repo-card="${escapeHtml(loc.id)}">
                  <div class="ref-head">
                    <div>
                      <div class="card-title">${escapeHtml(loc.name)}</div>
                      <div class="ref-domain" style="font-size:10px;">${escapeHtml(folderKey || loc.folderRel || '')}</div>
                    </div>
                    <button class="star-btn ${loc.favorite ? 'active' : ''}" data-star-local="${escapeHtml(loc.id)}" title="收藏">${loc.favorite ? '★' : '☆'}</button>
                  </div>
                  <div class="card-desc">${escapeHtml(loc.description || '')}</div>
                  <div class="tag-row">
                    <span class="badge-local">✓ 本地</span>
                    ${loc.sourceRepo ? `<span class="tag">${escapeHtml(loc.sourceRepo)}</span>` : ''}
                    ${compCount ? `<span class="tag tag-stack">${compCount} 索引组件</span>` : ''}
                    <span class="tag">${loc.fileCount || 0} 文件</span>
                  </div>
                  <div class="card-actions-grid">
                    <button class="btn ${isSel ? 'btn-primary' : ''}" data-select-local="${escapeHtml(loc.id)}" title="加入底部通用配方栏">${isSel ? '✓ 已选' : '+ 选用'}</button>
                    <button class="btn btn-soft" data-ui-browse-repo="${escapeHtml(folderKey)}">🔍 查该仓组件</button>
                    <button class="btn" data-copy-local-ai="${escapeHtml(loc.id)}">📋 复制给AI</button>
                    <button class="btn" data-detail-local="${escapeHtml(loc.id)}">详情/文件</button>
                  </div>
                  <div class="actions-row" style="justify-content:flex-end;margin-top:1px;">
                    <button class="btn btn-ghost" data-open-local-file="${escapeHtml(loc.primaryFilePath || '')}" style="font-size:10.5px;padding:2px 6px;">📂 打开目录</button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>`
        : '';

    const compPager =
      remainComps > 0
        ? `<div style="display:flex;justify-content:center;gap:8px;padding:12px 0 6px;">
            <button class="btn btn-primary" id="btn-ui-local-more">加载更多 (+36) · 已显示 ${visibleComps.length} / ${bundle.filteredComponents.length}</button>
            <button class="btn" id="btn-ui-local-all">展开全部 (${bundle.filteredComponents.length})</button>
          </div>`
        : bundle.filteredComponents.length > 36
          ? `<div style="text-align:center;font-size:11px;color:var(--fg-muted);padding:10px 0 4px;">已全部显示 ${bundle.filteredComponents.length} 个本地卡片 UI 组件</div>`
          : '';

    const compsBlock = `
      <div class="section-heading">
        <span>🧩 本地卡片 UI 组件（${bundle.filteredComponents.length} / ${bundle.components.length} · 含实时动画预览）</span>
      </div>
      <div class="pills" style="padding:0 0 10px;">
        ${compRepos
          .map((rp) => {
            const cnt = rp === '全部' ? bundle.components.length : bundle.components.filter((x) => (x.sourceRepo || '其他') === rp).length;
            return `<button class="pill ${state.uiLocalRepoFilter === rp ? 'active' : ''}" data-ui-local-repo="${escapeHtml(rp)}">${escapeHtml(rp)} (${cnt})</button>`;
          })
          .join('')}
      </div>
      ${
        visibleComps.length === 0
          ? `<div class="empty-state">没有匹配的本地卡片 UI 组件，试试清空搜索词或切换来源。</div>`
          : `<div class="motion-grid">${visibleComps.map((loc) => renderLocalCard(loc)).join('')}</div>${compPager}`
      }
    `;

    return `${subTabsBar}${indexPanel}${reposBlock}${compsBlock}`;
  }

  // Default sub-tab: 'skins' (156 curated visual skins — Master Artists strictly FIRST!)
  const uiSites = getUiReferenceSites();
  const isSitesOnly = state.category === '🌐 开源 UI 库与灵感站';
  const kit = getActiveKit();

  const skinCatPills = `
    <div class="pills skin-cat-pills" role="tablist">
      ${UI_SKIN_CATEGORY_DEFS.map((d) => {
        const cnt = state.uiStyles.filter((u) => matchesUiSkinCategory(u, d.id)).length;
        const isAct = state.category === d.id;
        return `<button class="pill ${isAct ? 'active' : ''}" data-skin-cat="${escapeHtml(d.id)}">${escapeHtml(d.label)} <span class="pill-cnt">${cnt}</span></button>`;
      }).join('')}
      <button class="pill ${isSitesOnly ? 'active' : ''}" data-skin-cat="🌐 开源 UI 库与灵感站">🌐 开源 UI 站 <span class="pill-cnt">${uiSites.length}</span></button>
    </div>
  `;

  const artistAll = state.category === '优秀艺术家画风' ? state.uiStyles.filter((u) => matchesUiSkinCategory(u, '优秀艺术家画风')) : [];
  const gameAll = state.category === '游戏风格设计' ? state.uiStyles.filter((u) => matchesUiSkinCategory(u, '游戏风格设计')) : [];
  const artistRegionBar =
    state.category === '优秀艺术家画风'
      ? `<div class="artist-region-strip" role="tablist">
          <span class="artist-region-label">美术史地域：</span>
          ${ARTIST_REGION_DEFS.map((r) => {
            const cnt = artistAll.filter((u) => matchesArtistRegion(u, r.id)).length;
            const isAct = (state.artistRegionFilter || 'all') === r.id;
            return `<button class="artist-region-pill ${isAct ? 'active' : ''}" data-artist-region="${escapeHtml(r.id)}">${escapeHtml(r.label)} <span class="pill-cnt">${cnt}</span></button>`;
          }).join('')}
        </div>`
      : state.category === '游戏风格设计'
        ? `<div class="artist-region-strip" role="tablist">
            <span class="artist-region-label">游戏风格分支：</span>
            ${GAME_SUB_DEFS.map((g) => {
              const cnt = gameAll.filter((u) => matchesGameSub(u, g.id)).length;
              const isAct = (state.gameSubFilter || 'all') === g.id;
              return `<button class="artist-region-pill ${isAct ? 'active' : ''}" data-game-sub="${escapeHtml(g.id)}">${escapeHtml(g.label)} <span class="pill-cnt">${cnt}</span></button>`;
            }).join('')}
          </div>`
        : '';

  const realImgCount = state.uiStyles.filter((u) => Boolean(u.previewImageRel)).length;
  const viewMode = state.uiSkinViewMode || 'dual';
  const viewToggleHtml = !isSitesOnly
    ? `<div class="skin-view-seg" role="tablist" aria-label="视觉皮肤视图模式">
        <button class="skin-view-seg-btn ${viewMode === 'dual' ? 'active' : ''}" data-skin-view="dual">双图对照</button>
        <button class="skin-view-seg-btn ${viewMode === 'orig' ? 'active' : ''}" data-skin-view="orig">仅看原作</button>
        <button class="skin-view-seg-btn ${viewMode === 'ui' ? 'active' : ''}" data-skin-view="ui">仅看 UI</button>
      </div>`
    : '';
  const banner = `
    <div class="info-banner">
      <span>🎨 收录 <b>${state.uiStyles.length} 套视觉皮肤</b>（全部 <b>254 张原作/游戏实机/官网实拍</b> + <b>60fps UI 演示稿 / 1:1 HUD 演示</b>并排对照；点任意画面展开双栏对比大图）${kit ? ` · 当前锁定：<b>${escapeHtml(kit.name)}</b>` : ''}</span>
      <div class="actions-row" style="flex-wrap:wrap;">
        ${viewToggleHtml}
        <button class="btn btn-sm" id="btn-jump-ui-sites">${isSitesOnly ? '← 返回视觉皮肤' : `🌐 开源 UI 站 (${uiSites.length})`}</button>
      </div>
    </div>`;

  if (isSitesOnly) {
    if (uiSites.length === 0) return `${subTabsBar}${skinCatPills}${banner}<div class="empty-state">没有匹配的开源 UI 网站，试试清空搜索词。</div>`;
    return `${subTabsBar}${skinCatPills}${banner}<div class="ref-grid">${uiSites.map(renderReferenceCard).join('')}</div>`;
  }

  const shownSkins = Array.isArray(visibleList) ? visibleList : list.slice(0, state.uiSkinsLimit);
  const remainSkins = list.length - shownSkins.length;
  const skinsPager =
    remainSkins > 0
      ? `<div style="display:flex;justify-content:center;gap:8px;padding:14px 0 8px;">
          <button class="btn btn-primary" id="btn-skins-more">加载更多 (+36) · 已显示 ${shownSkins.length} / ${list.length}</button>
          <button class="btn" id="btn-skins-all">展开全部 (${list.length})</button>
        </div>`
      : list.length > 36
        ? `<div style="text-align:center;font-size:11px;color:var(--fg-muted);padding:10px 0 4px;">已全部显示当前分类下的 ${list.length} 套视觉皮肤</div>`
        : '';

  const grid =
    list.length === 0
      ? `<div class="empty-state">没有匹配的视觉皮肤，试试切换分类、清空搜索词或点右上角「+ UI风格」。</div>`
      : `<div class="motion-grid ${viewMode === 'dual' ? 'dual-skin-grid' : ''}">${shownSkins.map(renderUiStyleCardHtml).join('')}</div>${skinsPager}`;

  const sitesBlock =
    uiSites.length > 0 && Boolean(state.search.trim())
      ? `
      <div class="section-heading">
        <span>🌐 匹配的开源 UI 组件库与灵感站 (${uiSites.length})</span>
        <button class="btn btn-ghost" id="btn-see-all-ui-sites" style="font-size:11px;">仅看网站 →</button>
      </div>
      <div class="ref-grid">${uiSites.map(renderReferenceCard).join('')}</div>`
      : '';

  return `${subTabsBar}${skinCatPills}${artistRegionBar}${banner}${grid}${sitesBlock}`;
}

function renderMotionCard(m) {
  const ratioCls = state.aspectRatio === '9:16' ? 'ratio-9-16' : 'ratio-16-9';
  const isSel = state.selectedIds.has(m.id);
  const dlKey = `motion:${m.id}`;
  const isDlLoading = state.downloadingKey === dlKey;
  const localItem = m._localItem || null;

  return `
    <article class="card ${isSel ? 'selected' : ''}" data-id="${escapeHtml(m.id)}">
      <div class="stage-wrap ${ratioCls}" data-replay="${escapeHtml(m.id)}">
        <canvas class="stage-canvas" data-canvas-id="${escapeHtml(m.id)}"></canvas>
        <div class="stage-badges">
          <span class="badge-chip">${escapeHtml(m.category)}</span>
          <button class="star-btn ${m.favorite ? 'active' : ''}" data-star-motion="${escapeHtml(m.id)}" title="收藏">${m.favorite ? '★' : '☆'}</button>
        </div>
        ${localItem || m.downloadedLocally ? `<span class="badge-local-stage">✓ 已存本地</span>` : ''}
        <span class="replay-hint">点击重播</span>
      </div>
      <div class="card-body">
        <div class="card-title">${escapeHtml(m.name)}</div>
        <div class="card-desc">${escapeHtml(m.description)}</div>
        <div class="tag-row">
          ${(m.stacks || []).slice(0, 2).map((s) => `<span class="tag tag-stack">${escapeHtml(s)}</span>`).join('')}
          ${localItem || m.downloadedLocally ? `<span class="badge-local">✓ 已存本地</span>` : ''}
        </div>
        <div class="card-actions-grid">
          <button class="btn ${isSel ? 'btn-primary' : ''}" data-select="${escapeHtml(m.id)}">${isSel ? '✓ 已选' : '+ 选用'}</button>
          <button class="btn" data-copy-motion-ai="${escapeHtml(m.id)}" title="复制给 AI，粘贴即可直接使用或下载">📋 复制指令</button>
          ${
            localItem
              ? `<button class="btn btn-downloaded" data-detail-local="${escapeHtml(localItem.id)}" title="查看已同步到本地的源码目录">📂 本地源码</button>`
              : `<button class="btn ${m.downloadedLocally ? 'btn-downloaded' : ''}" data-dl-motion="${escapeHtml(m.id)}" ${isDlLoading ? 'disabled' : ''}>${isDlLoading ? '下载中...' : m.downloadedLocally ? '✓ 已存本地' : '↓ 本地下载'}</button>`
          }
          <button class="btn" data-detail="${escapeHtml(m.id)}">预览/源码</button>
        </div>
      </div>
    </article>
  `;
}

function renderMotionsSection(ctx) {
  const { isVibeTab, motionsList, libraryLocalAll, visibleLibraryLocal, extraLocalVibe, localPart, counts } = ctx;

  if (isVibeTab) {
    const vibeBanner = `
      <div class="info-banner">
        <span>⚡ <b>Vibe Motion & 视频脚手架</b>：已合并 <b>${motionsList.length}</b> 项官方技能（自动去重并标记「✓ 已存本地」）+ <b>${extraLocalVibe.length}</b> 个额外本地仓库（Remotion Starter / Three.js Boids / MG Atlas 等）。</span>
        <div class="actions-row">
          <button class="btn" id="btn-copy-vm-cmd">复制安装命令</button>
          <button class="btn" id="btn-open-vm-repo">GitHub ↗</button>
        </div>
      </div>`;

    const totalVibe = motionsList.length + extraLocalVibe.length;
    if (totalVibe === 0) {
      return `${vibeBanner}<div class="empty-state">没有匹配的 Vibe Motion 资产，试试清空筛选条件。</div>`;
    }

    const extraSection =
      extraLocalVibe.length > 0
        ? `
        ${motionsList.length > 0 ? `<div class="section-heading"><span>📦 本地 Vibe & Remotion 扩展仓库（${extraLocalVibe.length}）</span></div>` : ''}
        <div class="motion-grid">${extraLocalVibe.map((loc) => renderLocalCard(loc)).join('')}</div>`
        : '';

    return `
      ${vibeBanner}
      ${motionsList.length > 0 ? `<div class="motion-grid">${motionsList.map(renderMotionCard).join('')}</div>` : ''}
      ${extraSection}
    `;
  }

  // 动效库 (library): merged 15 builtin presets + 330 local motions/FX
  const repoPool = localPart.library || [];
  const repoCounts = new Map();
  for (const it of repoPool) {
    const r = it.sourceRepo || '其他';
    repoCounts.set(r, (repoCounts.get(r) || 0) + 1);
  }
  const repoOptions = ['全部', ...Array.from(repoCounts.keys())];

  const scopeStrip = `
    <div class="scope-strip">
      <div class="sub-tabs">
        <button class="sub-tab-btn ${state.motionSourceFilter === 'all' ? 'active' : ''}" data-motion-scope="all">
          全部 <span class="tab-count">${counts.library}</span>
        </button>
        <button class="sub-tab-btn ${state.motionSourceFilter === 'builtin' ? 'active' : ''}" data-motion-scope="builtin">
          内置预设 <span class="tab-count">${counts.builtinTotal}</span>
        </button>
        <button class="sub-tab-btn ${state.motionSourceFilter === 'local' ? 'active' : ''}" data-motion-scope="local">
          本地动效 <span class="tab-count">${counts.localLibraryTotal}</span>
        </button>
      </div>
      ${
        state.motionSourceFilter !== 'builtin' && repoOptions.length > 1
          ? `<select id="motion-repo-select" class="select-input" title="按开源动效仓库筛选">
              ${repoOptions
                .map((r) => `<option value="${escapeHtml(r)}" ${state.motionRepoFilter === r ? 'selected' : ''}>${r === '全部' ? `全部仓库 (${repoPool.length})` : `${r} (${repoCounts.get(r)})`}</option>`)
                .join('')}
            </select>`
          : ''
      }
    </div>
  `;

  const totalMatched = motionsList.length + libraryLocalAll.length;
  if (totalMatched === 0) {
    return `${scopeStrip}<div class="empty-state">没有匹配的动效，试试清空筛选条件或切换来源范围。</div>`;
  }

  const shownCount = motionsList.length + visibleLibraryLocal.length;
  const remainCount = totalMatched - shownCount;
  const pager =
    remainCount > 0
      ? `<div style="display:flex;justify-content:center;gap:8px;padding:14px 0 8px;">
          <button class="btn btn-primary" id="btn-lib-more">加载更多 (+36) · 已显示 ${shownCount} / ${totalMatched}</button>
          <button class="btn" id="btn-lib-all">展开全部 (${totalMatched})</button>
        </div>`
      : totalMatched > 36
        ? `<div style="text-align:center;font-size:11px;color:var(--fg-muted);padding:10px 0 4px;">已全部显示当前筛选下的 ${totalMatched} 个动效</div>`
        : '';

  return `
    ${scopeStrip}
    <div class="motion-grid">
      ${motionsList.map(renderMotionCard).join('')}
      ${visibleLibraryLocal.map((loc) => renderLocalCard(loc)).join('')}
    </div>
    ${pager}
  `;
}

function renderPacingCard(p) {
  const isSel = state.selectedPacingIds.has(p.id);
  const dlKey = `pacing:${p.id}`;
  const isDlLoading = state.downloadingKey === dlKey;

  return `
    <article class="card ${isSel ? 'selected' : ''}" data-pacing-card="${escapeHtml(p.id)}">
      <div class="stage-wrap ratio-pacing" data-replay-pacing="${escapeHtml(p.id)}">
        <canvas class="stage-canvas" data-pacing-canvas-id="${escapeHtml(p.id)}"></canvas>
        <div class="stage-badges">
          <span class="badge-chip">${escapeHtml(p.category)}</span>
          <button class="star-btn ${p.favorite ? 'active' : ''}" data-star-pacing="${escapeHtml(p.id)}" title="收藏">${p.favorite ? '★' : '☆'}</button>
        </div>
        <span class="replay-hint">点击重播时间轴</span>
      </div>
      <div class="card-body">
        <div class="card-title">${escapeHtml(p.name)}</div>
        <div class="pacing-meta">
          <span class="pacing-badge">${escapeHtml(p.bpm || 120)} BPM</span>
          <span>${escapeHtml(p.cutInterval || '')}</span>
        </div>
        <div class="card-desc">${escapeHtml(p.description)}</div>
        <div class="card-actions-grid">
          <button class="btn ${isSel ? 'btn-primary' : ''}" data-select-pacing="${escapeHtml(p.id)}">${isSel ? '✓ 已选' : '+ 选节奏'}</button>
          <button class="btn" data-copy-pacing-ai="${escapeHtml(p.id)}">📋 复制指令</button>
          <button class="btn ${p.downloadedLocally ? 'btn-downloaded' : ''}" data-dl-pacing="${escapeHtml(p.id)}" ${isDlLoading ? 'disabled' : ''}>${isDlLoading ? '导出中...' : p.downloadedLocally ? '✓ 已导出' : '↓ 本地下载'}</button>
          <button class="btn" data-detail-pacing="${escapeHtml(p.id)}">节奏拆解</button>
        </div>
      </div>
    </article>
  `;
}

function renderPacingsSection(list, extraLocalPacing = []) {
  const banner = `
    <div class="info-banner">
      <span>🎬 实时时间轴可视化展示切镜与留白；点「📋 复制指令」粘贴即用，或「↓ 本地下载」导出 timeline.json 与 markers.csv。</span>
    </div>`;
  const localBlock =
    extraLocalPacing.length > 0
      ? `<div class="section-heading"><span>💾 本地导入的节奏模板 (${extraLocalPacing.length})</span></div><div class="motion-grid">${extraLocalPacing.map(renderLocalCard).join('')}</div>`
      : '';
  if (list.length === 0 && extraLocalPacing.length === 0) {
    return `${banner}<div class="empty-state">没有匹配的剪辑节奏，点击右上角「+ 节奏」随时记录。</div>`;
  }
  return `${banner}${list.length ? `<div class="motion-grid">${list.map(renderPacingCard).join('')}</div>` : ''}${localBlock}`;
}

function renderSfxCard(s) {
  const isSel = state.selectedSfxIds.has(s.id);
  const isPlaying = state.playingSfxId === s.id;
  const isLoading = state.loadingSfxId === s.id;
  const dlKey = `sfx:${s.id}`;
  const isDlLoading = state.downloadingKey === dlKey;
  const peaks = Array.isArray(s.peaks) && s.peaks.length ? s.peaks : [0.25, 0.6, 0.95, 0.7, 0.4, 0.85, 0.55, 0.3, 0.2];

  return `
    <article class="card sfx-card ${isSel ? 'selected' : ''} ${isPlaying ? 'is-playing' : ''}" data-sfx-card="${escapeHtml(s.id)}">
      <div class="sfx-stage">
        <div class="sfx-top-row">
          <span class="badge-chip">${escapeHtml(s.category)} · ${escapeHtml(s.durationSec)}s</span>
          <button class="star-btn ${s.favorite ? 'active' : ''}" data-star-sfx="${escapeHtml(s.id)}" title="收藏">${s.favorite ? '★' : '☆'}</button>
        </div>
        <div class="sfx-player-row">
          <button class="sfx-play-btn ${isPlaying ? 'playing' : ''}" data-play-sfx="${escapeHtml(s.id)}" title="点击试听本地 WAV">${isLoading ? '…' : isPlaying ? '■' : '▶'}</button>
          <div class="sfx-wave" data-play-sfx="${escapeHtml(s.id)}" title="点击试听">
            ${peaks
              .map(
                (pk, idx) =>
                  `<span class="sfx-bar" style="height:${Math.max(14, Math.round(pk * 100))}%;animation-delay:${(idx % 6) * 0.08}s"></span>`
              )
              .join('')}
          </div>
        </div>
      </div>
      <div class="card-body">
        <div class="card-title">${escapeHtml(s.name)}</div>
        <div class="sfx-meta-row">
          <span class="sfx-badge">CC0 WAV</span>
          <span class="tag">人声下 ${escapeHtml(s.underVoiceoverDb ?? -14)}dB</span>
          ${s.bytes ? `<span class="tag">${formatBytes(s.bytes)}</span>` : ''}
        </div>
        <div class="card-desc">${escapeHtml(s.description)}</div>
        <div class="card-actions-grid">
          <button class="btn ${isSel ? 'btn-primary' : ''}" data-select-sfx="${escapeHtml(s.id)}">${isSel ? '✓ 已选音效' : '+ 选音效'}</button>
          <button class="btn" data-copy-sfx-ai="${escapeHtml(s.id)}" title="复制给 AI 直接混音使用">📋 复制指令</button>
          <button class="btn ${s.downloadedLocally ? 'btn-downloaded' : ''}" data-dl-sfx="${escapeHtml(s.id)}" ${isDlLoading ? 'disabled' : ''}>${isDlLoading ? '导出中...' : s.downloadedLocally ? '✓ 已导出' : '↓ 本地导出'}</button>
          ${
            s.absoluteAudioPath
              ? `<button class="btn" data-open-sfx-file="${escapeHtml(s.absoluteAudioPath)}">📂 打开WAV</button>`
              : s.sourceUrl
                ? `<button class="btn" data-open-ref="${escapeHtml(s.sourceUrl)}">来源 ↗</button>`
                : `<button class="btn btn-danger" data-del-sfx="${escapeHtml(s.id)}">✕ 删除</button>`
          }
        </div>
      </div>
    </article>
  `;
}

function renderSfxSection(list, extraLocalSfx = []) {
  const sfxSites = getSfxReferenceSites();
  const isSitesOnly = state.category === '🌐 开源/免费音效站';
  const q = state.search.trim();

  const statusText = q
    ? `🔍 搜索「<b>${escapeHtml(q)}</b>」：命中 <b>${list.length}</b> 个本地 CC0 音效${sfxSites.length ? ` · <b>${sfxSites.length}</b> 个音效站` : ''}`
    : `🔊 本地已收录 <b>${state.sfxItems.length} 个 CC0 无损 WAV</b>（点 <b>▶</b> 即刻出声试听，支持中英文 & 多词搜索），外加 <b>${sfxSites.length} 个开源/免费音效站</b>。`;

  const banner = `
    <div class="info-banner">
      <span>${statusText}</span>
      <div class="actions-row">
        ${q ? `<button class="btn" id="btn-clear-sfx-search">× 清空搜索</button>` : ''}
        <button class="btn" id="btn-jump-sfx-sites">${isSitesOnly ? '← 返回本地音效' : `🌐 音效站 (${sfxSites.length})`}</button>
      </div>
    </div>
    <div class="sfx-hot-bar" title="点击热门词秒搜音效">
      <span style="font-size:11px;color:var(--fg-muted);white-space:nowrap;flex-shrink:0;">热搜：</span>
      ${SFX_HOT_KEYWORDS.map(
        (kw) => `<button class="hot-chip ${q === kw ? 'active' : ''}" data-sfx-hot="${escapeHtml(kw)}">${escapeHtml(kw)}</button>`
      ).join('')}
    </div>`;

  if (isSitesOnly) {
    if (sfxSites.length === 0) {
      return `${banner}<div class="empty-state">没有匹配的音效网站，试试清空搜索词。</div>`;
    }
    return `${banner}<div class="ref-grid">${sfxSites.map(renderReferenceCard).join('')}</div>`;
  }

  const visibleSfx = list.slice(0, state.sfxLimit);
  const remainSfx = list.length - visibleSfx.length;
  const sfxPager =
    remainSfx > 0
      ? `<div style="display:flex;justify-content:center;gap:8px;padding:12px 0 6px;">
           <button class="btn btn-primary" id="btn-sfx-more">加载更多（已显示 ${visibleSfx.length} / ${list.length}）</button>
           <button class="btn" id="btn-sfx-all">显示全部 ${list.length} 个</button>
         </div>`
      : list.length > 36
        ? `<div style="text-align:center;font-size:11px;color:var(--fg-muted);padding:10px 0 4px;">已全部显示当前筛选下的 ${list.length} 个本地 CC0 音效</div>`
        : '';

  const sfxGrid =
    list.length === 0
      ? `<div class="empty-state">没有匹配的本地音效，可点上方热搜词、查看「🌐 开源/免费音效站」或点右上角「+ 音效」录入新音频。</div>`
      : `<div class="motion-grid">${visibleSfx.map(renderSfxCard).join('')}</div>${sfxPager}`;

  const sitesPreview =
    sfxSites.length > 0 && (state.category === '全部' || Boolean(q)) && state.sfxGroupFilter === '全部'
      ? `
      <div class="section-heading">
        <span>🌐 ${q ? `匹配的开源/免费音效站 (${sfxSites.length})` : `开源音效库 & 免费商用音效网站 (${sfxSites.length})`}</span>
        <button class="btn btn-ghost" id="btn-see-all-sfx-sites" style="font-size:11px;">仅看网站 →</button>
      </div>
      <div class="ref-grid">${sfxSites.map(renderReferenceCard).join('')}</div>`
      : '';

  const localSfxBlock =
    extraLocalSfx.length > 0
      ? `<div class="section-heading"><span>💾 本地导入的扩展音效 (${extraLocalSfx.length})</span></div><div class="motion-grid">${extraLocalSfx.map(renderLocalCard).join('')}</div>`
      : '';

  return `${banner}${sfxGrid}${localSfxBlock}${sitesPreview}`;
}

function renderReferenceCard(r) {
  let host = r.url;
  try { host = new URL(r.url).host; } catch {}
  const canEmbed = r.embeddable !== false;
  const dlKey = `ref:${r.id}`;
  const isDlLoading = state.downloadingKey === dlKey;
  const isSel = state.selectedRefIds.has(r.id);

  return `
    <article class="ref-card ${isSel ? 'selected' : ''}" data-ref-card="${escapeHtml(r.id)}">
      <div class="ref-head">
        <div>
          <div class="card-title">${escapeHtml(r.name)}</div>
          <div class="ref-domain">${escapeHtml(host)} ${canEmbed ? `<span class="badge-embed">可侧边内嵌</span>` : ''} ${r.license ? `<span class="license-pill">${escapeHtml(r.license)}</span>` : ''}</div>
        </div>
        <button class="star-btn ${r.favorite ? 'active' : ''}" data-star-ref="${escapeHtml(r.id)}" title="收藏">${r.favorite ? '★' : '☆'}</button>
      </div>
      <div class="card-desc" style="-webkit-line-clamp: 3;">${escapeHtml(r.description)}</div>
      <div class="tag-row">
        <span class="tag tag-stack">${escapeHtml(r.category)}</span>
        ${(r.tags || []).slice(0, 3).map((tg) => `<span class="tag">#${escapeHtml(tg)}</span>`).join('')}
      </div>
      <div class="card-actions-grid">
        <button class="btn ${isSel ? 'btn-primary' : ''}" data-select-ref="${escapeHtml(r.id)}" title="加入底部通用配方栏">${isSel ? '✓ 已选' : '+ 选用'}</button>
        ${
          canEmbed
            ? `<button class="btn btn-soft" data-embed-ref="${escapeHtml(r.id)}">🌐 侧边内嵌打开</button>`
            : `<button class="btn btn-soft" data-open-ref="${escapeHtml(r.url)}">↗ 外部打开</button>`
        }
        <button class="btn" data-copy-ref-ai="${escapeHtml(r.id)}" title="复制给 AI，粘贴即可抓取并下载到本地库">📋 复制指令</button>
        <button class="btn" data-dl-ref="${escapeHtml(r.id)}" ${isDlLoading ? 'disabled' : ''}>${isDlLoading ? '下载中...' : '↓ 本地下载'}</button>
      </div>
      <div class="actions-row" style="justify-content:flex-end;margin-top:2px;">
        ${
          canEmbed
            ? `<button class="btn btn-ghost" data-open-ref="${escapeHtml(r.url)}" style="font-size:11px;">↗ 外部打开</button>`
            : `<button class="btn btn-ghost" data-embed-ref="${escapeHtml(r.id)}" style="font-size:11px;">🌐 尝试内嵌</button>`
        }
        <button class="btn btn-ghost" data-copy-ref="${escapeHtml(r.url)}" style="font-size:11px;">仅复制URL</button>
        <button class="btn btn-ghost" data-edit-ref="${escapeHtml(r.id)}" title="编辑">✎</button>
        <button class="btn btn-ghost" data-del-ref="${escapeHtml(r.id)}" title="删除">✕</button>
      </div>
    </article>
  `;
}

function renderReferencesSection(list) {
  const isDl = state.downloadingKey === 'quick-url';
  const banner = `
    <div class="info-banner">
      <span>🌐 标有 <b>可侧边内嵌</b> 的网站（如 <b>21st.dev</b>、Jitter、Remotion、Three.js、Easings）点击即可直接在右侧内嵌浏览，下载后自动归类进前方对应标签页。</span>
    </div>
    <div class="quick-dl-bar">
      <input id="quick-dl-input" class="capture-input" value="${escapeHtml(state.quickDlInput)}" placeholder="粘贴 21st.dev 链接 / npx shadcn add ... / 任意动效或 UI 网址直接下载归类" />
      <button class="btn btn-primary" id="btn-quick-dl" ${isDl ? 'disabled' : ''}>${isDl ? '下载中...' : '↓ 直接下载归类'}</button>
      <button class="btn" id="btn-quick-copy-ai">📋 复制AI抓取指令</button>
    </div>`;
  if (list.length === 0) {
    return `${banner}<div class="empty-state">暂无匹配的参考网站，点击右上角「+ 参考站」随时收藏。</div>`;
  }
  return `${banner}<div class="ref-grid">${list.map(renderReferenceCard).join('')}</div>`;
}

function renderLocalCard(loc) {
  const isPacing = loc.kind === 'pacing';
  const ratioCls = isPacing ? 'ratio-pacing' : state.aspectRatio === '9:16' ? 'ratio-9-16' : 'ratio-16-9';
  const isHtmlPrimary = /\.html?$/i.test(loc.primaryFilePath || '');
  const isSel = state.selectedLocalIds.has(loc.id);

  return `
    <article class="card ${isSel ? 'selected' : ''}" data-local-card="${escapeHtml(loc.id)}">
      <div class="stage-wrap ${ratioCls}" data-replay-local="${escapeHtml(loc.id)}">
        <canvas class="stage-canvas" data-local-canvas-id="${escapeHtml(loc.id)}"></canvas>
        <div class="stage-badges">
          <span class="badge-chip">${escapeHtml(loc.category || loc.kind)}</span>
          <button class="star-btn ${loc.favorite ? 'active' : ''}" data-star-local="${escapeHtml(loc.id)}" title="收藏">${loc.favorite ? '★' : '☆'}</button>
        </div>
        <span class="badge-local-stage">本地${loc.sourceRepo ? ` · ${escapeHtml(loc.sourceRepo)}` : ''}</span>
        <span class="replay-hint">点击重播</span>
      </div>
      <div class="card-body">
        <div class="card-title">${escapeHtml(loc.name)}</div>
        <div class="card-desc">${escapeHtml(loc.description || loc.summary || '')}</div>
        <div class="tag-row">
          <span class="badge-local">本地</span>
          ${loc.sourceRepo ? `<span class="tag tag-stack">${escapeHtml(loc.sourceRepo)}</span>` : ''}
          ${(loc.stacks || []).slice(0, 1).map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join('')}
          ${loc.fileCount ? `<span class="tag">${loc.fileCount} 文件 · ${formatBytes(loc.totalBytes)}</span>` : ''}
        </div>
        <div class="card-actions-grid">
          <button class="btn ${isSel ? 'btn-primary' : ''}" data-select-local="${escapeHtml(loc.id)}" title="加入底部通用配方栏">${isSel ? '✓ 已选' : '+ 选用'}</button>
          <button class="btn" data-copy-local-ai="${escapeHtml(loc.id)}" title="复制给 AI，粘贴即可直接复用本地源码">📋 复制指令</button>
          <button class="btn" data-detail-local="${escapeHtml(loc.id)}">预览/源码</button>
          <button class="btn" data-open-local-file="${escapeHtml(loc.primaryFilePath || '')}">${isHtmlPrimary ? '🌐 打开离线页' : '📂 打开源码'}</button>
        </div>
        <div class="actions-row" style="justify-content:flex-end;margin-top:1px;">
          <button class="btn btn-ghost" data-del-local="${escapeHtml(loc.id)}" style="font-size:10.5px;padding:2px 6px;color:var(--fg-muted);" title="从本地库移除">✕ 移除</button>
        </div>
      </div>
    </article>
  `;
}

function renderLocalLibrarySection(list) {
  const isDl = state.downloadingKey === 'quick-url';
  const quickBar = `
    <div class="quick-dl-bar">
      <input id="quick-dl-input" class="capture-input" value="${escapeHtml(state.quickDlInput)}" placeholder="粘贴 21st.dev 链接 / npx shadcn add ... / 任意动效网址直接下载到本地库" />
      <button class="btn btn-primary" id="btn-quick-dl" ${isDl ? 'disabled' : ''}>${isDl ? '下载中...' : '↓ 下载到本地库'}</button>
      <button class="btn" id="btn-quick-copy-ai">📋 复制AI抓取指令</button>
    </div>
  `;

  if (list.length === 0) {
    return `
      ${quickBar}
      <div class="empty-state">
        <div style="font-size:13px;font-weight:700;color:var(--fg);margin-bottom:6px;">本地库暂无已下载资产</div>
        <div>你可以在任意「动效 / Vibe / 节奏」卡片点 <b>↓ 本地下载</b>，或在「参考站」内嵌打开 <b>21st.dev</b> 捕获组件直接下载到这里（目录：<code>抖音视频制作/动效库/local-library/</code>）。</div>
      </div>
    `;
  }

  const visibleList = list.slice(0, state.localLimit);
  const remain = list.length - visibleList.length;
  const pager =
    remain > 0
      ? `<div style="display:flex;justify-content:center;gap:8px;padding:14px 0 8px;">
          <button class="btn btn-primary" id="btn-local-more">加载更多 (+48) · 已显示 ${visibleList.length} / ${list.length}</button>
          <button class="btn" id="btn-local-all">全部展开 (${list.length})</button>
        </div>`
      : list.length > 0
        ? `<div style="text-align:center;font-size:11px;color:var(--fg-muted);padding:10px 0 4px;">已全部显示当前筛选下的 ${list.length} 个独立动效</div>`
        : '';

  return `${quickBar}<div class="motion-grid">${visibleList.map(renderLocalCard).join('')}</div>${pager}`;
}

function renderFavoritesSection() {
  const q = state.search.trim().toLowerCase();
  const match = (str) => !q || str.toLowerCase().includes(q);

  const favUiStyles = state.uiStyles.filter((u) => u.favorite && match(`${u.name} ${u.enName || ''} ${u.description} ${u.category}`));
  const favRefs = state.references.filter((r) => r.favorite && match(`${r.name} ${r.url} ${r.description}`));
  const favMotions = state.motions.filter((m) => m.favorite && match(`${m.name} ${m.description} ${m.category}`));
  const favPacings = state.pacings.filter((p) => p.favorite && match(`${p.name} ${p.description} ${p.category}`));
  const favSfx = state.sfxItems.filter((s) => s.favorite && match(`${s.name} ${s.description} ${s.category}`));
  const favLocals = state.localItems.filter((l) => l.favorite && match(`${l.name} ${l.description}`));

  const total = favUiStyles.length + favRefs.length + favMotions.length + favPacings.length + favSfx.length + favLocals.length;
  if (total === 0) {
    return `<div class="empty-state">收藏夹还是空的，点任意卡片右上角的 <b>☆</b> 即可加入收藏。</div>`;
  }

  return `
    ${
      favUiStyles.length
        ? `<div class="section-heading"><span>🎨 收藏的 UI 风格皮肤 (${favUiStyles.length})</span></div><div class="motion-grid">${favUiStyles.map(renderUiStyleCardHtml).join('')}</div>`
        : ''
    }
    ${
      favSfx.length
        ? `<div class="section-heading"><span>🔊 收藏的音效 (${favSfx.length})</span></div><div class="motion-grid">${favSfx.map(renderSfxCard).join('')}</div>`
        : ''
    }
    ${
      favRefs.length
        ? `<div class="section-heading"><span>🌐 收藏的参考网站 (${favRefs.length})</span></div><div class="ref-grid">${favRefs.map(renderReferenceCard).join('')}</div>`
        : ''
    }
    ${
      favLocals.length
        ? `<div class="section-heading"><span>💾 收藏的本地库资产 (${favLocals.length})</span></div><div class="motion-grid">${favLocals.map(renderLocalCard).join('')}</div>`
        : ''
    }
    ${
      favMotions.length
        ? `<div class="section-heading"><span>✨ 收藏的动效与 Vibe Motion (${favMotions.length})</span></div><div class="motion-grid">${favMotions.map(renderMotionCard).join('')}</div>`
        : ''
    }
    ${
      favPacings.length
        ? `<div class="section-heading"><span>🎬 收藏的剪辑节奏 (${favPacings.length})</span></div><div class="motion-grid">${favPacings.map(renderPacingCard).join('')}</div>`
        : ''
    }
  `;
}

function renderBasket() {
  const snap = getBasketSelectionSnapshot();
  const {
    kit,
    fallbackActiveUi,
    selectedMotions,
    localSlot1,
    localSlot2Ui,
    localSlot2Pacing,
    localSlot3Sfx,
    selectedVideoKitBlocks,
    selectedUiStyles,
    selectedUiComps,
    selectedPacings,
    selectedSfx,
    selectedRefs,
    slot1Count,
    slot2DisplayCount,
    slot3Count,
    totalCount,
  } = snap;
  const suggestedSfx = getRecommendedSfxForRecipe();
  const hiddenCls = totalCount === 0 ? 'hidden' : '';
  const canMsg = Boolean(state.hostCaps?.message);
  const canCtx = Boolean(state.hostCaps?.updateModelContext);
  const shortLabel = (name) => escapeHtml(String(name || '').split('·')[0].trim().slice(0, 22));

  const slot1Chips = [
    ...selectedMotions.map(
      (m) => `<span class="basket-chip" title="${escapeHtml(m.name)}">${m.source === 'vibe-motion' ? '⚡' : '✨'} ${shortLabel(m.name)}<button data-unselect="${escapeHtml(m.id)}">×</button></span>`
    ),
    ...localSlot1.map((loc) => {
      const icon = classifyLocalItem(loc) === 'vibe-motion' ? '⚡' : '💾';
      return `<span class="basket-chip local-motion" title="${escapeHtml(loc.name)}">${icon} ${shortLabel(loc.name)}<button data-unselect-local="${escapeHtml(loc.id)}">×</button></span>`;
    }),
    ...selectedVideoKitBlocks.map(
      (b) => `<span class="basket-chip videokit" title="60fps 积木：${escapeHtml(b.name)}">🧩 ${shortLabel(b.name)}<button data-unselect-videokit="${escapeHtml(b.type)}">×</button></span>`
    ),
  ].join('');

  const slot2Chips = [
    ...selectedUiStyles.map(
      (u) =>
        `<span class="basket-chip uistyle" title="视觉皮肤：${escapeHtml(u.name)}"><span class="swatch-dot" style="background:${escapeHtml(u.tokens?.accent || '#0071E3')}"></span> ${shortLabel(u.name)}<button data-unselect-ui-pick="${escapeHtml(u.id)}">×</button></span>`
    ),
    ...(fallbackActiveUi
      ? [
          `<span class="basket-chip uistyle" title="当前换肤预览：${escapeHtml(fallbackActiveUi.name)}"><span class="swatch-dot" style="background:${escapeHtml(fallbackActiveUi.tokens?.accent || '#0071E3')}"></span> ${shortLabel(fallbackActiveUi.name)}${!kit ? `<button id="btn-unselect-ui">×</button>` : ''}</span>`,
        ]
      : []),
    ...localSlot2Ui.map((loc) => {
      const isBrush = /笔触|水墨|ink|brush|paint|shanshui|rough|kuwahara/i.test(`${loc.sourceRepo || ''} ${loc.name || ''} ${loc.id || ''}`);
      return `<span class="basket-chip ui-repo" title="${escapeHtml(loc.name)}">${isBrush ? '🖌️' : '📦'} ${shortLabel(loc.name)}<button data-unselect-local="${escapeHtml(loc.id)}">×</button></span>`;
    }),
    ...selectedUiComps.map(
      (c) => `<span class="basket-chip ui-comp" title="${escapeHtml(`${c.repo}/${c.relPath}`)}">⚛ ${escapeHtml(String(c.name || '').slice(0, 20))}<button data-unselect-uicomp="${escapeHtml(c.id)}">×</button></span>`
    ),
    ...selectedPacings.map(
      (p) => `<span class="basket-chip pacing" title="剪辑节奏：${escapeHtml(p.name)}">🎬 ${shortLabel(p.name)}<button data-unselect-pacing="${escapeHtml(p.id)}">×</button></span>`
    ),
    ...localSlot2Pacing.map(
      (loc) => `<span class="basket-chip pacing" title="本地节奏：${escapeHtml(loc.name)}">🎬 ${shortLabel(loc.name)}<button data-unselect-local="${escapeHtml(loc.id)}">×</button></span>`
    ),
    ...selectedRefs.map(
      (r) => `<span class="basket-chip ref" title="参考站：${escapeHtml(r.name)}">🌐 ${shortLabel(r.name)}<button data-unselect-ref="${escapeHtml(r.id)}">×</button></span>`
    ),
  ].join('');

  const slot3Chips = [
    ...selectedSfx.map(
      (s) => `<span class="basket-chip sfx" title="音效：${escapeHtml(s.name)}">🔊 ${shortLabel(s.name)}<button data-unselect-sfx="${escapeHtml(s.id)}">×</button></span>`
    ),
    ...localSlot3Sfx.map(
      (loc) => `<span class="basket-chip sfx" title="本地音效：${escapeHtml(loc.name)}">🔊 ${shortLabel(loc.name)}<button data-unselect-local="${escapeHtml(loc.id)}">×</button></span>`
    ),
  ].join('');

  return `
    <div class="basket ${hiddenCls}" id="basket">
      <div class="workflow-steps">
        <div class="wf-step ${slot1Count ? 'done' : ''}">
          <div class="wf-step-title">
            <span>① 动效 · 积木 · Vibe (${slot1Count})</span>
            ${slot1Count === 0 ? `<button class="btn btn-ghost" data-jump-tab="library" style="font-size:10px;padding:1px 4px;">去选 →</button>` : ''}
          </div>
          <div class="basket-chips">
            ${slot1Chips || `<span class="basket-empty-hint">动效 / 60fps 积木 / Vibe 任意卡片点「+ 选用」</span>`}
          </div>
        </div>

        <div class="wf-step ${slot2DisplayCount ? 'done' : ''}">
          <div class="wf-step-title">
            <span>② 风格 · 组件 · 节奏 (${slot2DisplayCount})${kit ? (kit.mode === 'single' ? ' · 🔒单锁' : ' · 🎨色板') : ''}</span>
            <button class="btn btn-ghost" data-jump-tab="ui-styles" style="font-size:10px;padding:1px 4px;">去选 →</button>
          </div>
          <div class="basket-chips">
            ${slot2Chips || `<span class="basket-empty-hint">视觉皮肤 / 本地UI仓 / 源码组件 / 节奏 / 参考站</span>`}
          </div>
        </div>

        <div class="wf-step ${slot3Count ? 'done' : ''}">
          <div class="wf-step-title">
            <span>③ 对应音效 (${slot3Count || '智能推荐'})</span>
            <button class="btn btn-ghost" data-jump-tab="sfx" style="font-size:10px;padding:1px 4px;">更多 →</button>
          </div>
          <div class="wf-suggest-row">
            ${slot3Chips}
            ${suggestedSfx
              .filter((x) => !state.selectedSfxIds.has(x.item.id))
              .slice(0, 3)
              .map(
                (x) =>
                  `<span class="wf-sfx-pill" title="点 ▶ 试听，点文字一键加入配方"><span data-play-sfx="${escapeHtml(x.item.id)}">${state.playingSfxId === x.item.id ? '■' : '▶'}</span><span data-quick-pick-sfx="${escapeHtml(x.item.id)}">+${escapeHtml(x.slotLabel)}</span></span>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="basket-actions">
        <input id="basket-note" class="basket-note" placeholder="${state.aiMarkers.length ? `已附 ${state.aiMarkers.length} 个画面 AI 标记 · 可补充说明` : `已选 ${totalCount} 项全库素材 · 可补充制作备注`}" value="${escapeHtml(state.basketNote)}" />
        ${canMsg ? `<button class="btn btn-primary" id="btn-send-chat">✈ 发给对话制作</button>` : ''}
        ${canCtx ? `<button class="btn" id="btn-attach-ctx">附加上下文</button>` : ''}
        <button class="btn ${!canMsg ? 'btn-primary' : ''}" id="btn-copy-prompt">📋 复制完整配方</button>
        <button class="btn btn-soft" id="btn-basket-to-wb" title="将已选视觉皮肤、节奏、60fps 积木与源码组件一键送入整片工作台">🎬 送入整片工作台</button>
        <button class="btn btn-ghost" id="btn-clear-basket" style="font-size:11px;">清空</button>
      </div>
    </div>
  `;
}

function renderModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  if (state.detailUiStyle) {
    const u = state.detailUiStyle;
    const tk = u.tokens || {};
    const ds = u.designSpec || {};
    const activeUi = getActiveUiStyle();
    const isAct = activeUi?.id === u.id;
    const sfxMap = new Map(state.sfxItems.map((s) => [s.id, s]));
    const recSfxEntries = Object.entries(u.recommendedSfx || {})
      .map(([slot, sid]) => ({ slot, sfx: sfxMap.get(sid) }))
      .filter((x) => x.sfx);
    const hasDesignDna = Boolean(u.uiArchetype || ds.containerShape || ds.layoutGrammar || ds.ornaments?.length || ds.microDetails?.length);
    const hasRealImg = Boolean(u.previewImageRel);
    const realImgSrc = hasRealImg ? getStylePreviewSrc(u) : '';
    const absImgPath = getStylePreviewAbsPath(u);
    const isStrictOrig = isStrictOriginalCategory(u);
    const isGame = u.category === '游戏风格设计';
    const imgLabel = isGame ? '🎮 1:1 原图基准' : u.category === '网站与产品设计' ? '🌐 官网 1:1 基准' : u.previewImageLabel || '原画真迹';

    const strictLawHtml =
      hasRealImg && isStrictOrig
        ? isGame
          ? `<div class="strict-law-card">
              <div class="strict-law-head">
                <span>🎮 游戏 UI 1:1 复刻铁律（严禁自由创作模仿假游戏 UI）</span>
                <button class="btn btn-primary btn-sm" id="detail-ui-copy-1to1">📋 复制 1:1 复刻指令给 AI</button>
              </div>
              <div class="strict-law-paths">
                <div class="strict-law-path">
                  <b>① 直接以游戏实机原图承接</b>
                  将高清游戏原截图直接接入 L0 背景或参考画框，保留最真实的光影、像素纵深与游戏原生质感，L1 仅叠加克制文字与重点标注。
                </div>
                <div class="strict-law-path">
                  <b>② 严格对照原截图逐像素 1:1 复刻 HUD</b>
                  AI 必须先 <code>read_file</code> 审阅上方游戏实机原图，逐项 1:1 还原真实边框比例、字体字距、血条/菜单结构与动效，出片前与原图并排比对验收。
                </div>
              </div>
            </div>`
          : `<div class="strict-law-card">
              <div class="strict-law-head">
                <span>🌐 标杆网站 1:1 像素级代码复刻规范</span>
                <button class="btn btn-primary btn-sm" id="detail-ui-copy-1to1">📋 复制 1:1 复刻指令给 AI</button>
              </div>
              <div class="strict-law-paths">
                <div class="strict-law-path">
                  <b>① 严格对照官网实拍原图</b>
                  使用 <code>studio-core</code> React 19 + Tailwind v4 + 本地 18 套开源 UI 仓，逐像素还原原站排版层次、高光描边、留白比例与毛玻璃折射。
                </div>
                <div class="strict-law-path">
                  <b>② 禁止随意改版或套用廉价模板</b>
                  AI 须先用 <code>read_file</code> 审阅上方官网原图并做最终并排自检，确保成片 UI 与标杆官网保持同一审美水准。
                </div>
              </div>
            </div>`
        : '';

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal modal-wide">
          <div class="modal-header">
            <div class="modal-title">🎨 ${escapeHtml(u.name)}</div>
            <div class="actions-row">
              <button class="btn ${state.selectedUiStyleIds.has(u.id) ? 'btn-primary' : ''}" id="detail-ui-select">${state.selectedUiStyleIds.has(u.id) ? '✓ 已选入配方' : '+ 选用'}</button>
              <button class="btn ${isAct ? 'btn-soft' : ''}" id="detail-ui-apply">${isAct ? '✓ 正在换肤' : '🎨 套用到动效预览'}</button>
              <button class="btn btn-ghost" id="modal-close">✕</button>
            </div>
          </div>
          <div class="modal-body">
            ${
              hasRealImg
                ? `<div class="detail-compare-grid">
                    <div class="detail-compare-col">
                      <div class="detail-compare-head">
                        <span>🖼️ 高清原作参考（无裁切）</span>
                        <span class="skin-shape-pill">${escapeHtml(imgLabel)}</span>
                      </div>
                      <div class="detail-compare-frame">
                        <img class="detail-real-img" id="detail-real-img" data-style-preview-img="${escapeHtml(u.id)}" ${realImgSrc ? `src="${escapeHtml(realImgSrc)}"` : ''} alt="${escapeHtml(u.name)}" title="点击全屏放大查看高清原图" />
                      </div>
                      <div class="detail-compare-foot">
                        <span>${escapeHtml(u.previewImageSource || u.origin || '')}</span>
                        <div class="actions-row">
                          <button class="btn btn-sm" id="detail-ui-zoom">🔍 全屏看原图</button>
                          ${absImgPath ? `<button class="btn btn-sm" id="detail-ui-open-file">${isLocalSidecarOrigin() ? '📂 系统看原图' : '📋 复制路径'}</button>` : ''}
                        </div>
                      </div>
                    </div>
                    <div class="detail-compare-col">
                      <div class="detail-compare-head">
                        <span>${isGame ? '🎮 1:1 游戏 HUD UI 演示稿' : u.category === '网站与产品设计' ? '🌐 1:1 官网 UI 演示稿' : '🖌️ 物理笔触 60fps UI 演示稿'}</span>
                        ${u.uiArchetype ? `<span class="skin-orn-chip">${escapeHtml(u.uiArchetype)}</span>` : ''}
                      </div>
                      <div class="detail-compare-frame frame-canvas">
                        <canvas id="detail-canvas" class="stage-canvas"></canvas>
                      </div>
                      <div class="detail-compare-foot">
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:74%;">${escapeHtml(ds.containerShape || '实时 60fps 结构与微动效演示稿')}</span>
                        <button class="btn btn-sm" id="detail-ui-replay">↻ 重播动效</button>
                      </div>
                    </div>
                  </div>
                  ${strictLawHtml}`
                : `<div class="detail-compare-grid single-col">
                    <div class="detail-compare-col">
                      <div class="detail-compare-head">
                        <span>✨ 实时 60fps UI 演示稿</span>
                        ${u.uiArchetype ? `<span class="skin-orn-chip">${escapeHtml(u.uiArchetype)}</span>` : ''}
                      </div>
                      <div class="detail-compare-frame frame-canvas">
                        <canvas id="detail-canvas" class="stage-canvas"></canvas>
                      </div>
                      <div class="detail-compare-foot">
                        <span>${escapeHtml(ds.containerShape || '实时 60fps 结构与微动效演示稿')}</span>
                        <button class="btn btn-sm" id="detail-ui-replay">↻ 重播动效</button>
                      </div>
                    </div>
                  </div>`
            }
            <div style="font-size:12px;color:var(--fg-sec);">
              ${u.origin || u.subGroup ? `<div style="margin-bottom:5px;display:flex;flex-wrap:wrap;gap:5px;align-items:center;"><span class="tag tag-stack">${escapeHtml(u.category)}</span>${u.subGroup ? `<span class="tag">${escapeHtml(u.subGroup)}</span>` : ''}${u.origin ? `<span style="font-weight:600;color:var(--fg);">${escapeHtml(u.origin)}</span>` : ''}${u.uiArchetype ? `<span class="tag">archetype: ${escapeHtml(u.uiArchetype)}</span>` : ''}${ds.microMotif ? `<span class="tag">motif: ${escapeHtml(ds.microMotif)}</span>` : ''}</div>` : ''}
              <div><b>风格定义：</b>${escapeHtml(u.description)}</div>
              ${u.usageHint ? `<div style="margin-top:4px;"><b>排版与克制规范：</b>${escapeHtml(u.usageHint)}</div>` : ''}
              ${u.referenceLibraries?.length ? `<div style="margin-top:4px;"><b>参考开源组件库：</b>${escapeHtml(u.referenceLibraries.join(' / '))}</div>` : ''}
            </div>
            ${
              u.brushwork || u.atmosphere
                ? `<div class="detail-craft-grid">
                    ${u.brushwork ? `<div class="detail-craft-card"><div class="detail-craft-head">🖌️ 笔触与肌理（Brushwork & Texture）</div><div class="detail-craft-body">${escapeHtml(u.brushwork)}</div></div>` : ''}
                    ${u.atmosphere ? `<div class="detail-craft-card"><div class="detail-craft-head">🌫️ 整体氛围感（Atmosphere & Mood）</div><div class="detail-craft-body">${escapeHtml(u.atmosphere)}</div></div>` : ''}
                  </div>`
                : ''
            }
            ${
              hasDesignDna
                ? `<div class="design-dna-box">
                    <div class="design-dna-head">
                      <span class="design-dna-title">🧱 真实 UI 结构与设计基因（非仅换色）</span>
                      <div style="display:flex;gap:5px;flex-wrap:wrap;">
                        ${u.uiArchetype ? `<span class="skin-shape-pill">${escapeHtml(u.uiArchetype)}</span>` : ''}
                        ${ds.microMotif ? `<span class="skin-orn-chip">${escapeHtml(ds.microMotif)}</span>` : ''}
                      </div>
                    </div>
                    <div class="design-dna-grid">
                      ${ds.containerShape ? `<div class="design-dna-cell"><span class="design-dna-k">容器造型</span><span class="design-dna-v">${escapeHtml(ds.containerShape)}</span></div>` : ''}
                      ${ds.layoutGrammar ? `<div class="design-dna-cell"><span class="design-dna-k">排版语法</span><span class="design-dna-v">${escapeHtml(ds.layoutGrammar)}</span></div>` : ''}
                      ${ds.typographyRule ? `<div class="design-dna-cell"><span class="design-dna-k">字体规则</span><span class="design-dna-v">${escapeHtml(ds.typographyRule)}</span></div>` : ''}
                      ${ds.motionSignature ? `<div class="design-dna-cell"><span class="design-dna-k">动效气质</span><span class="design-dna-v">${escapeHtml(ds.motionSignature)}</span></div>` : ''}
                    </div>
                    ${
                      Array.isArray(ds.ornaments) && ds.ornaments.length
                        ? `<div>
                            <div class="design-dna-k" style="margin-bottom:4px;">标志装饰元素</div>
                            <div class="design-dna-chips">${ds.ornaments.map((o) => `<span class="skin-shape-pill">✦ ${escapeHtml(o)}</span>`).join('')}</div>
                          </div>`
                        : ''
                    }
                    ${
                      Array.isArray(ds.componentExamples) && ds.componentExamples.length
                        ? `<div>
                            <div class="design-dna-k" style="margin-bottom:4px;">代表性 UI 组件</div>
                            <div class="design-dna-chips">${ds.componentExamples.map((c) => `<span class="skin-orn-chip">${escapeHtml(c)}</span>`).join('')}</div>
                          </div>`
                        : ''
                    }
                    ${
                      Array.isArray(ds.microDetails) && ds.microDetails.length
                        ? `<div>
                            <div class="design-dna-k" style="margin-bottom:4px;">细微工艺复刻要点</div>
                            <ul class="design-micro-list">${ds.microDetails.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
                          </div>`
                        : ''
                    }
                  </div>`
                : ''
            }
            <div>
              <div style="font-size:11.5px;font-weight:700;margin-bottom:5px;">核心 Design Tokens</div>
              <div class="token-grid">
                ${[
                  ['背景 bg', tk.bg],
                  ['卡片 surface', tk.surfaceSolid || tk.surface],
                  ['边框 border', tk.border],
                  ['主强调 accent', tk.accent],
                  ['辅强调 accent2', tk.accent2],
                  ['文字 text', tk.text],
                  ['圆角 radius', `${tk.radius ?? 12}px`],
                  ['边框宽 width', `${tk.borderWidth ?? 1}px`],
                ]
                  .filter(([, v]) => v)
                  .map(
                    ([k, v]) => `
                  <div class="token-cell">
                    <span class="token-k">${escapeHtml(k)}</span>
                    <span class="token-v">${String(v).startsWith('#') || String(v).startsWith('rgb') ? `<span class="swatch-dot" style="background:${escapeHtml(v)}"></span>` : ''}${escapeHtml(v)}</span>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
            ${
              recSfxEntries.length
                ? `<div>
                    <div style="font-size:11.5px;font-weight:700;margin-bottom:5px;">配套推荐音效（点 ▶ 试听 / 点 + 加入配方）</div>
                    <div class="wf-suggest-row">
                      ${recSfxEntries
                        .map(
                          ({ slot, sfx }) => `
                        <span class="wf-sfx-pill ${state.selectedSfxIds.has(sfx.id) ? 'picked' : ''}">
                          <span data-play-sfx="${escapeHtml(sfx.id)}">${state.playingSfxId === sfx.id ? '■' : '▶'}</span>
                          <span data-ui-pick-sfx="${escapeHtml(sfx.id)}">${escapeHtml(slot)} · ${escapeHtml(sfx.name.split('·')[0].trim())}</span>
                        </span>`
                        )
                        .join('')}
                    </div>
                  </div>`
                : ''
            }
            <div class="actions-row" style="flex-wrap:wrap;">
              <button class="btn btn-primary" id="detail-ui-copy-ai">${hasRealImg && isStrictOrig ? '📋 复制 1:1 复刻指令给 AI' : hasRealImg ? '📋 复制 AI 原图+笔触复刻指令' : '📋 复制 AI 风格指令'}</button>
              <button class="btn" id="detail-ui-copy-css">复制 CSS 变量</button>
              <button class="btn" id="detail-ui-edit">编辑皮肤</button>
              ${!u.id.startsWith('ui-apple') && !u.id.startsWith('ui-pixel-arcade') ? `<button class="btn btn-danger" id="detail-ui-del">删除</button>` : ''}
            </div>
            <div class="code-box">${escapeHtml(buildUiStyleCssVars(u))}</div>
          </div>
        </div>
      </div>
    `;
    bindUiStyleDetailEvents();
    return;
  }

  if (state.detailLocal) {
    const loc = state.detailLocal;
    const spec = resolveLocalPreview(loc);
    const dur = spec.durationSec || 3.2;
    const stageCls = spec.kind === 'pacing' ? 'v169' : state.aspectRatio === '9:16' ? 'v916' : 'v169';
    const canMsg = Boolean(state.hostCaps?.message);
    const isHtmlPrimary = /\.html?$/i.test(loc.primaryFilePath || '');
    const fileList = (loc.files || []).slice(0, 30);

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">💾 ${escapeHtml(loc.name)}</div>
            <div class="actions-row">
              <button class="btn btn-primary" id="detail-local-copy-ai">📋 复制给AI用</button>
              <button class="btn btn-ghost" id="modal-close">✕</button>
            </div>
          </div>
          <div class="modal-body">
            <div class="detail-stage ${stageCls}"><canvas id="detail-canvas" class="stage-canvas"></canvas></div>
            <div class="controls-bar">
              <button class="btn" id="detail-play">${state.detailPlaying ? '⏸ 暂停' : '▶ 播放'}</button>
              <button class="btn" id="detail-replay">↺ 重播</button>
              <input id="detail-scrub" type="range" min="0" max="${dur.toFixed(2)}" step="0.02" value="${state.detailTime.toFixed(2)}" />
              <span id="detail-time-readout" style="font-family:var(--mono);font-size:11px;color:var(--fg-muted);">${state.detailTime.toFixed(2)}s / ${dur.toFixed(1)}s</span>
              <select id="detail-speed" class="select-input">
                ${[0.5, 1, 1.5].map((sp) => `<option value="${sp}" ${state.detailSpeed === sp ? 'selected' : ''}>${sp}x</option>`).join('')}
              </select>
            </div>
            <div style="font-size:12px;color:var(--fg-sec);">
              <div><b>项目说明：</b>${escapeHtml(loc.description || loc.summary || '')}</div>
              ${loc.note ? `<div style="margin-top:4px;"><b>本地备注：</b>${escapeHtml(loc.note)}</div>` : ''}
              <div style="margin-top:4px;font-family:var(--mono);font-size:11px;color:var(--fg-muted);">目录：${escapeHtml(loc.absoluteDir || loc.folderRel)} · ${loc.fileCount || 0} 文件 (${formatBytes(loc.totalBytes)})</div>
            </div>
            <div class="actions-row" style="flex-wrap:wrap;">
              ${canMsg ? `<button class="btn btn-primary" id="detail-local-send-ai">✈ 发给对话使用</button>` : ''}
              ${loc.primaryFilePath ? `<button class="btn" id="detail-local-open-primary">${isHtmlPrimary ? '🌐 打开离线页' : '📂 侧边打开主文件'}</button>` : ''}
              ${loc.sourceUrl ? `<button class="btn" id="detail-local-open-repo">打开源仓库 ↗</button>` : ''}
              <button class="btn btn-danger" id="detail-local-del">✕ 移除本地</button>
            </div>
            ${
              fileList.length > 0
                ? `<div>
                    <div style="font-size:11.5px;font-weight:700;margin-bottom:6px;">本地文件列表（共 ${loc.fileCount || fileList.length} 个，点击可打开）</div>
                    <div class="local-files-row" style="max-height:160px;overflow:auto;">
                      ${fileList
                        .map((f) => {
                          const fullPath = loc.absoluteDir ? `${loc.absoluteDir}/${f.rel}` : '';
                          return `<button class="btn btn-ghost" style="font-size:11px;font-family:var(--mono);padding:3px 7px;" data-open-local-subfile="${escapeHtml(fullPath)}">${escapeHtml(f.rel)} (${formatBytes(f.bytes)})</button>`;
                        })
                        .join('')}
                    </div>
                  </div>`
                : ''
            }
          </div>
        </div>
      </div>
    `;
    bindLocalDetailEvents();
    return;
  }

  if (state.detailPacing) {
    const p = state.detailPacing;
    const isSel = state.selectedPacingIds.has(p.id);
    const dur = getPacingTotalSec(p);
    const pairedMotions = (p.pairedMotionIds || [])
      .map((id) => state.motions.find((m) => m.id === id))
      .filter(Boolean);

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">🎬 ${escapeHtml(p.name)}</div>
            <div class="actions-row">
              <button class="btn ${isSel ? 'btn-primary' : ''}" id="detail-pacing-select">${isSel ? '✓ 已选节奏' : '+ 选用此节奏'}</button>
              <button class="btn btn-ghost" id="modal-close">✕</button>
            </div>
          </div>
          <div class="modal-body">
            <div class="detail-stage v169"><canvas id="detail-canvas" class="stage-canvas"></canvas></div>
            <div class="controls-bar">
              <button class="btn" id="detail-play">${state.detailPlaying ? '⏸ 暂停' : '▶ 播放'}</button>
              <button class="btn" id="detail-replay">↺ 重播</button>
              <input id="detail-scrub" type="range" min="0" max="${dur.toFixed(2)}" step="0.02" value="${state.detailTime.toFixed(2)}" />
              <span id="detail-time-readout" style="font-family:var(--mono);font-size:11px;color:var(--fg-muted);">${state.detailTime.toFixed(2)}s / ${dur.toFixed(1)}s</span>
              <select id="detail-speed" class="select-input">
                ${[0.5, 1, 1.5].map((sp) => `<option value="${sp}" ${state.detailSpeed === sp ? 'selected' : ''}>${sp}x</option>`).join('')}
              </select>
            </div>
            <div class="pacing-meta">
              <span class="pacing-badge">${escapeHtml(p.bpm || 120)} BPM</span>
              <span class="tag">${escapeHtml(p.cutInterval || '')}</span>
              ${p.idealDuration ? `<span class="tag">${escapeHtml(p.idealDuration)}</span>` : ''}
            </div>
            <div style="font-size:12px;color:var(--fg-sec);"><b>节奏逻辑：</b>${escapeHtml(p.description)}</div>
            ${p.audioTip ? `<div class="audio-callout"><b>🎵 音频 / 静音 / 音效配合：</b>${escapeHtml(p.audioTip)}</div>` : ''}
            <div>
              <div style="font-size:12px;font-weight:700;margin-bottom:6px;">分段时间轴拆解（共 ${(p.segments || []).length} 段）</div>
              <div class="seg-list">
                ${(p.segments || [])
                  .map(
                    (s, i) => `
                  <div class="seg-row">
                    <div class="seg-row-top">
                      <span><span class="seg-dot" style="background:${escapeHtml(s.color || '#6366F1')}"></span>${i + 1}. ${escapeHtml(s.label)}</span>
                      <span style="font-family:var(--mono);font-size:11px;color:var(--fg-muted);">${escapeHtml(s.sec)}s · 能量 ${Math.round((s.energy ?? 0.7) * 100)}%</span>
                    </div>
                    <div class="seg-energy-bar"><div class="seg-energy-fill" style="width:${Math.round((s.energy ?? 0.7) * 100)}%;background:${escapeHtml(s.color || '#6366F1')}"></div></div>
                    ${s.note ? `<div style="font-size:11.5px;color:var(--fg-sec);">${escapeHtml(s.note)}</div>` : ''}
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
            ${
              pairedMotions.length > 0
                ? `<div><div style="font-size:12px;font-weight:700;margin-bottom:6px;">推荐搭配动效（点击直接勾选）</div><div class="paired-row">${pairedMotions
                    .map((m) => {
                      const active = state.selectedIds.has(m.id);
                      return `<button class="paired-btn ${active ? 'active' : ''}" data-toggle-paired="${escapeHtml(m.id)}">${active ? '✓' : '+'} ${escapeHtml(m.name.split('·')[0].trim())}</button>`;
                    })
                    .join('')}</div></div>`
                : ''
            }
            <div class="actions-row" style="flex-wrap:wrap;">
              <button class="btn btn-primary" id="detail-pacing-copy-ai">📋 复制 AI 指令</button>
              <button class="btn" id="detail-pacing-dl">↓ 导出到本地库</button>
              ${p.refUrl ? `<button class="btn" id="detail-pacing-open-ref">查看参考原片 ↗</button>` : ''}
              <button class="btn" id="detail-pacing-edit">编辑</button>
              ${p.source === 'custom' ? `<button class="btn btn-danger" id="detail-pacing-del">删除</button>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
    bindPacingDetailEvents();
    return;
  }

  if (state.detailItem) {
    const m = state.detailItem;
    const isSel = state.selectedIds.has(m.id);
    const dur = Number(m.durationSec) || 3.0;
    const editableEntries = Object.entries(state.detailParams || {}).filter(([, v]) => typeof v === 'string' || typeof v === 'number');
    const itemMarkers = state.aiMarkers.filter((mk) => mk.targetId === m.id);
    const activeUi = getActiveUiStyle();
    const canMsg = Boolean(state.hostCaps?.message);

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">${escapeHtml(m.name)}</div>
            <div class="actions-row">
              <button class="btn ${isSel ? 'btn-primary' : ''}" id="detail-select-btn">${isSel ? '✓ 已选用' : '+ 加入配方'}</button>
              <button class="btn btn-ghost" id="modal-close">✕</button>
            </div>
          </div>
          <div class="modal-body">
            <div class="detail-stage ${state.aspectRatio === '9:16' ? 'v916' : 'v169'} ${state.markerPickMode ? 'pick-mode' : ''}" id="detail-stage-wrap">
              <canvas id="detail-canvas" class="stage-canvas"></canvas>
              ${itemMarkers
                .map(
                  (mk, idx) =>
                    `<div class="ai-marker-pin" style="left:${mk.xPct}%;top:${mk.yPct}%;" title="${escapeHtml(mk.note)}">${idx + 1}</div>`
                )
                .join('')}
              ${
                state.pendingMarker
                  ? `<div class="ai-marker-pin" style="left:${state.pendingMarker.xPct}%;top:${state.pendingMarker.yPct}%;background:#ef4444;color:#fff;">+</div>`
                  : ''
              }
            </div>
            <div class="controls-bar">
              <button class="btn" id="detail-play">${state.detailPlaying ? '⏸ 暂停' : '▶ 播放'}</button>
              <button class="btn" id="detail-replay">↺ 重播</button>
              <input id="detail-scrub" type="range" min="0" max="${dur.toFixed(2)}" step="0.02" value="${state.detailTime.toFixed(2)}" />
              <span id="detail-time-readout" style="font-family:var(--mono);font-size:11px;color:var(--fg-muted);">${state.detailTime.toFixed(2)}s / ${dur.toFixed(1)}s</span>
              <button class="btn ${state.markerPickMode ? 'btn-primary' : ''}" id="detail-toggle-marker" title="开启后直接点击画面任意位置，记录时间+坐标给 AI 做局部微调">📍 ${state.markerPickMode ? '点画面加标记中...' : 'AI标记'}</button>
            </div>
            <div class="controls-bar" style="padding:5px 8px;">
              <span style="font-size:11px;font-weight:700;white-space:nowrap;">🎨 实时套用 UI 皮肤：</span>
              <select id="detail-ui-skin-select" class="select-input" style="flex:1;">
                ${buildGroupedUiStyleOptions(activeUi?.id || '', true, '默认原版暗色')}
              </select>
              <span style="font-size:10.5px;color:var(--fg-muted);">速度由「节奏」模板控速</span>
            </div>
            ${
              state.markerPickMode || state.pendingMarker || itemMarkers.length > 0
                ? `<div class="marker-panel">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                      <span style="font-size:11.5px;font-weight:700;">📍 AI 画面局部修改标记（借鉴 MotionHarness 精准微调）</span>
                      ${
                        itemMarkers.length > 0
                          ? `<div class="actions-row" style="gap:4px;">
                               ${canMsg ? `<button class="btn btn-primary" id="detail-send-markers" style="font-size:10.5px;padding:2px 7px;">✈ 发给对话局部修改</button>` : ''}
                               <button class="btn" id="detail-copy-markers" style="font-size:10.5px;padding:2px 7px;">📋 复制微调指令</button>
                             </div>`
                          : ''
                      }
                    </div>
                    ${
                      state.pendingMarker
                        ? `<div class="actions-row" style="gap:6px;">
                             <span class="marker-coord">@${state.pendingMarker.timeSec.toFixed(2)}s (${state.pendingMarker.xPct}%,${state.pendingMarker.yPct}%)</span>
                             <input id="marker-note-input" class="capture-input" style="flex:1;" placeholder="写下这处局部修改意见（如：字体加大20%、换成极简毛玻璃）" />
                             <button class="btn btn-primary" id="btn-save-marker" style="font-size:11px;">保存标记</button>
                           </div>`
                        : state.markerPickMode
                          ? `<div style="font-size:11px;color:var(--fg-muted);">👆 直接点击上方动效画面里你想微调的位置，自动锁定当前时间点与坐标。</div>`
                          : ''
                    }
                    ${itemMarkers
                      .map(
                        (mk, idx) => `
                      <div class="marker-row">
                        <span class="marker-coord">#${idx + 1} @${mk.timeSec.toFixed(2)}s (${mk.xPct}%,${mk.yPct}%)</span>
                        <span style="flex:1;">${escapeHtml(mk.note)}</span>
                        <button class="btn btn-ghost" data-del-marker="${escapeHtml(mk.id)}" style="font-size:10.5px;padding:1px 5px;">✕</button>
                      </div>`
                      )
                      .join('')}
                  </div>`
                : ''
            }
            <div style="font-size:12px;color:var(--fg-sec);">
              <div><b>效果说明：</b>${escapeHtml(m.description)}</div>
              ${m.usageHint ? `<div style="margin-top:4px;"><b>实战建议：</b>${escapeHtml(m.usageHint)}</div>` : ''}
            </div>
            ${
              editableEntries.length > 0
                ? `<div><div style="font-size:11.5px;font-weight:700;margin-bottom:6px;">模块暴露参数实时调参（源码与参数分离）</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:7px;">${editableEntries
                    .map(
                      ([k, v]) => `<div class="field"><label>${escapeHtml(k)}</label><input data-param-key="${escapeHtml(k)}" type="${typeof v === 'number' ? 'number' : k === 'accent' ? 'color' : 'text'}" value="${escapeHtml(v)}" /></div>`
                    )
                    .join('')}</div></div>`
                : ''
            }
            <div class="actions-row" style="flex-wrap:wrap;">
              <button class="btn btn-primary" id="detail-copy-ai">📋 复制 AI 指令</button>
              <button class="btn" id="detail-dl-local">↓ 下载到本地库</button>
              ${m.installCmd ? `<button class="btn" id="detail-copy-install">复制安装命令</button>` : ''}
              ${m.repoUrl ? `<button class="btn" id="detail-open-repo">打开仓库 ↗</button>` : ''}
              ${m.absoluteFilePath ? `<button class="btn" id="detail-open-file">侧边打开源码</button>` : ''}
              ${state.detailCode?.code ? `<button class="btn" id="detail-copy-code">复制源码</button>` : ''}
              ${m.source === 'custom' ? `<button class="btn" id="detail-edit-custom">编辑</button><button class="btn btn-danger" id="detail-del-custom">删除</button>` : ''}
            </div>
            ${
              state.detailLoadingCode
                ? `<div style="font-size:12px;color:var(--fg-muted);">正在读取本地源码...</div>`
                : state.detailCode?.code
                  ? `<div><div style="font-size:11px;color:var(--fg-muted);font-family:var(--mono);margin-bottom:4px;">${escapeHtml(state.detailCode.filePath)}</div><div class="code-box">${escapeHtml(state.detailCode.code.slice(0, 6000))}${state.detailCode.code.length > 6000 ? '\n... (完整内容请点「侧边打开源码」)' : ''}</div></div>`
                  : ''
            }
          </div>
        </div>
      </div>
    `;
    bindDetailModalEvents();
    return;
  }

  if (state.modalForm?.kind === 'pacing') {
    const it = state.modalForm.item || {};
    const segText = (it.segments || [
      { label: '反常识钩子', sec: 0.8, energy: 0.85, note: '抛冲突大字' },
      { label: '痛点证据快切', sec: 1.2, energy: 0.72, note: '2个短镜快速证伪' },
      { label: '静音骤停', sec: 0.3, energy: 0.1, note: '抽空BGM抓注意力' },
      { label: '核心反转落点', sec: 1.2, energy: 1.0, note: '重鼓+结论盖章' },
    ])
      .map((s) => `${s.label} | ${s.sec} | ${Math.round((s.energy ?? 0.7) * 100)} | ${s.note || ''}`)
      .join('\n');

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">${it.id ? '编辑剪辑节奏灵感' : '新建剪辑节奏灵感'}</div>
            <button class="btn btn-ghost" id="modal-close">✕</button>
          </div>
          <div class="modal-body">
            <form id="pacing-form" class="form-grid">
              <div class="field"><label>节奏名称 *</label><input name="name" required value="${escapeHtml(it.name || '')}" /></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="field"><label>分类</label><select name="category">${PACING_CATEGORIES.filter((c) => c !== '全部' && c !== '★ 已收藏').map((c) => `<option value="${escapeHtml(c)}" ${(it.category || '卡点节奏') === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}</select></div>
                <div class="field"><label>参考 BPM</label><input name="bpm" type="number" value="${escapeHtml(it.bpm || 120)}" /></div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="field"><label>切镜频率</label><input name="cutInterval" value="${escapeHtml(it.cutInterval || '')}" /></div>
                <div class="field"><label>适用时长</label><input name="idealDuration" value="${escapeHtml(it.idealDuration || '')}" /></div>
              </div>
              <div class="field"><label>核心剪辑思路 *</label><textarea name="description" required>${escapeHtml(it.description || '')}</textarea></div>
              <div class="field"><label>音频 / 静音 / 音效配合</label><input name="audioTip" value="${escapeHtml(it.audioTip || '')}" /></div>
              <div class="field"><label>分段时间轴（段名 | 秒数 | 能量0-100 | 要点）</label><textarea name="segmentsText" class="mono">${escapeHtml(segText)}</textarea></div>
              <div class="field"><label>参考原片链接（可选）</label><input name="refUrl" value="${escapeHtml(it.refUrl || '')}" /></div>
              <div class="field"><label>标签（逗号分隔）</label><input name="tags" value="${escapeHtml((it.tags || []).join(', '))}" /></div>
              <div class="actions-row" style="justify-content:flex-end;">
                <button type="button" class="btn" id="modal-cancel">取消</button>
                <button type="submit" class="btn btn-primary">保存到剪辑灵感库</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
    bindPacingFormEvents(it);
    return;
  }

  if (state.modalForm?.kind === 'reference') {
    const it = state.modalForm.item || {};
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">${it.id ? '编辑动效参考站' : '收录新动效参考站'}</div>
            <button class="btn btn-ghost" id="modal-close">✕</button>
          </div>
          <div class="modal-body">
            <form id="ref-form" class="form-grid">
              <div class="field"><label>网站 / 项目名称 *</label><input name="name" required value="${escapeHtml(it.name || '')}" placeholder="例如：21st.dev / MotionFace / Jitter" /></div>
              <div class="field"><label>网址 URL *</label><input name="url" required value="${escapeHtml(it.url || '')}" placeholder="https://..." /></div>
              <div class="field"><label>分类</label><select name="category">${REF_CATEGORIES.filter((c) => c !== '全部' && c !== '★ 已收藏').map((c) => `<option value="${escapeHtml(c)}" ${(it.category || '动效灵感参考站') === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}</select></div>
              <div class="field"><label>标签（逗号分隔）</label><input name="tags" value="${escapeHtml((it.tags || []).join(', '))}" /></div>
              <div class="field"><label>简介 / 参考价值</label><textarea name="description">${escapeHtml(it.description || '')}</textarea></div>
              <div class="actions-row" style="justify-content:flex-end;">
                <button type="button" class="btn" id="modal-cancel">取消</button>
                <button type="submit" class="btn btn-primary">保存到参考库</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
    bindRefFormEvents(it.id);
    return;
  }

  if (state.modalForm?.kind === 'motion') {
    const it = state.modalForm.item || {};
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">${it.id ? '编辑自定义动效' : '新建自定义动效条目'}</div>
            <button class="btn btn-ghost" id="modal-close">✕</button>
          </div>
          <div class="modal-body">
            <form id="motion-form" class="form-grid">
              <div class="field"><label>动效名称 *</label><input name="name" required value="${escapeHtml(it.name || '')}" /></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="field"><label>分类</label><select name="category">${MOTION_CATEGORIES.filter((c) => c !== '全部' && c !== '★ 已收藏').map((c) => `<option value="${escapeHtml(c)}" ${(it.category || '视觉特效') === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}</select></div>
                <div class="field"><label>建议时长（秒）</label><input name="durationSec" type="number" step="0.1" value="${escapeHtml(it.durationSec || 2.5)}" /></div>
              </div>
              <div class="field"><label>技术栈（逗号分隔）</label><input name="stacks" value="${escapeHtml((it.stacks || ['HTML/Canvas', 'Remotion']).join(', '))}" /></div>
              <div class="field"><label>标签（逗号分隔）</label><input name="tags" value="${escapeHtml((it.tags || []).join(', '))}" /></div>
              <div class="field"><label>视觉效果说明 *</label><textarea name="description" required>${escapeHtml(it.description || '')}</textarea></div>
              <div class="field"><label>使用建议 / 音效提示</label><input name="usageHint" value="${escapeHtml(it.usageHint || '')}" /></div>
              <div class="field"><label>可复用代码模板（可选，自动保存至 presets/*.js）</label><textarea name="code" class="mono"></textarea></div>
              <div class="actions-row" style="justify-content:flex-end;">
                <button type="button" class="btn" id="modal-cancel">取消</button>
                <button type="submit" class="btn btn-primary">保存到动效库</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
    bindMotionFormEvents(it.id);
    return;
  }

  if (state.modalForm?.kind === 'sfx') {
    const it = state.modalForm.item || {};
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">${it.id ? '编辑音效条目' : '收录新音效到素材库'}</div>
            <button class="btn btn-ghost" id="modal-close">✕</button>
          </div>
          <div class="modal-body">
            <form id="sfx-form" class="form-grid">
              <div class="field"><label>音效名称 *</label><input name="name" required value="${escapeHtml(it.name || '')}" placeholder="例如：电影感重低音扫风 Whoosh" /></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="field"><label>分类</label><select name="category">${SFX_CATEGORIES.filter((c) => c !== '全部' && c !== '★ 已收藏' && c !== '🌐 开源/免费音效站').map((c) => `<option value="${escapeHtml(c)}" ${(it.category || '转场扫风') === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}</select></div>
                <div class="field"><label>授权协议</label><input name="license" value="${escapeHtml(it.license || 'CC0 免费商用免署名')}" /></div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="field"><label>时长（秒）</label><input name="durationSec" type="number" step="0.05" value="${escapeHtml(it.durationSec || 0.5)}" /></div>
                <div class="field"><label>人声下建议电平（dB）</label><input name="underVoiceoverDb" type="number" value="${escapeHtml(it.underVoiceoverDb ?? -14)}" /></div>
              </div>
              <div class="field"><label>音频直链 URL（可选，填 WAV/MP3 直链将自动下载到本地 sfx/ 支持试听）</label><input name="audioUrl" value="" placeholder="https://.../sound.wav" /></div>
              <div class="field"><label>来源页面链接（可选）</label><input name="sourceUrl" value="${escapeHtml(it.sourceUrl || '')}" placeholder="https://..." /></div>
              <div class="field"><label>标签（逗号分隔）</label><input name="tags" value="${escapeHtml((it.tags || []).join(', '))}" placeholder="例如：转场, CC0, 强冲击" /></div>
              <div class="field"><label>使用场景与听感说明 *</label><textarea name="description" required placeholder="描述听感以及最适合配哪种镜头/动效...">${escapeHtml(it.description || '')}</textarea></div>
              <div class="actions-row" style="justify-content:flex-end;">
                <button type="button" class="btn" id="modal-cancel">取消</button>
                <button type="submit" class="btn btn-primary">保存到音效库</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
    bindSfxFormEvents(it.id);
    return;
  }

  if (state.modalForm?.kind === 'uiStyle') {
    const it = state.modalForm.item || {};
    const tk = it.tokens || {};
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">${it.id ? '编辑 UI 风格皮肤' : '新建 UI 风格皮肤'}</div>
            <button class="btn btn-ghost" id="modal-close">✕</button>
          </div>
          <div class="modal-body">
            <form id="uistyle-form" class="form-grid">
              <div class="field"><label>风格名称 *</label><input name="name" required value="${escapeHtml(it.name || '')}" placeholder="例如：极简暖白卡片 / 赛博复古像素" /></div>
              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
                <div class="field"><label>分类</label><select name="category">${UI_STYLE_CATEGORIES.filter((c) => c !== '全部' && c !== '★ 已收藏' && !c.startsWith('🌐')).map((c) => `<option value="${escapeHtml(c)}" ${(it.category || '极简美学') === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}</select></div>
                <div class="field"><label>材质变体</label><select name="cardVariant">${[
                  ['glass-light', '毛玻璃/极简'],
                  ['swiss-grid', '瑞士网格'],
                  ['pixel-arcade', '像素街机'],
                  ['pixel-os', '像素桌面'],
                  ['dark-glow', '暗夜极光'],
                  ['brutal-hard', '新粗野硬边'],
                  ['paper-editorial', '纸质报刊'],
                  ['hud-bracket', '战术 HUD'],
                ].map(([v, l]) => `<option value="${v}" ${(it.cardVariant || 'glass-light') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
                <div class="field"><label>明暗模式</label><select name="mode"><option value="light" ${(tk.mode || 'light') === 'light' ? 'selected' : ''}>浅色</option><option value="dark" ${tk.mode === 'dark' ? 'selected' : ''}>暗色</option></select></div>
              </div>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
                <div class="field"><label>背景底色 bg</label><input name="bg" type="color" value="${escapeHtml(tk.bg?.startsWith('#') ? tk.bg : '#F5F5F7')}" /></div>
                <div class="field"><label>卡片色 surface</label><input name="surface" type="color" value="${escapeHtml((tk.surfaceSolid || tk.surface || '#FFFFFF').startsWith('#') ? (tk.surfaceSolid || tk.surface) : '#FFFFFF')}" /></div>
                <div class="field"><label>边框色 border</label><input name="border" type="color" value="${escapeHtml(tk.border?.startsWith('#') ? tk.border : '#E4E4E7')}" /></div>
              </div>
              <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">
                <div class="field"><label>文字 text</label><input name="text" type="color" value="${escapeHtml(tk.text?.startsWith('#') ? tk.text : '#111827')}" /></div>
                <div class="field"><label>主强调 accent</label><input name="accent" type="color" value="${escapeHtml(tk.accent?.startsWith('#') ? tk.accent : '#0071E3')}" /></div>
                <div class="field"><label>辅强调 accent2</label><input name="accent2" type="color" value="${escapeHtml(tk.accent2?.startsWith('#') ? tk.accent2 : '#38BDF8')}" /></div>
                <div class="field"><label>圆角 (px)</label><input name="radius" type="number" min="0" max="36" value="${escapeHtml(tk.radius ?? 16)}" /></div>
              </div>
              <div class="field"><label>标签（逗号分隔）</label><input name="tags" value="${escapeHtml((it.tags || []).join(', '))}" placeholder="极简, 像素, Bento" /></div>
              <div class="field"><label>视觉气质与说明 *</label><textarea name="description" required>${escapeHtml(it.description || '')}</textarea></div>
              <div class="field"><label>排版与克制规范</label><input name="usageHint" value="${escapeHtml(it.usageHint || '')}" /></div>
              <div class="actions-row" style="justify-content:flex-end;">
                <button type="button" class="btn" id="modal-cancel">取消</button>
                <button type="submit" class="btn btn-primary">保存 UI 风格</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
    bindUiStyleFormEvents(it.id);
    return;
  }

  if (state.modalForm?.kind === 'kit') {
    const it = state.modalForm.item || {};
    const roles = it.roles || [
      { role: 'primary', label: '主视觉', ratio: '70%', uiStyleId: state.uiStyles[0]?.id || 'ui-apple-minimal', note: '正常讲解、数据与卡片展示' },
      { role: 'accent', label: '爆点反转', ratio: '30%', uiStyleId: '', note: '前3秒钩子、实锤定调（留空即为单风格锁）' },
      { role: 'secondary', label: '辅助案例', ratio: '15%', uiStyleId: '', note: '可选第3种风格：案例、代码或对比' },
    ];
    const r0 = roles[0] || {};
    const r1 = roles[1] || {};
    const r2 = roles[2] || {};
    const uiOpts = (selId, allowEmpty) => buildGroupedUiStyleOptions(selId, allowEmpty, '（不使用 / 留空）');

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">${it.id ? '编辑项目风格锁方案' : '新建项目风格锁（单风格 / 2~3风格色板）'}</div>
            <button class="btn btn-ghost" id="modal-close">✕</button>
          </div>
          <div class="modal-body">
            <form id="kit-form" class="form-grid">
              <div class="field"><label>项目 / 频道方案名称 *</label><input name="name" required value="${escapeHtml(it.name || '')}" placeholder="例如：AI科普系列 · 极简单锁 / 抖音爆款 · 双风格" /></div>
              <div class="field"><label>方案说明</label><input name="description" value="${escapeHtml(it.description || '')}" placeholder="描述这套视觉方案适用哪类视频..." /></div>
              <div class="seg-row">
                <div style="font-size:11.5px;font-weight:700;">角色 1：主视觉（必填 · 只填这1项即为「单风格全片锁死」）</div>
                <div style="display:grid;grid-template-columns:1fr 70px 1.4fr;gap:6px;">
                  <input name="r0_label" value="${escapeHtml(r0.label || '主视觉')}" placeholder="角色名" />
                  <input name="r0_ratio" value="${escapeHtml(r0.ratio || '100%')}" placeholder="占比" />
                  <select name="r0_ui">${uiOpts(r0.uiStyleId, false)}</select>
                </div>
                <input name="r0_note" value="${escapeHtml(r0.note || '')}" placeholder="适用段落说明（如：主体讲解与信息卡片）" />
              </div>
              <div class="seg-row">
                <div style="font-size:11.5px;font-weight:700;">角色 2：爆点 / 反转风格（可选 · 填了即启用「多风格色板」）</div>
                <div style="display:grid;grid-template-columns:1fr 70px 1.4fr;gap:6px;">
                  <input name="r1_label" value="${escapeHtml(r1.label || '爆点反转')}" placeholder="角色名" />
                  <input name="r1_ratio" value="${escapeHtml(r1.ratio || '25%')}" placeholder="占比" />
                  <select name="r1_ui">${uiOpts(r1.uiStyleId, true)}</select>
                </div>
                <input name="r1_note" value="${escapeHtml(r1.note || '')}" placeholder="适用段落说明（如：前3秒钩子、价格暴击、反转结论）" />
              </div>
              <div class="seg-row">
                <div style="font-size:11.5px;font-weight:700;">角色 3：辅助案例 / 对比风格（可选）</div>
                <div style="display:grid;grid-template-columns:1fr 70px 1.4fr;gap:6px;">
                  <input name="r2_label" value="${escapeHtml(r2.label || '辅助案例')}" placeholder="角色名" />
                  <input name="r2_ratio" value="${escapeHtml(r2.ratio || '15%')}" placeholder="占比" />
                  <select name="r2_ui">${uiOpts(r2.uiStyleId, true)}</select>
                </div>
                <input name="r2_note" value="${escapeHtml(r2.note || '')}" placeholder="适用段落说明（如：案例溯源、终端演示）" />
              </div>
              <div class="actions-row" style="justify-content:space-between;">
                <div>${it.id ? `<button type="button" class="btn btn-danger" id="btn-del-kit">删除方案</button>` : ''}</div>
                <div class="actions-row">
                  <button type="button" class="btn" id="modal-cancel">取消</button>
                  <button type="submit" class="btn btn-primary">保存并立即锁定</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
    bindKitFormEvents(it.id);
    return;
  }

  modalRoot.innerHTML = '';
}

function mountUiStyleCanvases(list) {
  const byId = new Map(list.map((u) => [u.id, u]));
  document.querySelectorAll('canvas[data-ui-canvas-id]').forEach((canvas) => {
    const id = canvas.getAttribute('data-ui-canvas-id');
    const item = byId.get(id);
    if (!item) return;
    canvasMeta.set(canvas, { kind: 'uiStyle', uiStyle: item, t: Math.random() * 0.6, paused: false, speed: 1 });
    io.observe(canvas);
  });
}

function mountPreviewCanvases(list) {
  const byId = new Map(list.map((m) => [m.id, m]));
  document.querySelectorAll('canvas[data-canvas-id]').forEach((canvas) => {
    const id = canvas.getAttribute('data-canvas-id');
    const item = byId.get(id);
    if (!item) return;
    canvasMeta.set(canvas, { kind: 'motion', type: item.previewType || 'custom-spark', params: item.defaultParams || {}, t: Math.random() * 0.4, paused: false, speed: 1 });
    io.observe(canvas);
  });
}

function mountPacingCanvases(list) {
  const byId = new Map(list.map((p) => [p.id, p]));
  document.querySelectorAll('canvas[data-pacing-canvas-id]').forEach((canvas) => {
    const id = canvas.getAttribute('data-pacing-canvas-id');
    const item = byId.get(id);
    if (!item) return;
    canvasMeta.set(canvas, { kind: 'pacing', pacing: item, t: Math.random() * 0.5, paused: false, speed: 1 });
    io.observe(canvas);
  });
}

function mountLocalCanvases(list) {
  const byId = new Map(list.map((l) => [l.id, l]));
  document.querySelectorAll('canvas[data-local-canvas-id]').forEach((canvas) => {
    const id = canvas.getAttribute('data-local-canvas-id');
    const loc = byId.get(id);
    if (!loc) return;
    const spec = resolveLocalPreview(loc);
    if (spec.kind === 'pacing') {
      canvasMeta.set(canvas, { kind: 'pacing', pacing: spec.pacing, t: Math.random() * 0.5, paused: false, speed: 1 });
    } else {
      canvasMeta.set(canvas, { kind: 'motion', type: spec.type, params: spec.params || {}, t: Math.random() * 0.4, paused: false, speed: 1 });
    }
    io.observe(canvas);
  });
}

function bindMainEvents() {
  document.getElementById('btn-refresh')?.addEventListener('click', () => refreshState(false));
  document.getElementById('btn-favorites')?.addEventListener('click', () => {
    if (state.tab === 'favorites') {
      state.tab = state.prevTab || 'library';
    } else {
      state.prevTab = state.tab;
      state.tab = 'favorites';
    }
    render();
  });
  document.getElementById('btn-create')?.addEventListener('click', () => {
    state.detailItem = null;
    state.detailUiStyle = null;
    state.detailPacing = null;
    state.detailLocal = null;
    const kind =
      state.tab === 'workbench'
        ? 'kit'
        : state.tab === 'ui-styles'
          ? 'uiStyle'
          : state.tab === 'references'
            ? 'reference'
            : state.tab === 'pacing'
              ? 'pacing'
              : state.tab === 'sfx'
                ? 'sfx'
                : 'motion';
    state.modalForm = { kind };
    renderModal();
  });

  // Project Style Kit Lock Bar events
  document.getElementById('kit-select')?.addEventListener('change', async (e) => {
    const val = e.target.value || null;
    const sc = await callServer('app_set_active_kit', { kitId: val });
    state.activeKitRoleIdx = 0;
    if (!val) state.activeUiStyleId = null;
    ingestStatePayload(sc, false);
    const kit = getActiveKit();
    showToast(kit ? `已锁定风格方案：${kit.name}` : '已切回自由模式');
  });
  document.querySelectorAll('[data-kit-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-kit-role')) || 0;
      const kit = getActiveKit();
      if (!kit?.roles?.[idx]) return;
      state.activeKitRoleIdx = idx;
      state.activeUiStyleId = kit.roles[idx].uiStyleId;
      render();
      showToast(`已切换到角色「${kit.roles[idx].label}」，动效预览已实时换肤`);
    });
  });
  document.getElementById('btn-clear-ui-skin')?.addEventListener('click', () => {
    state.activeUiStyleId = null;
    render();
  });
  document.getElementById('btn-copy-kit-ai')?.addEventListener('click', async () => {
    const kit = getActiveKit();
    if (!kit) return;
    await copyText(buildStyleKitAiCommand(kit));
    showToast('已复制项目风格锁指令！粘贴给做视频对话即可统一全片视觉');
  });
  document.getElementById('btn-edit-kit')?.addEventListener('click', () => {
    const kit = getActiveKit();
    if (!kit) return;
    state.modalForm = { kind: 'kit', item: kit };
    renderModal();
  });
  document.getElementById('btn-new-kit')?.addEventListener('click', () => {
    state.modalForm = { kind: 'kit' };
    renderModal();
  });

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tab = normalizeTabRoute(btn.getAttribute('data-tab'));
      state.prevTab = state.tab;
      state.category = '全部';
      state.sfxGroupFilter = '全部';
      state.libraryLimit = 36;
      state.uiLocalLimit = 36;
      render();
    });
  });

  const searchEl = document.getElementById('search-input');
  let isComposing = false;
  searchEl?.addEventListener('compositionstart', () => { isComposing = true; });
  searchEl?.addEventListener('compositionend', (e) => {
    isComposing = false;
    state.search = e.target.value;
    state.sfxLimit = 36;
    state.libraryLimit = 36;
    state.uiSkinsLimit = 36;
    state.uiLocalLimit = 36;
    rerenderContentOnly();
  });
  searchEl?.addEventListener('input', (e) => {
    if (isComposing || e.isComposing) return;
    state.search = e.target.value;
    state.sfxLimit = 36;
    state.libraryLimit = 36;
    state.uiSkinsLimit = 36;
    state.uiLocalLimit = 36;
    rerenderContentOnly();
  });

  document.getElementById('stack-select')?.addEventListener('change', (e) => {
    state.stackFilter = e.target.value;
    state.libraryLimit = 36;
    render();
  });
  document.getElementById('sfx-group-select')?.addEventListener('change', (e) => {
    state.sfxGroupFilter = e.target.value;
    state.sfxLimit = 36;
    render();
  });
  document.querySelectorAll('[data-ratio]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.aspectRatio = btn.getAttribute('data-ratio');
      render();
    });
  });
  document.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.getAttribute('data-cat');
      state.sfxGroupFilter = '全部';
      state.libraryLimit = 36;
      state.uiLocalLimit = 36;
      state.sfxLimit = 36;
      render();
    });
  });

  // Basket / 3-step workbench events
  document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tab = normalizeTabRoute(btn.getAttribute('data-jump-tab'));
      state.prevTab = state.tab;
      state.category = '全部';
      render();
    });
  });
  document.getElementById('btn-unselect-ui')?.addEventListener('click', () => {
    state.activeUiStyleId = null;
    render();
  });
  document.querySelectorAll('#basket [data-play-sfx]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const s = state.sfxItems.find((x) => x.id === el.getAttribute('data-play-sfx'));
      if (s) togglePlaySfx(s);
    });
  });
  document.querySelectorAll('[data-quick-pick-sfx]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const sid = btn.getAttribute('data-quick-pick-sfx');
      if (state.selectedSfxIds.has(sid)) state.selectedSfxIds.delete(sid);
      else state.selectedSfxIds.add(sid);
      render();
    });
  });
  document.querySelectorAll('[data-unselect]').forEach((btn) => {
    btn.addEventListener('click', () => { state.selectedIds.delete(btn.getAttribute('data-unselect')); render(); });
  });
  document.querySelectorAll('[data-unselect-local]').forEach((btn) => {
    btn.addEventListener('click', () => { state.selectedLocalIds.delete(btn.getAttribute('data-unselect-local')); render(); });
  });
  document.querySelectorAll('[data-unselect-videokit]').forEach((btn) => {
    btn.addEventListener('click', () => { state.selectedVideoKitTypes.delete(btn.getAttribute('data-unselect-videokit')); render(); });
  });
  document.querySelectorAll('[data-unselect-ui-pick]').forEach((btn) => {
    btn.addEventListener('click', () => { state.selectedUiStyleIds.delete(btn.getAttribute('data-unselect-ui-pick')); render(); });
  });
  document.querySelectorAll('[data-unselect-uicomp]').forEach((btn) => {
    btn.addEventListener('click', () => { state.selectedUiCompIds.delete(btn.getAttribute('data-unselect-uicomp')); render(); });
  });
  document.querySelectorAll('[data-unselect-ref]').forEach((btn) => {
    btn.addEventListener('click', () => { state.selectedRefIds.delete(btn.getAttribute('data-unselect-ref')); render(); });
  });
  document.querySelectorAll('[data-unselect-pacing]').forEach((btn) => {
    btn.addEventListener('click', () => { state.selectedPacingIds.delete(btn.getAttribute('data-unselect-pacing')); render(); });
  });
  document.querySelectorAll('[data-unselect-sfx]').forEach((btn) => {
    btn.addEventListener('click', () => { state.selectedSfxIds.delete(btn.getAttribute('data-unselect-sfx')); render(); });
  });
  document.getElementById('btn-clear-basket')?.addEventListener('click', () => {
    state.selectedIds.clear();
    state.selectedLocalIds.clear();
    state.selectedVideoKitTypes.clear();
    state.selectedUiStyleIds.clear();
    state.selectedUiCompIds.clear();
    state.selectedPacingIds.clear();
    state.selectedSfxIds.clear();
    state.selectedRefIds.clear();
    state.aiMarkers = [];
    state.activeUiStyleId = null;
    render();
    showToast('已清空底部配方栏');
  });
  document.getElementById('btn-basket-to-wb')?.addEventListener('click', async () => {
    await sendBasketToWorkbench();
  });
  document.getElementById('basket-note')?.addEventListener('input', (e) => { state.basketNote = e.target.value; });
  document.getElementById('btn-copy-prompt')?.addEventListener('click', async () => {
    const ok = await copyText(buildSelectionPrompt());
    showToast(ok ? '已复制完整全库配方指令，粘贴给 AI 即可直接制作' : '复制受限，请改用「发送到当前对话」');
  });
  document.getElementById('btn-send-chat')?.addEventListener('click', async () => {
    await sendPromptToChat(buildSelectionPrompt());
  });
  document.getElementById('btn-attach-ctx')?.addEventListener('click', async () => {
    try {
      await app.updateModelContext({ content: [{ type: 'text', text: buildSelectionPrompt() }] });
      showToast('已附加为下条消息上下文');
    } catch {
      showToast('当前视图不支持附加上下文');
    }
  });
}

function bindContentEvents() {
  // Download target jump banner
  document.getElementById('btn-jump-downloaded')?.addEventListener('click', () => {
    const n = state.lastDownloadNotice;
    if (!n) return;
    state.tab = n.targetTab;
    state.prevTab = n.targetTab;
    state.category = '全部';
    if (n.targetTab === 'library') state.motionSourceFilter = 'local';
    if (n.targetTab === 'ui-styles' && n.subTab) state.uiSubTab = n.subTab;
    state.lastDownloadNotice = null;
    render();
  });
  document.getElementById('btn-dismiss-dl-notice')?.addEventListener('click', () => {
    state.lastDownloadNotice = null;
    render();
  });

  // 动效库 (library) source scope, repo filter & pagination
  document.querySelectorAll('[data-motion-scope]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.motionSourceFilter = btn.getAttribute('data-motion-scope') || 'all';
      state.libraryLimit = 36;
      render();
    });
  });
  document.getElementById('motion-repo-select')?.addEventListener('change', (e) => {
    state.motionRepoFilter = e.target.value;
    state.libraryLimit = 36;
    render();
  });
  document.getElementById('btn-lib-more')?.addEventListener('click', () => {
    state.libraryLimit += 36;
    rerenderContentOnly();
  });
  document.getElementById('btn-lib-all')?.addEventListener('click', () => {
    state.libraryLimit = Math.max(state.motions.length + state.localItems.length, 1000);
    rerenderContentOnly();
  });

  // UI风格与组件 (ui-styles) sub-tabs, 30 blocks, 15 repo cards & 1,601 indexed components
  document.querySelectorAll('[data-ui-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.uiSubTab = btn.getAttribute('data-ui-subtab') || 'skins';
      state.uiLocalLimit = 36;
      render();
    });
  });
  document.getElementById('btn-ui-goto-wb')?.addEventListener('click', () => {
    state.tab = 'workbench';
    state.wb.step = 3;
    render();
  });
  document.getElementById('btn-ui-goto-wb-step3')?.addEventListener('click', () => {
    state.tab = 'workbench';
    state.wb.step = 3;
    render();
  });
  document.querySelectorAll('[data-ui-kit-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.uiKitBlockCat = btn.getAttribute('data-ui-kit-cat') || 'all';
      render();
    });
  });
  document.querySelectorAll('[data-select-videokit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-select-videokit');
      if (!type) return;
      if (state.selectedVideoKitTypes.has(type)) state.selectedVideoKitTypes.delete(type);
      else state.selectedVideoKitTypes.add(type);
      render();
    });
  });
  document.querySelectorAll('[data-ui-add-block]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-ui-add-block');
      const block = getVideoUiKitScenes().find((b) => b.type === type);
      if (!block) return;
      state.wb.scenes.push(createSceneFromBlock(block));
      render();
      showToast(`+ 已加入整片工作台分镜车：「${block.name}」（共 ${state.wb.scenes.length} 镜）`);
    });
  });
  document.getElementById('ui-idx-search')?.addEventListener('input', (e) => {
    state.uiRepoBrowser.query = e.target.value;
  });
  document.getElementById('ui-idx-search')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchUiTabRepos();
    }
  });
  document.getElementById('ui-idx-repo')?.addEventListener('change', (e) => {
    state.uiRepoBrowser.repo = e.target.value;
    searchUiTabRepos();
  });
  document.getElementById('ui-idx-cat')?.addEventListener('change', (e) => {
    state.uiRepoBrowser.category = e.target.value;
    searchUiTabRepos();
  });
  document.getElementById('ui-idx-btn')?.addEventListener('click', () => searchUiTabRepos());
  document.getElementById('ui-idx-clear-repo')?.addEventListener('click', () => {
    state.uiRepoBrowser.repo = 'all';
    state.uiRepoBrowser.loadedOnce = false;
    state.uiRepoBrowser.items = [];
    render();
  });
  document.querySelectorAll('[data-ui-browse-repo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const repoKey = btn.getAttribute('data-ui-browse-repo');
      if (!repoKey) return;
      state.uiRepoBrowser.query = '';
      state.uiRepoBrowser.category = 'all';
      searchUiTabRepos(repoKey);
      document.getElementById('ui-idx-search')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
  document.querySelectorAll('[data-select-uicomp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cid = btn.getAttribute('data-select-uicomp');
      if (!cid) return;
      if (state.selectedUiCompIds.has(cid)) {
        state.selectedUiCompIds.delete(cid);
      } else {
        const comp = state.uiRepoBrowser.items.find((x) => x.id === cid);
        if (comp) {
          state.selectedUiCompIds.set(cid, {
            id: comp.id,
            name: comp.name,
            repo: comp.repo,
            category: comp.category,
            relPath: comp.relPath,
            absolutePath: comp.absolutePath || '',
            tier: comp.tier || 2,
          });
        }
      }
      render();
    });
  });
  document.querySelectorAll('[data-ui-idx-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cid = btn.getAttribute('data-ui-idx-add');
      const comp = state.uiRepoBrowser.items.find((x) => x.id === cid);
      if (!comp) return;
      const fallbackBlock = getVideoUiKitScenes().find((b) => b.type === 'ui-glass-feature-stack') || FALLBACK_VIDEO_UI_KIT[0];
      state.wb.scenes.push(
        createSceneFromBlock(fallbackBlock, {
          title: `${comp.name} (${comp.repo})`,
          isL0Climax: true,
          customSourceRef: `${comp.repo}/${comp.relPath}`,
          props: { title: comp.name, sourceComponentId: comp.id, sourceRepo: comp.repo, relPath: comp.relPath },
        })
      );
      render();
      showToast(`+ 已将开源组件「${comp.name}」加入工作台分镜车`);
    });
  });
  document.querySelectorAll('[data-ui-idx-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const cid = btn.getAttribute('data-ui-idx-copy');
      const comp = state.uiRepoBrowser.items.find((x) => x.id === cid);
      if (!comp) return;
      const prompt = `[复用本地开源 UI 组件] 请调用 \`get_motion_details({ ids: ["${comp.id}"] })\` 读取本地仓库 \`${comp.repo}/${comp.relPath}\` 的源码，将其改写为基于 \`useSceneClock()\` 与 \`useStyleTokens()\` 的 60fps 确定性视频分镜组件。`;
      await copyText(prompt);
      showToast(`已复制「${comp.name}」源码帧化指令给 AI`);
    });
  });
  document.querySelectorAll('[data-ui-local-repo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.uiLocalRepoFilter = btn.getAttribute('data-ui-local-repo') || '全部';
      state.uiLocalLimit = 36;
      render();
    });
  });
  document.getElementById('btn-ui-local-more')?.addEventListener('click', () => {
    state.uiLocalLimit += 36;
    rerenderContentOnly();
  });
  document.getElementById('btn-ui-local-all')?.addEventListener('click', () => {
    state.uiLocalLimit = Math.max(state.localItems.length, 1000);
    rerenderContentOnly();
  });

  document.getElementById('btn-copy-vm-cmd')?.addEventListener('click', async () => {
    await copyText('npx skills add vibe-motion/skills');
    showToast('已复制：npx skills add vibe-motion/skills');
  });
  document.getElementById('btn-open-vm-repo')?.addEventListener('click', () => openExternalUrl('https://github.com/vibe-motion/skills'));

  // Quick download bar inside Local Library tab
  document.getElementById('quick-dl-input')?.addEventListener('input', (e) => { state.quickDlInput = e.target.value; });
  document.getElementById('btn-quick-dl')?.addEventListener('click', async () => {
    const raw = state.quickDlInput.trim();
    if (!raw) return showToast('请先粘贴 21st.dev 组件链接或动效网址');
    await triggerDownload('quick-url', { kind: 'url', url: raw, note: '从本地库快捷下载栏导入' });
    state.quickDlInput = '';
  });
  document.getElementById('btn-quick-copy-ai')?.addEventListener('click', async () => {
    const raw = state.quickDlInput.trim();
    if (!raw) return showToast('请先输入组件链接或名称');
    await copyText(buildWebCaptureAiCommand('参考网站', raw, raw));
    showToast('已复制 AI 抓取指令！粘贴给对话即可自动本地下载');
  });

  // Open HD Lightbox when clicking real artwork thumbnail
  document.querySelectorAll('[data-open-skin-lightbox]').forEach((wrap) => {
    wrap.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const u = state.uiStyles.find((x) => x.id === wrap.getAttribute('data-open-skin-lightbox'));
      if (!u) return;
      state.detailUiStyle = u;
      state.detailTime = 0;
      renderModal();
    });
  });

  // Replay canvases
  document.querySelectorAll('[data-replay], [data-replay-ui], [data-replay-pacing], [data-replay-local]').forEach((wrap) => {
    wrap.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const canvas = wrap.querySelector('canvas');
      const meta = canvas && canvasMeta.get(canvas);
      if (meta) { meta.t = 0; meta.paused = false; }
    });
  });

  // Motion card events
  document.querySelectorAll('[data-star-motion]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const sc = await callServer('app_toggle_favorite', { kind: 'motion', id: btn.getAttribute('data-star-motion') });
      ingestStatePayload(sc, false);
    });
  });
  document.querySelectorAll('[data-select]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-select');
      if (state.selectedIds.has(id)) state.selectedIds.delete(id);
      else state.selectedIds.add(id);
      render();
    });
  });
  document.querySelectorAll('[data-copy-motion-ai]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const m = state.motions.find((x) => x.id === btn.getAttribute('data-copy-motion-ai'));
      if (!m) return;
      await copyText(buildMotionAiCommand(m));
      showToast('已复制 AI 指令！粘贴到聊天框即可直接执行/下载');
    });
  });
  document.querySelectorAll('[data-dl-motion]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-dl-motion');
      const m = state.motions.find((x) => x.id === id);
      if (!m) return;
      await triggerDownload(`motion:${id}`, { kind: m.source === 'vibe-motion' ? 'vibe' : 'motion', id });
    });
  });
  document.querySelectorAll('[data-detail]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.motions.find((m) => m.id === btn.getAttribute('data-detail'));
      if (item) openDetail(item);
    });
  });

  // Pacing card events
  document.querySelectorAll('[data-star-pacing]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const sc = await callServer('app_toggle_favorite', { kind: 'pacing', id: btn.getAttribute('data-star-pacing') });
      ingestStatePayload(sc, false);
    });
  });
  document.querySelectorAll('[data-select-pacing]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-select-pacing');
      if (state.selectedPacingIds.has(id)) state.selectedPacingIds.delete(id);
      else state.selectedPacingIds.add(id);
      render();
    });
  });
  document.querySelectorAll('[data-copy-pacing-ai]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const p = state.pacings.find((x) => x.id === btn.getAttribute('data-copy-pacing-ai'));
      if (!p) return;
      await copyText(buildPacingAiCommand(p));
      showToast('已复制剪辑节奏指令！粘贴给 AI 即可按此节奏编排');
    });
  });
  document.querySelectorAll('[data-dl-pacing]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-dl-pacing');
      await triggerDownload(`pacing:${id}`, { kind: 'pacing', id });
    });
  });
  document.querySelectorAll('[data-detail-pacing]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.pacings.find((p) => p.id === btn.getAttribute('data-detail-pacing'));
      if (item) openPacingDetail(item);
    });
  });

  // Reference card events
  document.querySelectorAll('[data-select-ref]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-select-ref');
      if (!id) return;
      if (state.selectedRefIds.has(id)) state.selectedRefIds.delete(id);
      else state.selectedRefIds.add(id);
      render();
    });
  });
  document.querySelectorAll('[data-star-ref]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const sc = await callServer('app_toggle_favorite', { kind: 'reference', id: btn.getAttribute('data-star-ref') });
      ingestStatePayload(sc, false);
    });
  });
  document.querySelectorAll('[data-embed-ref]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = state.references.find((x) => x.id === btn.getAttribute('data-embed-ref'));
      if (r) openEmbeddedWebview(r);
    });
  });
  document.querySelectorAll('[data-open-ref]').forEach((btn) => {
    btn.addEventListener('click', () => openExternalUrl(btn.getAttribute('data-open-ref')));
  });
  document.querySelectorAll('[data-copy-ref-ai]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const r = state.references.find((x) => x.id === btn.getAttribute('data-copy-ref-ai'));
      if (!r) return;
      await copyText(buildWebCaptureAiCommand(r.name, r.url, ''));
      showToast('已复制 AI 抓取与本地下载指令！粘贴到对话即可');
    });
  });
  document.querySelectorAll('[data-dl-ref]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-dl-ref');
      const r = state.references.find((x) => x.id === id);
      if (!r) return;
      await triggerDownload(`ref:${id}`, { kind: 'url', url: r.url, title: r.name, note: r.description });
    });
  });
  document.querySelectorAll('[data-copy-ref]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await copyText(btn.getAttribute('data-copy-ref'));
      showToast('已复制网址链接');
    });
  });
  document.querySelectorAll('[data-edit-ref]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.references.find((r) => r.id === btn.getAttribute('data-edit-ref'));
      if (item) { state.modalForm = { kind: 'reference', item }; renderModal(); }
    });
  });
  document.querySelectorAll('[data-del-ref]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-del-ref');
      state.selectedRefIds.delete(id);
      const sc = await callServer('app_delete_reference', { id });
      ingestStatePayload(sc, false);
      showToast('已移除该参考站');
    });
  });

  // Local Library card events
  document.querySelectorAll('[data-select-local]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-select-local');
      if (!id) return;
      if (state.selectedLocalIds.has(id)) state.selectedLocalIds.delete(id);
      else state.selectedLocalIds.add(id);
      render();
    });
  });
  document.getElementById('btn-local-more')?.addEventListener('click', () => {
    state.localLimit += 48;
    rerenderContentOnly();
  });
  document.getElementById('btn-local-all')?.addEventListener('click', () => {
    state.localLimit = Math.max(state.localItems.length, 1000);
    rerenderContentOnly();
  });
  document.querySelectorAll('[data-star-local]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const sc = await callServer('app_toggle_favorite', { kind: 'local', id: btn.getAttribute('data-star-local') });
      ingestStatePayload(sc, false);
    });
  });
  document.querySelectorAll('[data-detail-local]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const loc = state.localItems.find((x) => x.id === btn.getAttribute('data-detail-local'));
      if (loc) openLocalDetail(loc);
    });
  });
  document.querySelectorAll('[data-copy-local-ai]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const loc = state.localItems.find((x) => x.id === btn.getAttribute('data-copy-local-ai'));
      if (!loc) return;
      await copyText(buildLocalAssetAiCommand(loc));
      showToast('已复制本地资产指令！粘贴给做视频对话即可直接复用');
    });
  });
  document.querySelectorAll('[data-send-local-ai]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const loc = state.localItems.find((x) => x.id === btn.getAttribute('data-send-local-ai'));
      if (loc) await sendPromptToChat(buildLocalAssetAiCommand(loc));
    });
  });
  document.querySelectorAll('[data-open-local-file]').forEach((btn) => {
    btn.addEventListener('click', () => openFileInAuxPane(btn.getAttribute('data-open-local-file')));
  });
  // UI Style tab events
  document.querySelectorAll('[data-skin-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.getAttribute('data-skin-cat') || '全部';
      if (state.category !== '优秀艺术家画风') state.artistRegionFilter = 'all';
      if (state.category !== '游戏风格设计') state.gameSubFilter = 'all';
      state.uiSkinsLimit = 36;
      render();
    });
  });
  document.querySelectorAll('[data-artist-region]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.artistRegionFilter = btn.getAttribute('data-artist-region') || 'all';
      state.uiSkinsLimit = 36;
      rerenderContentOnly();
    });
  });
  document.querySelectorAll('[data-game-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.gameSubFilter = btn.getAttribute('data-game-sub') || 'all';
      state.uiSkinsLimit = 36;
      rerenderContentOnly();
    });
  });
  document.querySelectorAll('[data-skin-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.uiSkinViewMode = btn.getAttribute('data-skin-view') || 'dual';
      rerenderContentOnly();
    });
  });
  document.getElementById('btn-skins-more')?.addEventListener('click', () => {
    state.uiSkinsLimit += 36;
    rerenderContentOnly();
  });
  document.getElementById('btn-skins-all')?.addEventListener('click', () => {
    state.uiSkinsLimit = Math.max(state.uiStyles.length, 500);
    rerenderContentOnly();
  });
  document.getElementById('btn-jump-ui-sites')?.addEventListener('click', () => {
    state.category = state.category === '🌐 开源 UI 库与灵感站' ? '全部' : '🌐 开源 UI 库与灵感站';
    render();
  });
  document.getElementById('btn-see-all-ui-sites')?.addEventListener('click', () => {
    state.category = '🌐 开源 UI 库与灵感站';
    render();
  });
  document.querySelectorAll('[data-star-ui]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const sc = await callServer('app_toggle_favorite', { kind: 'uiStyle', id: btn.getAttribute('data-star-ui') });
      ingestStatePayload(sc, false);
    });
  });
  document.querySelectorAll('[data-select-ui]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-select-ui');
      if (!id) return;
      if (state.selectedUiStyleIds.has(id)) state.selectedUiStyleIds.delete(id);
      else state.selectedUiStyleIds.add(id);
      render();
    });
  });
  document.querySelectorAll('[data-apply-ui]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-apply-ui');
      state.activeUiStyleId = state.activeUiStyleId === id && !getActiveKit() ? null : id;
      render();
      const u = state.uiStyles.find((x) => x.id === state.activeUiStyleId);
      showToast(u ? `已套用皮肤「${u.name}」，切到动效页可看实时换肤效果` : '已还原默认皮肤');
    });
  });
  document.querySelectorAll('[data-preview-ui-motions]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeUiStyleId = btn.getAttribute('data-preview-ui-motions');
      state.tab = 'library';
      state.category = '全部';
      render();
      showToast('已切换到动效页，所有卡片正按该 UI 风格实时渲染');
    });
  });
  document.querySelectorAll('[data-copy-ui-ai]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const u = state.uiStyles.find((x) => x.id === btn.getAttribute('data-copy-ui-ai'));
      if (!u) return;
      await copyText(buildUiStyleAiCommand(u));
      showToast('已复制 UI 风格 Token 指令！粘贴给做视频对话即可套用');
    });
  });
  document.querySelectorAll('[data-detail-ui]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const u = state.uiStyles.find((x) => x.id === btn.getAttribute('data-detail-ui'));
      if (!u) return;
      state.detailItem = null;
      state.detailPacing = null;
      state.detailLocal = null;
      state.modalForm = null;
      state.detailUiStyle = u;
      state.detailPlaying = true;
      state.detailTime = 0;
      renderModal();
    });
  });

  // SFX tab events
  document.getElementById('btn-clear-sfx-search')?.addEventListener('click', () => {
    state.search = '';
    state.sfxLimit = 36;
    render();
  });
  document.querySelectorAll('[data-sfx-hot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kw = btn.getAttribute('data-sfx-hot');
      state.search = state.search.trim() === kw ? '' : kw;
      state.sfxLimit = 36;
      state.category = '全部';
      state.sfxGroupFilter = '全部';
      render();
    });
  });
  document.getElementById('btn-sfx-more')?.addEventListener('click', () => {
    state.sfxLimit += 36;
    rerenderContentOnly();
  });
  document.getElementById('btn-sfx-all')?.addEventListener('click', () => {
    state.sfxLimit = Math.max(state.sfxItems.length, 1000);
    rerenderContentOnly();
  });
  document.getElementById('btn-jump-sfx-sites')?.addEventListener('click', () => {
    state.category = state.category === '🌐 开源/免费音效站' ? '全部' : '🌐 开源/免费音效站';
    render();
  });
  document.getElementById('btn-see-all-sfx-sites')?.addEventListener('click', () => {
    state.category = '🌐 开源/免费音效站';
    render();
  });
  document.querySelectorAll('#main-content [data-play-sfx]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const s = state.sfxItems.find((x) => x.id === el.getAttribute('data-play-sfx'));
      if (s) togglePlaySfx(s);
    });
  });
  document.querySelectorAll('[data-star-sfx]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const sc = await callServer('app_toggle_favorite', { kind: 'sfx', id: btn.getAttribute('data-star-sfx') });
      ingestStatePayload(sc, false);
    });
  });
  document.querySelectorAll('[data-select-sfx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-select-sfx');
      if (state.selectedSfxIds.has(id)) state.selectedSfxIds.delete(id);
      else state.selectedSfxIds.add(id);
      render();
    });
  });
  document.querySelectorAll('[data-copy-sfx-ai]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const s = state.sfxItems.find((x) => x.id === btn.getAttribute('data-copy-sfx-ai'));
      if (!s) return;
      await copyText(buildSfxAiCommand(s));
      showToast('已复制音效混音指令！粘贴给做视频对话即可直接混音');
    });
  });
  document.querySelectorAll('[data-dl-sfx]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-dl-sfx');
      await triggerDownload(`sfx:${id}`, { kind: 'sfx', id });
    });
  });
  document.querySelectorAll('[data-open-sfx-file]').forEach((btn) => {
    btn.addEventListener('click', () => openFileInAuxPane(btn.getAttribute('data-open-sfx-file')));
  });
  document.querySelectorAll('[data-del-sfx]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-del-sfx');
      if (state.playingSfxId === id) stopActiveSfx();
      state.selectedSfxIds.delete(id);
      const sc = await callServer('app_delete_sfx', { id });
      ingestStatePayload(sc, false);
      showToast('已删除该音效');
    });
  });

  document.querySelectorAll('[data-del-local]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-del-local');
      state.selectedLocalIds.delete(id);
      const sc = await callServer('app_delete_local', { id });
      ingestStatePayload(sc, false);
      showToast('已从本地库删除');
    });
  });
}

function bindLocalDetailEvents() {
  const close = () => { state.detailLocal = null; renderModal(); };
  document.getElementById('modal-close')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') close(); });
  document.getElementById('detail-play')?.addEventListener('click', () => { state.detailPlaying = !state.detailPlaying; renderModal(); });
  document.getElementById('detail-replay')?.addEventListener('click', () => { state.detailTime = 0; state.detailPlaying = true; });
  document.getElementById('detail-scrub')?.addEventListener('input', (e) => { state.detailPlaying = false; state.detailTime = parseFloat(e.target.value) || 0; });
  document.getElementById('detail-speed')?.addEventListener('change', (e) => { state.detailSpeed = parseFloat(e.target.value) || 1; });
  document.getElementById('detail-local-copy-ai')?.addEventListener('click', async () => {
    if (!state.detailLocal) return;
    await copyText(buildLocalAssetAiCommand(state.detailLocal));
    showToast('已复制本地资产指令！');
  });
  document.getElementById('detail-local-send-ai')?.addEventListener('click', async () => {
    if (state.detailLocal) await sendPromptToChat(buildLocalAssetAiCommand(state.detailLocal));
  });
  document.getElementById('detail-local-open-primary')?.addEventListener('click', () => {
    if (state.detailLocal?.primaryFilePath) openFileInAuxPane(state.detailLocal.primaryFilePath);
  });
  document.getElementById('detail-local-open-repo')?.addEventListener('click', () => {
    if (state.detailLocal?.sourceUrl) openExternalUrl(state.detailLocal.sourceUrl);
  });
  document.getElementById('detail-local-del')?.addEventListener('click', async () => {
    if (!state.detailLocal) return;
    const sc = await callServer('app_delete_local', { id: state.detailLocal.id });
    state.detailLocal = null;
    ingestStatePayload(sc, false);
    showToast('已从本地库删除');
  });
  document.querySelectorAll('[data-open-local-subfile]').forEach((btn) => {
    btn.addEventListener('click', () => openFileInAuxPane(btn.getAttribute('data-open-local-subfile')));
  });
}

function bindPacingDetailEvents() {
  const close = () => { state.detailPacing = null; renderModal(); };
  document.getElementById('modal-close')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') close(); });
  document.getElementById('detail-pacing-select')?.addEventListener('click', () => {
    const id = state.detailPacing.id;
    if (state.selectedPacingIds.has(id)) state.selectedPacingIds.delete(id);
    else state.selectedPacingIds.add(id);
    render();
  });
  document.getElementById('detail-play')?.addEventListener('click', () => { state.detailPlaying = !state.detailPlaying; renderModal(); });
  document.getElementById('detail-replay')?.addEventListener('click', () => { state.detailTime = 0; state.detailPlaying = true; });
  document.getElementById('detail-scrub')?.addEventListener('input', (e) => { state.detailPlaying = false; state.detailTime = parseFloat(e.target.value) || 0; });
  document.getElementById('detail-speed')?.addEventListener('change', (e) => { state.detailSpeed = parseFloat(e.target.value) || 1; });
  document.getElementById('detail-pacing-copy-ai')?.addEventListener('click', async () => {
    await copyText(buildPacingAiCommand(state.detailPacing));
    showToast('已复制剪辑节奏 AI 指令！');
  });
  document.getElementById('detail-pacing-dl')?.addEventListener('click', async () => {
    await triggerDownload(`pacing:${state.detailPacing.id}`, { kind: 'pacing', id: state.detailPacing.id });
  });
  document.querySelectorAll('[data-toggle-paired]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mid = btn.getAttribute('data-toggle-paired');
      if (state.selectedIds.has(mid)) state.selectedIds.delete(mid);
      else state.selectedIds.add(mid);
      render();
    });
  });
  document.getElementById('detail-pacing-open-ref')?.addEventListener('click', () => openExternalUrl(state.detailPacing.refUrl));
  document.getElementById('detail-pacing-edit')?.addEventListener('click', () => {
    const item = state.detailPacing;
    state.detailPacing = null;
    state.modalForm = { kind: 'pacing', item };
    renderModal();
  });
  document.getElementById('detail-pacing-del')?.addEventListener('click', async () => {
    const id = state.detailPacing.id;
    state.detailPacing = null;
    state.selectedPacingIds.delete(id);
    const sc = await callServer('app_delete_pacing', { id });
    ingestStatePayload(sc, false);
    showToast('已删除该剪辑节奏');
  });
}

function bindDetailModalEvents() {
  const close = () => {
    state.detailItem = null;
    state.markerPickMode = false;
    state.pendingMarker = null;
    renderModal();
  };
  document.getElementById('modal-close')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') close(); });
  document.getElementById('detail-select-btn')?.addEventListener('click', () => {
    const id = state.detailItem.id;
    if (state.selectedIds.has(id)) state.selectedIds.delete(id);
    else state.selectedIds.add(id);
    render();
  });
  document.getElementById('detail-play')?.addEventListener('click', () => { state.detailPlaying = !state.detailPlaying; renderModal(); });
  document.getElementById('detail-replay')?.addEventListener('click', () => { state.detailTime = 0; state.detailPlaying = true; });
  document.getElementById('detail-scrub')?.addEventListener('input', (e) => { state.detailPlaying = false; state.detailTime = parseFloat(e.target.value) || 0; });
  document.getElementById('detail-ui-skin-select')?.addEventListener('change', (e) => {
    state.activeUiStyleId = e.target.value || null;
    renderModal();
  });
  document.getElementById('detail-toggle-marker')?.addEventListener('click', () => {
    state.markerPickMode = !state.markerPickMode;
    if (!state.markerPickMode) state.pendingMarker = null;
    else state.detailPlaying = false;
    renderModal();
  });
  document.getElementById('detail-stage-wrap')?.addEventListener('click', (e) => {
    if (!state.markerPickMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const yPct = Math.max(0, Math.min(100, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    state.detailPlaying = false;
    state.pendingMarker = { timeSec: Number(state.detailTime.toFixed(2)), xPct, yPct };
    renderModal();
    setTimeout(() => document.getElementById('marker-note-input')?.focus(), 20);
  });
  const commitMarker = () => {
    const inp = document.getElementById('marker-note-input');
    const note = String(inp?.value || '').trim();
    if (!note || !state.pendingMarker || !state.detailItem) return showToast('请写一句具体修改意见');
    state.aiMarkers.push({
      id: 'mk-' + Date.now().toString(36),
      targetId: state.detailItem.id,
      targetName: state.detailItem.name,
      timeSec: state.pendingMarker.timeSec,
      xPct: state.pendingMarker.xPct,
      yPct: state.pendingMarker.yPct,
      uiStyleId: getActiveUiStyle()?.id || null,
      note,
    });
    state.pendingMarker = null;
    render();
    showToast('已保存 AI 画面标记！可点「复制微调指令」或「发给对话局部修改」');
  };
  document.getElementById('btn-save-marker')?.addEventListener('click', commitMarker);
  document.getElementById('marker-note-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); commitMarker(); }
  });
  document.querySelectorAll('[data-del-marker]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-marker');
      state.aiMarkers = state.aiMarkers.filter((x) => x.id !== id);
      render();
    });
  });
  document.getElementById('detail-copy-markers')?.addEventListener('click', async () => {
    const m = state.detailItem;
    const list = state.aiMarkers.filter((x) => x.targetId === m.id);
    await copyText(buildMarkerSurgicalPrompt(list, m.name, m.id));
    showToast('已复制精准局部修改指令！粘贴给 AI 即可只改标记处');
  });
  document.getElementById('detail-send-markers')?.addEventListener('click', async () => {
    const m = state.detailItem;
    const list = state.aiMarkers.filter((x) => x.targetId === m.id);
    await sendPromptToChat(buildMarkerSurgicalPrompt(list, m.name, m.id));
  });
  document.querySelectorAll('[data-param-key]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const k = inp.getAttribute('data-param-key');
      state.detailParams[k] = inp.type === 'number' ? Number(e.target.value) : e.target.value;
    });
  });
  document.getElementById('detail-copy-ai')?.addEventListener('click', async () => {
    await copyText(buildMotionAiCommand(state.detailItem));
    showToast('已复制 AI 指令！粘贴给对话即可使用或下载');
  });
  document.getElementById('detail-dl-local')?.addEventListener('click', async () => {
    const m = state.detailItem;
    await triggerDownload(`motion:${m.id}`, { kind: m.source === 'vibe-motion' ? 'vibe' : 'motion', id: m.id });
  });
  document.getElementById('detail-copy-install')?.addEventListener('click', async () => {
    await copyText(state.detailItem.installCmd);
    showToast('已复制安装命令');
  });
  document.getElementById('detail-open-repo')?.addEventListener('click', () => openExternalUrl(state.detailItem.repoUrl));
  document.getElementById('detail-open-file')?.addEventListener('click', () => openFileInAuxPane(state.detailItem.absoluteFilePath));
  document.getElementById('detail-copy-code')?.addEventListener('click', async () => {
    await copyText(state.detailCode.code);
    showToast('已复制完整源码');
  });
  document.getElementById('detail-edit-custom')?.addEventListener('click', () => {
    const item = state.detailItem;
    state.detailItem = null;
    state.modalForm = { kind: 'motion', item };
    renderModal();
  });
  document.getElementById('detail-del-custom')?.addEventListener('click', async () => {
    const id = state.detailItem.id;
    state.detailItem = null;
    state.selectedIds.delete(id);
    const sc = await callServer('app_delete_motion', { id });
    ingestStatePayload(sc, false);
    showToast('已删除自定义动效');
  });
}

function bindPacingFormEvents(existingItem) {
  const editId = existingItem?.id;
  const close = () => { state.modalForm = null; renderModal(); };
  document.getElementById('modal-close')?.addEventListener('click', close);
  document.getElementById('modal-cancel')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') close(); });
  document.getElementById('pacing-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const tags = String(fd.get('tags') || '').split(/[,，]/).map((s) => s.trim()).filter(Boolean);
    const segments = String(fd.get('segmentsText') || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line, i) => {
        const parts = line.split(/[|｜]/).map((x) => x.trim());
        const energyNum = parseFloat(parts[2]);
        return {
          label: parts[0] || `阶段${i + 1}`,
          sec: Math.max(0.15, parseFloat(parts[1]) || 1.0),
          energy: Number.isFinite(energyNum) ? Math.max(0.05, Math.min(1, energyNum > 1 ? energyNum / 100 : energyNum)) : 0.7,
          color: existingItem?.segments?.[i]?.color || SEGMENT_PALETTE[i % SEGMENT_PALETTE.length],
          note: parts[3] || '',
        };
      });
    const sc = await callServer('app_save_pacing', {
      ...(editId ? { id: editId } : {}),
      name: String(fd.get('name') || ''),
      category: String(fd.get('category') || '卡点节奏'),
      bpm: Number(fd.get('bpm') || 120),
      cutInterval: String(fd.get('cutInterval') || ''),
      idealDuration: String(fd.get('idealDuration') || ''),
      description: String(fd.get('description') || ''),
      audioTip: String(fd.get('audioTip') || ''),
      refUrl: String(fd.get('refUrl') || ''),
      tags,
      pairedMotionIds: existingItem?.pairedMotionIds || [],
      ...(segments.length ? { segments } : {}),
    });
    state.modalForm = null;
    ingestStatePayload(sc, false);
    showToast(editId ? '剪辑节奏已更新' : '已保存到剪辑灵感库');
  });
}

function bindRefFormEvents(editId) {
  const close = () => { state.modalForm = null; renderModal(); };
  document.getElementById('modal-close')?.addEventListener('click', close);
  document.getElementById('modal-cancel')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') close(); });
  document.getElementById('ref-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const tags = String(fd.get('tags') || '').split(/[,，]/).map((s) => s.trim()).filter(Boolean);
    const sc = await callServer('app_save_reference', {
      ...(editId ? { id: editId } : {}),
      name: String(fd.get('name') || ''),
      url: String(fd.get('url') || ''),
      category: String(fd.get('category') || '动效灵感参考站'),
      tags,
      description: String(fd.get('description') || ''),
    });
    state.modalForm = null;
    ingestStatePayload(sc, false);
    showToast(editId ? '参考站已更新' : '已收录到参考站');
  });
}

function bindMotionFormEvents(editId) {
  const close = () => { state.modalForm = null; renderModal(); };
  document.getElementById('modal-close')?.addEventListener('click', close);
  document.getElementById('modal-cancel')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') close(); });
  document.getElementById('motion-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const splitCsv = (val) => String(val || '').split(/[,，]/).map((s) => s.trim()).filter(Boolean);
    const sc = await callServer('app_save_motion', {
      ...(editId ? { id: editId } : {}),
      name: String(fd.get('name') || ''),
      category: String(fd.get('category') || '视觉特效'),
      durationSec: Number(fd.get('durationSec') || 2.5),
      stacks: splitCsv(fd.get('stacks')),
      tags: splitCsv(fd.get('tags')),
      description: String(fd.get('description') || ''),
      usageHint: String(fd.get('usageHint') || ''),
      code: String(fd.get('code') || ''),
    });
    state.modalForm = null;
    ingestStatePayload(sc, false);
    showToast(editId ? '动效已更新' : '已保存到动效库');
  });
}

function bindSfxFormEvents(editId) {
  const close = () => { state.modalForm = null; renderModal(); };
  document.getElementById('modal-close')?.addEventListener('click', close);
  document.getElementById('modal-cancel')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') close(); });
  document.getElementById('sfx-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const tags = String(fd.get('tags') || '').split(/[,，]/).map((s) => s.trim()).filter(Boolean);
    const sc = await callServer('app_save_sfx', {
      ...(editId ? { id: editId } : {}),
      name: String(fd.get('name') || ''),
      category: String(fd.get('category') || '转场扫风'),
      license: String(fd.get('license') || 'CC0 免费商用免署名'),
      durationSec: Number(fd.get('durationSec') || 0.5),
      underVoiceoverDb: Number(fd.get('underVoiceoverDb') ?? -14),
      audioUrl: String(fd.get('audioUrl') || ''),
      sourceUrl: String(fd.get('sourceUrl') || ''),
      tags,
      description: String(fd.get('description') || ''),
    });
    state.modalForm = null;
    ingestStatePayload(sc, false);
    showToast(editId ? '音效已更新' : '已收录到素材库音效分类');
  });
}

function bindUiStyleDetailEvents() {
  const close = () => { state.detailUiStyle = null; renderModal(); };
  document.getElementById('modal-close')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') close(); });
  document.getElementById('detail-ui-replay')?.addEventListener('click', () => {
    state.detailTime = 0;
    state.detailPlaying = true;
  });
  if (state.detailUiStyle?.previewImageRel) {
    hydrateStylePreviewImages([state.detailUiStyle]);
    const imgEl = document.getElementById('detail-real-img');
    imgEl?.addEventListener('error', () => {
      const col = imgEl.closest('.detail-compare-col');
      const grid = imgEl.closest('.detail-compare-grid');
      if (col) col.remove();
      if (grid) grid.classList.add('single-col');
    });
    const openZoom = () => {
      const src = imgEl?.getAttribute('src') || getStylePreviewSrc(state.detailUiStyle);
      openHdImageLightbox(src, state.detailUiStyle.name, state.detailUiStyle.previewImageSource || state.detailUiStyle.origin || '');
    };
    imgEl?.addEventListener('click', openZoom);
    document.getElementById('detail-ui-zoom')?.addEventListener('click', openZoom);
    document.getElementById('detail-ui-open-file')?.addEventListener('click', async () => {
      const absPath = getStylePreviewAbsPath(state.detailUiStyle);
      if (!absPath) return;
      if (isLocalSidecarOrigin()) {
        try {
          await fetch('/api/open-file', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: absPath }),
          });
          showToast('已在系统看图软件中打开高清原图');
          return;
        } catch {}
      }
      await copyText(absPath);
      showToast('已复制本地原图绝对路径');
    });
  }
  document.getElementById('detail-ui-select')?.addEventListener('click', () => {
    if (!state.detailUiStyle) return;
    const id = state.detailUiStyle.id;
    if (state.selectedUiStyleIds.has(id)) state.selectedUiStyleIds.delete(id);
    else state.selectedUiStyleIds.add(id);
    render();
    renderModal();
  });
  document.getElementById('detail-ui-apply')?.addEventListener('click', () => {
    if (!state.detailUiStyle) return;
    state.activeUiStyleId = state.detailUiStyle.id;
    render();
    showToast(`已套用「${state.detailUiStyle.name}」到所有动效预览`);
  });
  document.getElementById('detail-ui-copy-1to1')?.addEventListener('click', async () => {
    if (!state.detailUiStyle) return;
    await copyText(buildUiStyleAiCommand(state.detailUiStyle));
    showToast('已复制 1:1 原图复刻指令给 AI！');
  });
  document.getElementById('detail-ui-copy-ai')?.addEventListener('click', async () => {
    if (!state.detailUiStyle) return;
    await copyText(buildUiStyleAiCommand(state.detailUiStyle));
    showToast('已复制 UI 风格 AI 指令！');
  });
  document.getElementById('detail-ui-copy-css')?.addEventListener('click', async () => {
    if (!state.detailUiStyle) return;
    await copyText(buildUiStyleCssVars(state.detailUiStyle));
    showToast('已复制 CSS 变量 Token');
  });
  document.getElementById('detail-ui-edit')?.addEventListener('click', () => {
    const item = state.detailUiStyle;
    state.detailUiStyle = null;
    state.modalForm = { kind: 'uiStyle', item };
    renderModal();
  });
  document.getElementById('detail-ui-del')?.addEventListener('click', async () => {
    const id = state.detailUiStyle?.id;
    if (!id) return;
    state.detailUiStyle = null;
    if (state.activeUiStyleId === id) state.activeUiStyleId = null;
    state.selectedUiStyleIds.delete(id);
    const sc = await callServer('app_delete_ui_style', { id });
    ingestStatePayload(sc, false);
    showToast('已删除该 UI 风格');
  });
  document.querySelectorAll('#modal-root [data-play-sfx]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const s = state.sfxItems.find((x) => x.id === el.getAttribute('data-play-sfx'));
      if (s) togglePlaySfx(s);
    });
  });
  document.querySelectorAll('[data-ui-pick-sfx]').forEach((el) => {
    el.addEventListener('click', () => {
      const sid = el.getAttribute('data-ui-pick-sfx');
      if (state.selectedSfxIds.has(sid)) state.selectedSfxIds.delete(sid);
      else state.selectedSfxIds.add(sid);
      render();
    });
  });
}

function bindUiStyleFormEvents(editId) {
  const close = () => { state.modalForm = null; renderModal(); };
  document.getElementById('modal-close')?.addEventListener('click', close);
  document.getElementById('modal-cancel')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') close(); });
  document.getElementById('uistyle-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const tags = String(fd.get('tags') || '').split(/[,，]/).map((s) => s.trim()).filter(Boolean);
    const sc = await callServer('app_save_ui_style', {
      ...(editId ? { id: editId } : {}),
      name: String(fd.get('name') || ''),
      category: String(fd.get('category') || '极简美学'),
      cardVariant: String(fd.get('cardVariant') || 'glass-light'),
      mode: String(fd.get('mode') || 'light'),
      bg: String(fd.get('bg') || '#F5F5F7'),
      surface: String(fd.get('surface') || '#FFFFFF'),
      border: String(fd.get('border') || '#E4E4E7'),
      text: String(fd.get('text') || '#111827'),
      accent: String(fd.get('accent') || '#0071E3'),
      accent2: String(fd.get('accent2') || '#38BDF8'),
      radius: Number(fd.get('radius') || 16),
      tags,
      description: String(fd.get('description') || ''),
      usageHint: String(fd.get('usageHint') || ''),
    });
    state.modalForm = null;
    ingestStatePayload(sc, false);
    showToast(editId ? 'UI 风格已更新' : '已新增 UI 风格到素材库');
  });
}

function bindKitFormEvents(editId) {
  const close = () => { state.modalForm = null; renderModal(); };
  document.getElementById('modal-close')?.addEventListener('click', close);
  document.getElementById('modal-cancel')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') close(); });
  document.getElementById('btn-del-kit')?.addEventListener('click', async () => {
    if (!editId) return;
    const sc = await callServer('app_delete_style_kit', { id: editId });
    state.modalForm = null;
    ingestStatePayload(sc, false);
    showToast('已删除项目风格方案');
  });
  document.getElementById('kit-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const roles = [];
    const roleKeys = [
      ['primary', 'r0'],
      ['accent', 'r1'],
      ['secondary', 'r2'],
    ];
    for (const [role, pfx] of roleKeys) {
      const uiId = String(fd.get(`${pfx}_ui`) || '').trim();
      if (!uiId) continue;
      roles.push({
        role,
        label: String(fd.get(`${pfx}_label`) || role).trim(),
        ratio: String(fd.get(`${pfx}_ratio`) || '').trim() || (roles.length === 0 ? '100%' : '20%'),
        uiStyleId: uiId,
        note: String(fd.get(`${pfx}_note`) || '').trim(),
      });
    }
    if (roles.length === 0) return showToast('请至少为主视觉选择一套 UI 风格');
    const sc = await callServer('app_save_style_kit', {
      ...(editId ? { id: editId } : {}),
      name: String(fd.get('name') || ''),
      mode: roles.length > 1 ? 'palette' : 'single',
      description: String(fd.get('description') || ''),
      roles,
      activate: true,
    });
    state.modalForm = null;
    ingestStatePayload(sc, false);
    showToast(editId ? '项目风格方案已更新并锁定' : '已创建并锁定项目风格方案');
  });
}

// Boot
async function boot() {
  render();
  requestAnimationFrame(tick);

  try {
    await app.connect();
    state.hostCaps = app.getHostCapabilities() || {};
    applyHostContext(app.getHostContext());
    render();

    setTimeout(() => {
      if (state.loading || state.motions.length === 0) {
        refreshState(true);
      }
    }, 350);
  } catch (err) {
    console.error('MCP App connect failed:', err);
  }
}

boot();
