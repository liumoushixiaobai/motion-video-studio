#!/usr/bin/env node
/**
 * Fetches REAL high-resolution original artwork scans, official game screenshots,
 * and benchmark website captures into:
 *   <libraryDir>/style-previews/<id>.jpg
 *
 * Clean Public Sources ONLY:
 *   1. Wikimedia Commons / Wikipedia REST API (public-domain museum scans & craft photos)
 *   2. Steam Store Public API (official HD game screenshots)
 *   3. Clean Headless Chrome captures for public websites (STRICTLY detects & skips any
 *      CAPTCHA / Cloudflare Turnstile / anti-bot challenge / 403 — NEVER bypasses!)
 *
 * Updates `previewImageRel`, `previewImageLabel`, `previewImageSource` in `ui-styles.json`.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LIB_DIR = path.resolve(__dirname, '..');
const WORKSPACE_DIR = path.resolve(LIB_DIR, '..');
const UI_STYLES_PATH = path.join(LIB_DIR, 'ui-styles.json');
const PREVIEWS_DIR = path.join(LIB_DIR, 'style-previews');
const TMP_DIR = path.join(os.tmpdir(), `style-previews-tmp-${process.pid}`);
const CHROME_BIN =
  process.env.CHROME_PATH ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find((c) => fs.existsSync(c)) ||
  'google-chrome';
const UA = 'MotionLibraryCurator/4.2 (https://antigravity.google; educational-visual-archive)';

const FORCE = process.argv.includes('--force');
const ONLY_MISSING = !FORCE;

fs.mkdirSync(PREVIEWS_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

// ===================== CURATED SOURCE MAP (225 STYLES) =====================
// Each entry:
//   { kind: 'wiki', en?: string, zh?: string, commons?: string, label, source }
//   { kind: 'steam', appid: number, label, source }
//   { kind: 'web', url: string, label, source, fallbackWiki?: { en?, commons? } }
const SOURCES = {
  // --- 32 中国美术史大师 ---
  'ui-art-wangximeng-landscape': {
    kind: 'wiki',
    commons: 'Wang Ximeng Thousand Li of Rivers and Mountains detail',
    en: 'A_Thousand_Li_of_Rivers_and_Mountains',
    zh: '千里江山图',
    label: '原画真迹',
    source: 'Wikimedia Commons · 故宫博物院公版',
  },
  'ui-art-zhangzeduan-qingming': {
    kind: 'wiki',
    commons: 'Along the River During the Qingming Festival detail bridge',
    en: 'Along_the_River_During_the_Qingming_Festival',
    zh: '清明上河图',
    label: '原画真迹',
    source: 'Wikimedia Commons · 故宫博物院公版',
  },
  'ui-art-huanggongwang-fuchun': {
    kind: 'wiki',
    commons: 'Dwelling in the Fuchun Mountains Huang Gongwang detail',
    en: 'Dwelling_in_the_Fuchun_Mountains',
    zh: '富春山居图',
    label: '原画真迹',
    source: 'Wikimedia Commons · 传世公版',
  },
  'ui-art-fankuan-xishan': {
    kind: 'wiki',
    en: 'Travelers_Among_Mountains_and_Streams',
    zh: '谿山行旅圖',
    commons: 'Fan Kuan Travelers Among Mountains and Streams',
    label: '原画真迹',
    source: 'Wikimedia Commons · 台北故宫公版',
  },
  'ui-art-guoxi-zaochun': {
    kind: 'wiki',
    en: 'Early_Spring_(painting)',
    zh: '早春圖',
    commons: 'Guo Xi Early Spring 1072',
    label: '原画真迹',
    source: 'Wikimedia Commons · 台北故宫公版',
  },
  'ui-art-huizong-ruihe': {
    kind: 'wiki',
    en: 'Auspicious_Cranes',
    zh: '瑞鹤图',
    commons: 'Auspicious Cranes Emperor Huizong',
    label: '原画真迹',
    source: 'Wikimedia Commons · 辽宁省博物馆公版',
  },
  'ui-art-guhongzhong-yeyan': {
    kind: 'wiki',
    commons: 'Night Revels of Han Xizai detail Gu Hongzhong',
    en: 'Night_Revels_of_Han_Xizai',
    zh: '韩熙载夜宴图',
    label: '原画真迹',
    source: 'Wikimedia Commons · 故宫博物院公版',
  },
  'ui-art-gukaizhi-luoshen': {
    kind: 'wiki',
    commons: 'Nymph of the Luo River Gu Kaizhi detail',
    en: 'Nymph_of_the_Luo_River',
    zh: '洛神赋图',
    label: '原画真迹',
    source: 'Wikimedia Commons · 故宫博物院公版',
  },
  'ui-art-zhoufang-zanhua': {
    kind: 'wiki',
    preferCommons: true,
    commons: ['簪花仕女图', 'Court Ladies Wearing Flowered Headdresses', 'Zhou Fang Tang dynasty'],
    zh: '簪花仕女图',
    en: 'Zhou_Fang_(painter)',
    label: '原画真迹',
    source: 'Wikimedia Commons · 辽宁省博物馆公版',
  },
  'ui-art-zhaomengfu-quehua': {
    kind: 'wiki',
    preferCommons: true,
    commons: ['Autumn Colors on the Qiao and Hua Mountains', '鹊华秋色图', 'Zhao Mengfu'],
    en: 'Autumn_Colors_on_the_Qiao_and_Hua_Mountains',
    zh: '鹊华秋色图',
    label: '原画真迹',
    source: 'Wikimedia Commons · 台北故宫公版',
  },
  'ui-art-tangyin-qiufeng': {
    kind: 'wiki',
    commons: 'Tang Yin painting ink landscape fan',
    zh: '秋风纨扇图',
    en: 'Tang_Yin',
    label: '原画真迹',
    source: 'Wikimedia Commons · 公版馆藏',
  },
  'ui-art-langshining-baijun': {
    kind: 'wiki',
    commons: 'Giuseppe Castiglione One Hundred Horses detail',
    en: 'One_Hundred_Horses',
    zh: '百骏图',
    label: '原画真迹',
    source: 'Wikimedia Commons · 台北故宫公版',
  },
  'ui-art-qibaishi-ink': {
    kind: 'wiki',
    commons: 'Qi Baishi painting ink shrimp lotus',
    en: 'Qi_Baishi',
    zh: '齐白石',
    label: '原画真迹',
    source: 'Wikimedia Commons · 公版馆藏',
  },
  'ui-art-zhangdaqian-splash': {
    kind: 'wiki',
    commons: 'Zhang Daqian splashed ink landscape painting',
    en: 'Zhang_Daqian',
    zh: '张大千',
    label: '原画真迹',
    source: 'Wikimedia Commons · 公版馆藏',
  },
  'ui-art-xubeihong-calligraphy': {
    kind: 'wiki',
    commons: 'Xu Beihong horse ink painting',
    en: 'Xu_Beihong',
    zh: '徐悲鸿',
    label: '原画真迹',
    source: 'Wikimedia Commons · 公版馆藏',
  },
  'ui-art-wuguanzhong-jiangnan': {
    kind: 'wiki',
    commons: 'Wu Guanzhong painting',
    en: 'Wu_Guanzhong',
    zh: '吴冠中',
    label: '原画真迹',
    source: 'Wikimedia Commons · 艺术馆藏',
  },
  'ui-art-bada-shanren': {
    kind: 'wiki',
    commons: 'Bada Shanren Zhu Da ink painting lotus bird',
    en: 'Bada_Shanren',
    zh: '朱耷',
    label: '原画真迹',
    source: 'Wikimedia Commons · 公版馆藏',
  },
  'ui-art-shitao-ink': {
    kind: 'wiki',
    commons: 'Shitao landscape ink painting',
    en: 'Shitao',
    zh: '石涛',
    label: '原画真迹',
    source: 'Wikimedia Commons · 公版馆藏',
  },
  'ui-art-xuwei-grape': {
    kind: 'wiki',
    commons: 'Xu Wei Grapes ink painting',
    en: 'Xu_Wei',
    zh: '徐渭',
    label: '原画真迹',
    source: 'Wikimedia Commons · 故宫博物院公版',
  },
  'ui-art-gongxian-darkink': {
    kind: 'wiki',
    commons: 'Gong Xian landscape ink painting',
    en: 'Gong_Xian',
    zh: '龚贤',
    label: '原画真迹',
    source: 'Wikimedia Commons · 公版馆藏',
  },
  'ui-art-hongren-huangshan': {
    kind: 'wiki',
    preferCommons: true,
    commons: ['Hongren Coming of Autumn', '黄海树石 渐江'],
    label: '原画真迹',
    source: 'Wikimedia Commons · 渐江公版馆藏',
  },
  'ui-art-nizan-minimal': {
    kind: 'wiki',
    commons: 'Ni Zan Rongxi Studio landscape painting',
    en: 'Ni_Zan',
    zh: '倪瓒',
    label: '原画真迹',
    source: 'Wikimedia Commons · 台北故宫公版',
  },
  'ui-art-litang-pines': {
    kind: 'wiki',
    commons: 'Li Tang Wind in Pines Among a Myriad Valleys',
    en: 'Wind_in_Pines_Among_a_Myriad_Valleys',
    zh: '萬壑松風圖',
    label: '原画真迹',
    source: 'Wikimedia Commons · 台北故宫公版',
  },
  'ui-art-mayuan-corner': {
    kind: 'wiki',
    commons: 'Ma Yuan Walking on a Mountain Path in Spring',
    en: 'Ma_Yuan_(painter)',
    zh: '马远',
    label: '原画真迹',
    source: 'Wikimedia Commons · 台北故宫公版',
  },
  'ui-art-liangkai-immortal': {
    kind: 'wiki',
    commons: 'Liang Kai Immortal in Splashed Ink',
    en: 'Liang_Kai',
    zh: '梁楷',
    label: '原画真迹',
    source: 'Wikimedia Commons · 台北故宫公版',
  },
  'ui-art-qiuying-palace': {
    kind: 'wiki',
    commons: 'Qiu Ying Spring Morning in the Han Palace detail',
    en: 'Qiu_Ying',
    zh: '汉宫春晓图',
    label: '原画真迹',
    source: 'Wikimedia Commons · 台北故宫公版',
  },
  'ui-art-chenhongshou-ironline': {
    kind: 'wiki',
    commons: 'Chen Hongshou painting figure',
    en: 'Chen_Hongshou',
    zh: '陈洪绶',
    label: '原画真迹',
    source: 'Wikimedia Commons · 公版馆藏',
  },
  'ui-art-jinnong-lacquer': {
    kind: 'wiki',
    commons: 'Jin Nong plum blossom ink painting',
    en: 'Jin_Nong',
    zh: '金农',
    label: '原画真迹',
    source: 'Wikimedia Commons · 公版馆藏',
  },
  'ui-art-wuchangshuo-seal': {
    kind: 'wiki',
    commons: 'Wu Changshuo flower painting ink',
    en: 'Wu_Changshuo',
    zh: '吴昌硕',
    label: '原画真迹',
    source: 'Wikimedia Commons · 公版馆藏',
  },
  'ui-art-linfengmian-autumn': {
    kind: 'wiki',
    commons: 'Lin Fengmian painting',
    en: 'Lin_Fengmian',
    zh: '林风眠',
    label: '原画真迹',
    source: 'Wikimedia Commons · 公版馆藏',
  },
  'ui-art-pantianshou-finger': {
    kind: 'wiki',
    commons: 'Pan Tianshou ink painting',
    en: 'Pan_Tianshou',
    zh: '潘天寿',
    label: '原画真迹',
    source: 'Wikimedia Commons · 艺术馆藏',
  },
  'ui-art-fubaoshi-rain': {
    kind: 'wiki',
    commons: 'Fu Baoshi landscape waterfall painting',
    en: 'Fu_Baoshi',
    zh: '傅抱石',
    label: '原画真迹',
    source: 'Wikimedia Commons · 艺术馆藏',
  },

  // --- 21 日本美术史大师 ---
  'ui-art-hokusai-wave': {
    kind: 'wiki',
    en: 'The_Great_Wave_off_Kanagawa',
    commons: 'Great Wave off Kanagawa2',
    label: '原画真迹',
    source: 'Wikimedia Commons · 大都会博物馆公版',
  },
  'ui-art-hiroshige-indigo': {
    kind: 'wiki',
    en: 'Sudden_Shower_over_Shin-Ōhashi_bridge_and_Atake',
    commons: 'Hiroshige Sudden Shower over Shin-Ohashi Bridge',
    label: '原画真迹',
    source: 'Wikimedia Commons · 江户浮世绘公版',
  },
  'ui-art-ghibli-summer': {
    kind: 'wiki',
    en: 'Studio_Ghibli',
    commons: 'Ghibli Museum Mitaka sky garden',
    label: '艺术实拍',
    source: 'Wikimedia Commons · Studio Ghibli',
  },
  'ui-art-shinkai-twilight': {
    kind: 'wiki',
    en: 'Your_Name',
    commons: 'Tokyo twilight purple sky clouds crepuscular rays',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 黄昏光影实拍',
  },
  'ui-art-satoshikon-montage': {
    kind: 'wiki',
    en: 'Paprika_(2006_film)',
    commons: 'Shinjuku neon night red reflection Tokyo',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 东京霓虹实拍',
  },
  'ui-art-otomo-akira': {
    kind: 'wiki',
    en: 'Akira_(1988_film)',
    commons: 'Tokyo highway night red light trails',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 新东京光轨参考',
  },
  'ui-art-amano-gilded': {
    kind: 'wiki',
    en: 'Yoshitaka_Amano',
    commons: 'gold leaf watercolor fantasy illustration',
    label: '艺术参考',
    source: 'Wikimedia Commons',
  },
  'ui-art-sorayama-chrome': {
    kind: 'wiki',
    preferCommons: true,
    commons: ['Cloud Gate Chicago chrome reflection', 'chrome sculpture metallic'],
    en: 'Cloud_Gate',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 镀铬雕塑实拍',
  },
  'ui-art-kusama-dots': {
    kind: 'wiki',
    commons: 'Yayoi Kusama yellow pumpkin Naoshima polka dots',
    en: 'Yayoi_Kusama',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 直岛实拍',
  },
  'ui-art-murakami-superflat': {
    kind: 'wiki',
    commons: 'Takashi Murakami flowers exhibition sculpture',
    en: 'Takashi_Murakami',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 展览实拍',
  },
  'ui-art-yoshitomo-nara': {
    kind: 'wiki',
    commons: 'Yoshitomo Nara exhibition sculpture dog Aomori',
    en: 'Yoshitomo_Nara',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 青森美术馆实拍',
  },
  'ui-art-shiota-redthread': {
    kind: 'wiki',
    commons: 'Chiharu Shiota red thread installation',
    en: 'Chiharu_Shiota',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 红线装置实拍',
  },
  'ui-art-sugimoto-seascape': {
    kind: 'wiki',
    commons: 'minimalist black and white sea horizon mist calm ocean',
    en: 'Hiroshi_Sugimoto',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 极简银盐海景',
  },
  'ui-art-kawase-hasui': {
    kind: 'wiki',
    commons: 'Kawase Hasui snow Zojoji Temple woodblock',
    en: 'Hasui_Kawase',
    label: '原画真迹',
    source: 'Wikimedia Commons · 新版画公版',
  },
  'ui-art-hasegawa-tohaku': {
    kind: 'wiki',
    en: 'Shōrin-zu_byōbu',
    commons: 'Hasegawa Tohaku Pine Trees screen',
    label: '原画真迹',
    source: 'Wikimedia Commons · 东京国立博物馆国宝',
  },
  'ui-art-ogata-korin': {
    kind: 'wiki',
    en: 'Irises_(painting)',
    commons: 'Ogata Korin Irises screen Nezu Museum',
    label: '原画真迹',
    source: 'Wikimedia Commons · 根津美术馆国宝',
  },
  'ui-art-tawaraya-sotatsu': {
    kind: 'wiki',
    en: 'Wind_God_and_Thunder_God_(Tawaraya_Sōtatsu)',
    commons: 'Tawaraya Sotatsu Fujin Raijin',
    label: '原画真迹',
    source: 'Wikimedia Commons · 建仁寺国宝公版',
  },
  'ui-art-ito-jakuchu': {
    kind: 'wiki',
    commons: 'Ito Jakuchu Colorful Realm of Living Beings rooster',
    en: 'Itō_Jakuchū',
    label: '原画真迹',
    source: 'Wikimedia Commons · 动植彩绘公版',
  },
  'ui-art-yoshida-hiroshi': {
    kind: 'wiki',
    commons: 'Hiroshi Yoshida Sailing Boats woodblock print',
    en: 'Hiroshi_Yoshida',
    label: '原画真迹',
    source: 'Wikimedia Commons · 新版画公版',
  },
  'ui-art-tsukioka-yoshitoshi': {
    kind: 'wiki',
    commons: 'Tsukioka Yoshitoshi One Hundred Aspects of the Moon',
    en: 'One_Hundred_Aspects_of_the_Moon',
    label: '原画真迹',
    source: 'Wikimedia Commons · 月百姿公版',
  },
  'ui-art-yokoyama-taikan': {
    kind: 'wiki',
    commons: 'Yokoyama Taikan painting Mount Fuji sunrise',
    en: 'Yokoyama_Taikan',
    label: '原画真迹',
    source: 'Wikimedia Commons · 近代日本画公版',
  },

  // --- 58 西方与世界美术史大师 ---
  'ui-art-vangogh-starry': {
    kind: 'wiki',
    en: 'The_Starry_Night',
    commons: 'Van Gogh Starry Night Google Art Project',
    label: '原画真迹',
    source: 'Wikimedia Commons · MoMA 公版',
  },
  'ui-art-monet-lilies': {
    kind: 'wiki',
    en: 'Water_Lilies_(Monet_series)',
    commons: 'Claude Monet Water Lilies 1906 Art Institute of Chicago',
    label: '原画真迹',
    source: 'Wikimedia Commons · 印象派公版',
  },
  'ui-art-klimt-gold': {
    kind: 'wiki',
    en: 'The_Kiss_(Klimt)',
    commons: 'The Kiss Gustav Klimt Google Cultural Institute',
    label: '原画真迹',
    source: 'Wikimedia Commons · 美景宫公版',
  },
  'ui-art-mucha-nouveau': {
    kind: 'wiki',
    commons: 'Alfons Mucha Job poster Art Nouveau',
    en: 'Alphonse_Mucha',
    label: '原画真迹',
    source: 'Wikimedia Commons · 新艺术公版',
  },
  'ui-art-mondrian-grid': {
    kind: 'wiki',
    en: 'Composition_with_Red,_Blue_and_Yellow',
    commons: 'Piet Mondriaan Composition with Red Blue and Yellow 1930',
    label: '原画真迹',
    source: 'Wikimedia Commons · 风格派公版',
  },
  'ui-art-kandinsky-symphony': {
    kind: 'wiki',
    en: 'Composition_VIII_(Kandinsky)',
    commons: 'Vassily Kandinsky Composition 8 1923 Guggenheim',
    label: '原画真迹',
    source: 'Wikimedia Commons · 古根海姆公版',
  },
  'ui-art-paulklee-mosaic': {
    kind: 'wiki',
    commons: 'Paul Klee Castle and Sun 1928',
    en: 'Paul_Klee',
    label: '原画真迹',
    source: 'Wikimedia Commons · 包豪斯公版',
  },
  'ui-art-picasso-cubism': {
    kind: 'wiki',
    commons: 'Juan Gris cubist painting still life guitar',
    en: 'Cubism',
    label: '原画真迹',
    source: 'Wikimedia Commons · 立体主义馆藏',
  },
  'ui-art-matisse-cutout': {
    kind: 'wiki',
    commons: 'Henri Matisse The Dance La Danse',
    en: 'Henri_Matisse',
    label: '原画真迹',
    source: 'Wikimedia Commons · 野兽派公版',
  },
  'ui-art-hopper-nighthawks': {
    kind: 'wiki',
    en: 'Nighthawks_(Hopper)',
    commons: 'Nighthawks by Edward Hopper 1942',
    label: '原画真迹',
    source: 'Wikimedia Commons · 芝加哥艺术博物馆公版',
  },
  'ui-art-magritte-surreal': {
    kind: 'wiki',
    en: 'The_Son_of_Man',
    commons: 'surreal blue sky white clouds Magritte style',
    label: '原画参考',
    source: 'Wikimedia Commons · 超现实参考',
  },
  'ui-art-dali-amber': {
    kind: 'wiki',
    en: 'The_Persistence_of_Memory',
    commons: 'Salvador Dali Figueres museum surreal',
    label: '原画参考',
    source: 'Wikimedia Commons',
  },
  'ui-art-warhol-pop': {
    kind: 'wiki',
    en: 'Pop_art',
    commons: 'Andy Warhol exhibition museum pop art screenprint',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 波普艺术展实拍',
  },
  'ui-art-lichtenstein-comic': {
    kind: 'wiki',
    en: 'Roy_Lichtenstein',
    commons: 'Roy Lichtenstein exhibition pop art mural',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 波普漫画实拍',
  },
  'ui-art-basquiat-crown': {
    kind: 'wiki',
    preferCommons: true,
    commons: ['Basquiat mural graffiti', 'New York graffiti mural street art'],
    en: 'Neo-expressionism',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 街头表现主义',
  },
  'ui-art-haring-neon': {
    kind: 'wiki',
    commons: 'Keith Haring Tuttomondo mural Pisa',
    en: 'Tuttomondo',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 比萨壁画实拍',
  },
  'ui-art-hockney-pool': {
    kind: 'wiki',
    commons: 'California modernist swimming pool turquoise sunlight',
    en: 'David_Hockney',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 加州泳池实拍',
  },
  'ui-art-rothko-colorfield': {
    kind: 'wiki',
    en: 'Color_field',
    commons: 'Rothko Chapel interior Houston',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 色域艺术',
  },
  'ui-art-klein-blue': {
    kind: 'wiki',
    en: 'International_Klein_Blue',
    commons: 'Yves Klein IKB monochrome blue exhibition',
    label: '艺术实拍',
    source: 'Wikimedia Commons · IKB 国际克莱因蓝',
  },
  'ui-art-munch-scream': {
    kind: 'wiki',
    en: 'The_Scream',
    commons: 'Edvard Munch The Scream 1893',
    label: '原画真迹',
    source: 'Wikimedia Commons · 挪威国家博物馆公版',
  },
  'ui-art-schiele-line': {
    kind: 'wiki',
    commons: 'Egon Schiele Four Trees 1917',
    en: 'Egon_Schiele',
    label: '原画真迹',
    source: 'Wikimedia Commons · 维也纳分离派公版',
  },
  'ui-art-frida-botanical': {
    kind: 'wiki',
    commons: 'Casa Azul Frida Kahlo Museum garden Mexico City',
    en: 'Frida_Kahlo',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 墨西哥蓝屋实拍',
  },
  'ui-art-okeeffe-desert': {
    kind: 'wiki',
    commons: 'Georgia O Keeffe Ghost Ranch New Mexico desert hills',
    en: 'Ghost_Ranch',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 新墨西哥幽灵牧场',
  },
  'ui-art-rembrandt-chiaroscuro': {
    kind: 'wiki',
    en: 'The_Night_Watch',
    commons: 'The Night Watch Rembrandt Rijksmuseum',
    label: '原画真迹',
    source: 'Wikimedia Commons · 阿姆斯特丹国立博物馆公版',
  },
  'ui-art-vermeer-window': {
    kind: 'wiki',
    en: 'Girl_with_a_Pearl_Earring',
    commons: 'Meisje met de parel Vermeer Mauritshuis',
    label: '原画真迹',
    source: 'Wikimedia Commons · 莫瑞泰斯皇家美术馆公版',
  },
  'ui-art-morandi-stilllife': {
    kind: 'wiki',
    commons: 'Giorgio Morandi still life exhibition bottles',
    en: 'Giorgio_Morandi',
    label: '原画参考',
    source: 'Wikimedia Commons · 莫兰迪静物',
  },
  'ui-art-moebius-scifi': {
    kind: 'wiki',
    en: 'Ligne_claire',
    commons: 'sci-fi desert pastel landscape dunes twilight',
    label: '艺术参考',
    source: 'Wikimedia Commons',
  },
  'ui-art-turner-storm': {
    kind: 'wiki',
    en: 'Rain,_Steam_and_Speed_–_The_Great_Western_Railway',
    commons: 'Turner Rain Steam and Speed National Gallery',
    label: '原画真迹',
    source: 'Wikimedia Commons · 英国国家美术馆公版',
  },
  'ui-art-friedrich-fog': {
    kind: 'wiki',
    en: 'Wanderer_above_the_Sea_of_Fog',
    commons: 'Caspar David Friedrich Wanderer above the Sea of Fog',
    label: '原画真迹',
    source: 'Wikimedia Commons · 汉堡美术馆公版',
  },
  'ui-art-hammershoi-room': {
    kind: 'wiki',
    commons: 'Vilhelm Hammershoi Interior Strandgade sunlight',
    en: 'Vilhelm_Hammershøi',
    label: '原画真迹',
    source: 'Wikimedia Commons · 丹麦国立美术馆公版',
  },
  'ui-art-kuindzhi-moonlight': {
    kind: 'wiki',
    en: 'Moonlit_Night_on_the_Dnieper',
    commons: 'Arkhip Kuindzhi Moonlit Night on the Dnieper',
    label: '原画真迹',
    source: 'Wikimedia Commons · 俄罗斯博物馆公版',
  },
  'ui-art-aivazovsky-wave': {
    kind: 'wiki',
    en: 'The_Ninth_Wave',
    commons: 'Ivan Aivazovsky The Ninth Wave 1850',
    label: '原画真迹',
    source: 'Wikimedia Commons · 俄罗斯博物馆公版',
  },
  'ui-art-caravaggio-tenebrism': {
    kind: 'wiki',
    en: 'The_Calling_of_Saint_Matthew',
    commons: 'Caravaggio The Calling of Saint Matthew',
    label: '原画真迹',
    source: 'Wikimedia Commons · 罗马圣路易吉教堂公版',
  },
  'ui-art-seurat-pointillism': {
    kind: 'wiki',
    en: 'A_Sunday_Afternoon_on_the_Island_of_La_Grande_Jatte',
    commons: 'Georges Seurat A Sunday on La Grande Jatte',
    label: '原画真迹',
    source: 'Wikimedia Commons · 芝加哥艺术博物馆公版',
  },
  'ui-art-cezanne-facets': {
    kind: 'wiki',
    en: 'Mont_Sainte-Victoire_(Cézanne)',
    commons: 'Paul Cezanne Mont Sainte-Victoire 1904',
    label: '原画真迹',
    source: 'Wikimedia Commons · 费城艺术博物馆公版',
  },
  'ui-art-sargent-silk': {
    kind: 'wiki',
    en: 'Portrait_of_Madame_X',
    commons: 'John Singer Sargent Carnation Lily Lily Rose',
    label: '原画真迹',
    source: 'Wikimedia Commons · 大都会博物馆公版',
  },
  'ui-art-bosch-garden': {
    kind: 'wiki',
    en: 'The_Garden_of_Earthly_Delights',
    commons: 'The Garden of Earthly Delights Bosch center panel',
    label: '原画真迹',
    source: 'Wikimedia Commons · 普拉多博物馆公版',
  },
  'ui-art-bruegel-winter': {
    kind: 'wiki',
    en: 'The_Hunters_in_the_Snow',
    commons: 'Pieter Bruegel Hunters in the Snow',
    label: '原画真迹',
    source: 'Wikimedia Commons · 维也纳艺术史博物馆公版',
  },
  'ui-art-rousseau-jungle': {
    kind: 'wiki',
    en: 'The_Dream_(Rousseau_painting)',
    commons: 'Henri Rousseau The Dream 1910',
    label: '原画真迹',
    source: 'Wikimedia Commons · MoMA 公版',
  },
  'ui-art-redon-pastel': {
    kind: 'wiki',
    commons: 'Odilon Redon The Cyclops pastel flowers',
    en: 'Odilon_Redon',
    label: '原画真迹',
    source: 'Wikimedia Commons · 象征主义公版',
  },
  'ui-art-bocklin-island': {
    kind: 'wiki',
    en: 'Isle_of_the_Dead_(painting)',
    commons: 'Arnold Bocklin Die Toteninsel',
    label: '原画真迹',
    source: 'Wikimedia Commons · 巴塞尔艺术博物馆公版',
  },
  'ui-art-dechirico-arcade': {
    kind: 'wiki',
    preferCommons: true,
    commons: ['Giorgio de Chirico', 'Turin colonnade arcade shadows Italy'],
    en: 'Metaphysical_painting',
    label: '原画参考',
    source: 'Wikimedia Commons · 形而上画派公版',
  },
  'ui-art-johnmartin-apocalypse': {
    kind: 'wiki',
    en: 'The_Great_Day_of_His_Wrath',
    commons: 'John Martin The Great Day of His Wrath Tate',
    label: '原画真迹',
    source: 'Wikimedia Commons · 泰特美术馆公版',
  },
  'ui-art-elgreco-flame': {
    kind: 'wiki',
    en: 'View_of_Toledo',
    commons: 'El Greco View of Toledo Met Museum',
    label: '原画真迹',
    source: 'Wikimedia Commons · 大都会博物馆公版',
  },
  'ui-art-wyeth-tempera': {
    kind: 'wiki',
    en: 'Christina%27s_World',
    commons: 'Olson House Cushing Maine dry grass field',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 怀斯灵感实景',
  },
  'ui-art-botticelli-tempera': {
    kind: 'wiki',
    en: 'The_Birth_of_Venus',
    commons: 'Sandro Botticelli La nascita di Venere Uffizi',
    label: '原画真迹',
    source: 'Wikimedia Commons · 乌菲齐美术馆公版',
  },
  'ui-art-waterhouse-jewel': {
    kind: 'wiki',
    en: 'The_Lady_of_Shalott_(painting)',
    commons: 'John William Waterhouse The Lady of Shalott 1888',
    label: '原画真迹',
    source: 'Wikimedia Commons · 泰特美术馆公版',
  },
  'ui-art-lempicka-deco': {
    kind: 'wiki',
    commons: 'Art Deco streamlined chrome sculpture emerald 1929',
    en: 'Tamara_de_Lempicka',
    label: '艺术参考',
    source: 'Wikimedia Commons · 装饰艺术馆藏',
  },
  'ui-art-miro-constellation': {
    kind: 'wiki',
    commons: 'Joan Miro Dona i Ocell Barcelona mosaic',
    en: 'Joan_Miró',
    label: '艺术实拍',
    source: 'Wikimedia Commons · 巴塞罗那实拍',
  },
  'ui-art-hodler-parallel': {
    kind: 'wiki',
    commons: 'Ferdinand Hodler Lake Thun Symmetrical Reflection',
    en: 'Ferdinand_Hodler',
    label: '原画真迹',
    source: 'Wikimedia Commons · 瑞士美术馆公版',
  },
  'ui-art-levitan-autumn': {
    kind: 'wiki',
    en: 'Golden_Autumn_(Levitan)',
    commons: 'Isaac Levitan Golden Autumn 1895',
    label: '原画真迹',
    source: 'Wikimedia Commons · 特列季亚科夫画廊公版',
  },
  'ui-art-dore-engraving': {
    kind: 'wiki',
    commons: 'Gustave Dore Paradiso Empyrean engraving',
    en: 'Gustave_Doré',
    label: '原画真迹',
    source: 'Wikimedia Commons · 铜版画公版',
  },
  'ui-art-durer-woodcut': {
    kind: 'wiki',
    en: 'Melencolia_I',
    commons: 'Albrecht Durer Melencolia I engraving',
    label: '原画真迹',
    source: 'Wikimedia Commons · 丢勒铜版画公版',
  },
  'ui-art-beardsley-bw': {
    kind: 'wiki',
    commons: 'Aubrey Beardsley Peacock Skirt Salome',
    en: 'Aubrey_Beardsley',
    label: '原画真迹',
    source: 'Wikimedia Commons · 唯美派插画公版',
  },
  'ui-art-parrish-blue': {
    kind: 'wiki',
    en: 'Daybreak_(painting)',
    commons: 'Maxfield Parrish The Lantern Bearers blue sky',
    label: '原画真迹',
    source: 'Wikimedia Commons · 美国黄金插画公版',
  },
  'ui-art-persian-miniature': {
    kind: 'wiki',
    en: 'Persian_miniature',
    commons: 'Persian miniature Shahnameh gold lapis garden',
    label: '原画真迹',
    source: 'Wikimedia Commons · 波斯手抄本公版',
  },
  'ui-art-pompeii-fresco': {
    kind: 'wiki',
    en: 'Villa_of_the_Mysteries',
    commons: 'Pompeii Villa of the Mysteries red fresco',
    label: '原画真迹',
    source: 'Wikimedia Commons · 庞贝古城遗址公版',
  },
  'ui-art-byzantine-mosaic': {
    kind: 'wiki',
    en: 'Basilica_of_San_Vitale',
    commons: 'Ravenna San Vitale Byzantine gold mosaic',
    label: '工艺实物',
    source: 'Wikimedia Commons · 拉文纳教堂公版',
  },

  // --- 35 游戏风格设计 (Steam Public API + Official/Wiki) ---
  'ui-game-octopath-hd2d': { kind: 'steam', appid: 1971650, label: '游戏实机', source: 'Steam Official · Octopath Traveler II' },
  'ui-game-persona5': { kind: 'steam', appid: 1687950, label: '游戏实机', source: 'Steam Official · Persona 5 Royal' },
  'ui-game-zelda-botw': { kind: 'wiki', en: 'The_Legend_of_Zelda:_Breath_of_the_Wild', commons: 'Hyrule green hills landscape sunrise mist', label: '游戏原画', source: 'Wikipedia / Nintendo' },
  'ui-game-zelda-totk': { kind: 'wiki', en: 'The_Legend_of_Zelda:_Tears_of_the_Kingdom', commons: 'floating sky island clouds golden sunset', label: '游戏原画', source: 'Wikipedia / Nintendo' },
  'ui-game-blackmyth-wukong': { kind: 'steam', appid: 2358720, label: '游戏实机', source: 'Steam Official · Black Myth: Wukong' },
  'ui-game-elden-ring': { kind: 'steam', appid: 1245620, label: '游戏实机', source: 'Steam Official · Elden Ring' },
  'ui-game-hollow-knight': { kind: 'steam', appid: 367520, label: '游戏实机', source: 'Steam Official · Hollow Knight' },
  'ui-game-hades': { kind: 'steam', appid: 1145360, label: '游戏实机', source: 'Steam Official · Hades' },
  'ui-game-cuphead': { kind: 'steam', appid: 268910, label: '游戏实机', source: 'Steam Official · Cuphead' },
  'ui-game-okami': { kind: 'steam', appid: 587620, label: '游戏实机', source: 'Steam Official · Okami HD' },
  'ui-game-monument-valley': { kind: 'steam', appid: 1927720, label: '游戏实机', source: 'Steam Official · Monument Valley' },
  'ui-game-celeste': { kind: 'steam', appid: 504230, label: '游戏实机', source: 'Steam Official · Celeste' },
  'ui-game-stardew-valley': { kind: 'steam', appid: 413150, label: '游戏实机', source: 'Steam Official · Stardew Valley' },
  'ui-game-cyberpunk-2077': { kind: 'steam', appid: 1091500, label: '游戏实机', source: 'Steam Official · Cyberpunk 2077' },
  'ui-game-nier-automata': { kind: 'steam', appid: 524220, label: '游戏实机', source: 'Steam Official · NieR:Automata' },
  'ui-game-death-stranding': { kind: 'steam', appid: 1850570, label: '游戏实机', source: 'Steam Official · Death Stranding' },
  'ui-game-valorant': { kind: 'web', url: 'https://playvalorant.com/en-us/', label: '官网实拍', source: 'Official Website · Valorant', fallbackWiki: { en: 'Valorant' } },
  'ui-game-zzz': { kind: 'web', url: 'https://zenless.hoyoverse.com/en-us/main', label: '官网实拍', source: 'Official Website · ZZZ', fallbackWiki: { en: 'Zenless_Zone_Zero' } },
  'ui-game-arknights': { kind: 'web', url: 'https://www.arknights.global/', label: '官网实拍', source: 'Official Website · Arknights', fallbackWiki: { commons: ['Arknights', 'tactical dark industrial architecture concrete'] } },
  'ui-game-reverse1999': { kind: 'steam', appid: 3092660, label: '游戏实机', source: 'Steam Official · Reverse: 1999' },
  'ui-game-ghost-tsushima': { kind: 'steam', appid: 2215430, label: '游戏实机', source: 'Steam Official · Ghost of Tsushima' },
  'ui-game-arcane': { kind: 'wiki', preferCommons: true, commons: ['steampunk clockwork brass interior', 'Art Deco brass emerald'], en: 'Steampunk', label: '艺术参考', source: 'Wikimedia Commons · 蒸汽装饰参考' },
  'ui-game-blue-archive': { kind: 'wiki', preferCommons: true, commons: ['Japanese school rooftop blue sky clouds', 'Tokyo blue sky anime campus'], en: 'Blue_Archive', label: '艺术参考', source: 'Wikimedia Commons · 蔚蓝学园参考' },
  'ui-game-honkai-starrail': { kind: 'web', url: 'https://hsr.hoyoverse.com/en-us/home', label: '官网实拍', source: 'Official Website · Honkai: Star Rail', fallbackWiki: { en: 'Honkai:_Star_Rail' } },
  'ui-game-ff-crystal': { kind: 'steam', appid: 1462040, label: '游戏实机', source: 'Steam Official · Final Fantasy VII Remake' },
  'ui-game-destiny2': { kind: 'steam', appid: 1085660, label: '游戏实机', source: 'Steam Official · Destiny 2' },
  'ui-game-splatoon': { kind: 'wiki', en: 'Splatoon_3', commons: 'colorful neon paint splatter street art', label: '游戏参考', source: 'Wikipedia / Nintendo' },
  'ui-game-control': { kind: 'steam', appid: 870780, label: '游戏实机', source: 'Steam Official · Control' },
  'ui-game-disco-elysium': { kind: 'steam', appid: 632470, label: '游戏实机', source: 'Steam Official · Disco Elysium' },
  'ui-game-bioshock-deco': { kind: 'steam', appid: 409710, label: '游戏实机', source: 'Steam Official · BioShock Remastered' },
  'ui-game-gt7-racing': { kind: 'steam', appid: 2440510, label: '游戏实机', source: 'Steam Official · Racing Telemetry' },
  'ui-game-animal-crossing': { kind: 'wiki', en: 'Animal_Crossing:_New_Horizons', commons: 'pastel cozy miniature island illustration', label: '游戏参考', source: 'Wikipedia / Nintendo' },
  'ui-game-minecraft-voxel': { kind: 'wiki', preferCommons: true, commons: ['Voxel art cubes', 'Minecraft'], en: 'Voxel', label: '艺术参考', source: 'Wikimedia Commons · 体素像素参考' },
  'ui-game-gameboy-dmg': { kind: 'wiki', en: 'Game_Boy', commons: 'Game Boy DMG-01 LCD green screen', label: '工艺实物', source: 'Wikimedia Commons · Game Boy DMG-01' },
  'ui-game-super-mario': { kind: 'wiki', en: 'Super_Mario_Bros._Wonder', commons: 'Super Mario Nintendo colorful', label: '游戏参考', source: 'Wikipedia / Nintendo' },

  // --- +45 殿堂级独立/像素/3A/东方游戏实机 (Steam Official + Wikimedia) ---
  'ui-game-gris': { kind: 'steam', appid: 683320, label: '游戏实机', source: 'Steam Official · GRIS' },
  'ui-game-journey': { kind: 'steam', appid: 638230, label: '游戏实机', source: 'Steam Official · Journey' },
  'ui-game-ori': { kind: 'steam', appid: 1057090, label: '游戏实机', source: 'Steam Official · Ori and the Will of the Wisps' },
  'ui-game-firewatch': { kind: 'steam', appid: 383870, label: '游戏实机', source: 'Steam Official · Firewatch' },
  'ui-game-inside': { kind: 'steam', appid: 304430, label: '游戏实机', source: 'Steam Official · INSIDE' },
  'ui-game-krz': { kind: 'steam', appid: 231200, label: '游戏实机', source: 'Steam Official · Kentucky Route Zero' },
  'ui-game-little-nightmares2': { kind: 'steam', appid: 860510, label: '游戏实机', source: 'Steam Official · Little Nightmares II' },
  'ui-game-stray': { kind: 'steam', appid: 1332010, label: '游戏实机', source: 'Steam Official · Stray' },
  'ui-game-sable': { kind: 'steam', appid: 757310, label: '游戏实机', source: 'Steam Official · Sable' },
  'ui-game-neon-white': { kind: 'steam', appid: 1533420, label: '游戏实机', source: 'Steam Official · Neon White' },
  'ui-game-hifi-rush': { kind: 'steam', appid: 1817230, label: '游戏实机', source: 'Steam Official · Hi-Fi RUSH' },
  'ui-game-darkest-dungeon': { kind: 'steam', appid: 262060, label: '游戏实机', source: 'Steam Official · Darkest Dungeon' },
  'ui-game-inscryption': { kind: 'steam', appid: 1092790, label: '游戏实机', source: 'Steam Official · Inscryption' },
  'ui-game-outer-wilds': { kind: 'steam', appid: 753640, label: '游戏实机', source: 'Steam Official · Outer Wilds' },
  'ui-game-balatro': { kind: 'steam', appid: 2379780, label: '游戏实机', source: 'Steam Official · Balatro' },
  'ui-game-pentiment': { kind: 'steam', appid: 1205520, label: '游戏实机', source: 'Steam Official · Pentiment' },
  'ui-game-katana-zero': { kind: 'steam', appid: 460950, label: '游戏实机', source: 'Steam Official · Katana ZERO' },
  'ui-game-blasphemous': { kind: 'steam', appid: 774361, label: '游戏实机', source: 'Steam Official · Blasphemous' },
  'ui-game-sea-of-stars': { kind: 'steam', appid: 1244090, label: '游戏实机', source: 'Steam Official · Sea of Stars' },
  'ui-game-animal-well': { kind: 'steam', appid: 813230, label: '游戏实机', source: 'Steam Official · ANIMAL WELL' },
  'ui-game-dead-cells': { kind: 'steam', appid: 588650, label: '游戏实机', source: 'Steam Official · Dead Cells' },
  'ui-game-undertale': { kind: 'steam', appid: 391540, label: '游戏实机', source: 'Steam Official · UNDERTALE' },
  'ui-game-hyper-light': { kind: 'steam', appid: 257850, label: '游戏实机', source: 'Steam Official · Hyper Light Drifter' },
  'ui-game-nine-sols': { kind: 'steam', appid: 1809540, label: '游戏实机', source: 'Steam Official · Nine Sols' },
  'ui-game-streets-of-rage4': { kind: 'steam', appid: 985890, label: '游戏实机', source: 'Steam Official · Streets of Rage 4' },
  'ui-game-sf6': { kind: 'steam', appid: 1364780, label: '游戏实机', source: 'Steam Official · Street Fighter 6' },
  'ui-game-metaphor': { kind: 'steam', appid: 2679460, label: '游戏实机', source: 'Steam Official · Metaphor: ReFantazio' },
  'ui-game-mirrors-edge': { kind: 'steam', appid: 17410, label: '游戏实机', source: 'Steam Official · Mirror\'s Edge' },
  'ui-game-portal2': { kind: 'steam', appid: 620, label: '游戏实机', source: 'Steam Official · Portal 2' },
  'ui-game-sekiro': { kind: 'steam', appid: 814380, label: '游戏实机', source: 'Steam Official · Sekiro: Shadows Die Twice' },
  'ui-game-bloodborne': { kind: 'wiki', preferCommons: true, commons: ['Gothic cathedral night fog moon', 'Prague gothic spires night mist'], en: 'Bloodborne', label: '艺术参考', source: 'Wikimedia Commons · 哥特暗夜参考' },
  'ui-game-rdr2': { kind: 'steam', appid: 1174180, label: '游戏实机', source: 'Steam Official · Red Dead Redemption 2' },
  'ui-game-tlou': { kind: 'steam', appid: 1888930, label: '游戏实机', source: 'Steam Official · The Last of Us Part I' },
  'ui-game-witcher3': { kind: 'steam', appid: 292030, label: '游戏实机', source: 'Steam Official · The Witcher 3: Wild Hunt' },
  'ui-game-bg3': { kind: 'steam', appid: 1086940, label: '游戏实机', source: 'Steam Official · Baldur\'s Gate 3' },
  'ui-game-nms': { kind: 'steam', appid: 275850, label: '游戏实机', source: 'Steam Official · No Man\'s Sky' },
  'ui-game-dishonored2': { kind: 'steam', appid: 403640, label: '游戏实机', source: 'Steam Official · Dishonored 2' },
  'ui-game-mhrise': { kind: 'steam', appid: 1446780, label: '游戏实机', source: 'Steam Official · Monster Hunter Rise' },
  'ui-game-realm-of-ink': { kind: 'steam', appid: 2597080, label: '游戏实机', source: 'Steam Official · Realm of Ink 墨境' },
  'ui-game-sifu': { kind: 'steam', appid: 2138710, label: '游戏实机', source: 'Steam Official · Sifu 师父' },
  'ui-game-sanfu': { kind: 'steam', appid: 1880330, label: '游戏实机', source: 'Steam Official · Sanfu 三伏' },
  'ui-game-gorogoa': { kind: 'steam', appid: 557600, label: '游戏实机', source: 'Steam Official · Gorogoa' },
  'ui-game-obra-dinn': { kind: 'steam', appid: 653530, label: '游戏实机', source: 'Steam Official · Return of the Obra Dinn' },
  'ui-game-ace-attorney': { kind: 'steam', appid: 787480, label: '游戏实机', source: 'Steam Official · Phoenix Wright: Ace Attorney Trilogy' },
  'ui-game-13-sentinels': { kind: 'wiki', preferCommons: true, commons: ['Japanese high school sunset golden clouds', 'Tokyo sunset silhouette evening'], en: '13_Sentinels:_Aegis_Rim', label: '艺术参考', source: 'Wikimedia Commons · 黄金夕阳参考' },

  // --- 34 网站与产品设计 (Live Chrome Official Captures + Hardware Wikimedia) ---
  'ui-web-apple-keynote': { kind: 'web', url: 'https://www.apple.com/', label: '官网实拍', source: 'Official Website · apple.com' },
  'ui-web-apple-visionos': { kind: 'web', url: 'https://www.apple.com/apple-vision-pro/', label: '官网实拍', source: 'Official Website · apple.com/vision-pro' },
  'ui-web-linear-dark': { kind: 'web', url: 'https://linear.app/', label: '官网实拍', source: 'Official Website · linear.app' },
  'ui-web-vercel-geist': { kind: 'web', url: 'https://vercel.com/', label: '官网实拍', source: 'Official Website · vercel.com' },
  'ui-web-stripe-mesh': { kind: 'web', url: 'https://stripe.com/', label: '官网实拍', source: 'Official Website · stripe.com' },
  'ui-web-raycast-gray': { kind: 'web', url: 'https://www.raycast.com/', label: '官网实拍', source: 'Official Website · raycast.com' },
  'ui-web-arc-browser': { kind: 'web', url: 'https://arc.net/', label: '官网实拍', source: 'Official Website · arc.net' },
  'ui-web-notion-warm': { kind: 'web', url: 'https://www.notion.so/product', label: '官网实拍', source: 'Official Website · notion.so' },
  'ui-web-figma-canvas': { kind: 'web', url: 'https://www.figma.com/', label: '官网实拍', source: 'Official Website · figma.com' },
  'ui-web-teenage-eng': { kind: 'web', url: 'https://teenage.engineering/', label: '官网实拍', source: 'Official Website · teenage.engineering', fallbackWiki: { commons: 'Teenage Engineering OP-1 synthesizer' } },
  'ui-web-nothing-os': { kind: 'web', url: 'https://nothing.tech/', label: '官网实拍', source: 'Official Website · nothing.tech', fallbackWiki: { commons: ['Nothing Phone', 'dot matrix LED display'] } },
  'ui-web-framer': { kind: 'web', url: 'https://www.framer.com/', label: '官网实拍', source: 'Official Website · framer.com' },
  'ui-web-bloomberg': { kind: 'wiki', commons: 'Bloomberg Terminal financial data screen', en: 'Bloomberg_Terminal', label: '产品实拍', source: 'Wikimedia Commons · Bloomberg Terminal' },
  'ui-web-pentagram': { kind: 'web', url: 'https://www.pentagram.com/', label: '官网实拍', source: 'Official Website · pentagram.com' },
  'ui-web-monocle': { kind: 'web', url: 'https://monocle.com/', label: '官网实拍', source: 'Official Website · monocle.com' },
  'ui-web-spotify-wrapped': { kind: 'web', url: 'https://newsroom.spotify.com/', label: '官网实拍', source: 'Official Website · spotify.com' },
  'ui-web-airbnb': { kind: 'web', url: 'https://www.airbnb.com/', label: '官网实拍', source: 'Official Website · airbnb.com' },
  'ui-web-wise': { kind: 'web', url: 'https://wise.com/', label: '官网实拍', source: 'Official Website · wise.com' },
  'ui-web-discord': { kind: 'web', url: 'https://discord.com/', label: '官网实拍', source: 'Official Website · discord.com' },
  'ui-web-github': { kind: 'web', url: 'https://github.com/', label: '官网实拍', source: 'Official Website · github.com' },
  'ui-web-palantir': { kind: 'web', url: 'https://www.palantir.com/', label: '官网实拍', source: 'Official Website · palantir.com' },
  'ui-web-polestar-nordic': { kind: 'web', url: 'https://www.polestar.com/us/', label: '官网实拍', source: 'Official Website · polestar.com' },
  'ui-web-lusion-webgl': { kind: 'web', url: 'https://lusion.co/', label: '官网实拍', source: 'Official Website · lusion.co' },
  'ui-web-readcv': { kind: 'web', url: 'https://read.cv/', label: '官网实拍', source: 'Official Website · read.cv', fallbackWiki: { commons: ['Swiss book editorial typography', 'Minimalist magazine layout'] } },
  'ui-web-gumroad': { kind: 'web', url: 'https://gumroad.com/', label: '官网实拍', source: 'Official Website · gumroad.com' },
  'ui-web-koto-brand': { kind: 'web', url: 'https://koto.studio/', label: '官网实拍', source: 'Official Website · koto.studio' },
  'ui-web-dieter-rams': { kind: 'wiki', commons: 'Braun T3 Dieter Rams pocket radio industrial design', en: 'Dieter_Rams', label: '工艺实物', source: 'Wikimedia Commons · Braun 工业设计' },
  'ui-web-aesop': { kind: 'web', url: 'https://www.aesop.com/us/', label: '官网实拍', source: 'Official Website · aesop.com', fallbackWiki: { commons: ['Aesop shop', 'amber apothecary bottle minimalist'] } },
  'ui-web-leica': { kind: 'web', url: 'https://leica-camera.com/en-US', label: '官网实拍', source: 'Official Website · leica-camera.com', fallbackWiki: { commons: ['Leica M', 'Leica camera'] } },
  'ui-web-muji': { kind: 'web', url: 'https://www.muji.com/us/', label: '官网实拍', source: 'Official Website · muji.com', fallbackWiki: { commons: ['MUJI store', 'Japanese minimalist wood interior'] } },
  'ui-web-macos-classic': { kind: 'wiki', commons: 'Mac OS 9 desktop screenshot Platinum', en: 'Mac_OS_9', label: '产品实拍', source: 'Wikimedia Commons · Mac OS 9' },
  'ui-web-windows95': { kind: 'wiki', commons: 'Windows 95 desktop screenshot classic', en: 'Windows_95', label: '产品实拍', source: 'Wikimedia Commons · Windows 95' },
  'ui-web-shadcn-neutral': { kind: 'web', url: 'https://ui.shadcn.com/', label: '官网实拍', source: 'Official Website · ui.shadcn.com' },
  'ui-web-tweakcn-claude': { kind: 'web', url: 'https://tweakcn.com/', label: '官网实拍', source: 'Official Website · tweakcn.com' },

  // --- 33 艺术品与流派设计 (Wikimedia Museum Artifacts & Architecture) ---
  'ui-craft-bauhaus': { kind: 'wiki', en: 'Bauhaus_Dessau', commons: 'Bauhaus Dessau building facade typography', label: '艺术实拍', source: 'Wikimedia Commons · 德绍包豪斯' },
  'ui-craft-art-deco': { kind: 'wiki', preferCommons: true, commons: ['Chrysler Building', 'Art Deco architecture'], en: 'Art_Deco', label: '艺术实拍', source: 'Wikimedia Commons · Art Deco' },
  'ui-craft-art-nouveau': { kind: 'wiki', en: 'Art_Nouveau', commons: 'Paris Metro Art Nouveau Hector Guimard arch', label: '艺术实拍', source: 'Wikimedia Commons · 巴黎新艺术' },
  'ui-craft-swiss-typo': { kind: 'wiki', en: 'International_Typographic_Style', commons: 'Josef Muller-Brockmann Swiss typography poster', label: '艺术实拍', source: 'Wikimedia Commons · 瑞士国际排版' },
  'ui-craft-memphis': { kind: 'wiki', en: 'Memphis_Group', commons: 'Memphis Group Ettore Sottsass Carlton bookcase', label: '工艺实物', source: 'Wikimedia Commons · 孟菲斯设计' },
  'ui-craft-wabisabi': { kind: 'wiki', en: 'Ryōan-ji', commons: 'Ryoanji Kyoto zen rock garden wabi sabi', label: '艺术实拍', source: 'Wikimedia Commons · 京都龙安寺' },
  'ui-craft-yonglegong-mural': { kind: 'wiki', commons: 'Yongle Palace mural Daoist painting Chaoyuantu', zh: '永乐宫', en: 'Yongle_Palace', label: '原画真迹', source: 'Wikimedia Commons · 永乐宫壁画' },
  'ui-craft-forbidden-city': { kind: 'wiki', commons: 'Forbidden City red wall golden roof Beijing Hall of Supreme Harmony', en: 'Forbidden_City', label: '工艺实物', source: 'Wikimedia Commons · 故宫紫禁城' },
  'ui-craft-cloisonne-enamel': { kind: 'wiki', commons: 'Chinese cloisonne enamel vase Ming blue gold', en: 'Cloisonné', label: '工艺实物', source: 'Wikimedia Commons · 景泰蓝非遗' },
  'ui-craft-song-celadon': { kind: 'wiki', commons: 'Song dynasty Ru ware celadon bowl porcelain', en: 'Ru_ware', label: '工艺实物', source: 'Wikimedia Commons · 北宋汝窑天青' },
  'ui-craft-dunhuang-gold': { kind: 'wiki', commons: 'Mogao Caves Dunhuang mural flying apsaras', en: 'Mogao_Caves', label: '原画真迹', source: 'Wikimedia Commons · 敦煌莫高窟' },
  'ui-craft-blue-porcelain': { kind: 'wiki', commons: 'Ming dynasty blue and white porcelain vase dragon', en: 'Blue_and_white_porcelain', label: '工艺实物', source: 'Wikimedia Commons · 明清青花瓷' },
  'ui-craft-lacquer-pearl': { kind: 'wiki', commons: 'Chinese black lacquerware mother of pearl inlay box', en: 'Lacquerware', label: '工艺实物', source: 'Wikimedia Commons · 黑漆螺钿非遗' },
  'ui-craft-risograph': { kind: 'wiki', commons: 'Risograph print vibrant pink blue halftone', en: 'Risograph', label: '工艺实物', source: 'Wikimedia Commons · Risograph 孔版' },
  'ui-craft-zine-collage': { kind: 'wiki', commons: 'punk zine paper collage print exhibition', en: 'Zine', label: '艺术实拍', source: 'Wikimedia Commons · 独立拼贴 Zine' },
  'ui-craft-acid-chrome': { kind: 'wiki', preferCommons: true, commons: ['Guggenheim Museum Bilbao titanium', 'metallic liquid chrome reflection'], en: 'Guggenheim_Museum_Bilbao', label: '艺术实拍', source: 'Wikimedia Commons · 液态金属艺术' },
  'ui-craft-y2k-bubble': { kind: 'wiki', commons: 'iMac G3 translucent colorful plastic Y2K 1999', en: 'IMac_G3', label: '工艺实物', source: 'Wikimedia Commons · Y2K 千禧美学' },
  'ui-craft-vaporwave': { kind: 'wiki', commons: 'neon sunset retro grid synthwave Miami pink', en: 'Synthwave', label: '艺术参考', source: 'Wikimedia Commons · Synthwave' },
  'ui-craft-brutalist-concrete': { kind: 'wiki', en: 'Brutalist_architecture', commons: 'Barbican Estate London brutalist concrete architecture', label: '艺术实拍', source: 'Wikimedia Commons · 野兽派建筑' },
  'ui-craft-zaha-fluid': { kind: 'wiki', en: 'Heydar_Aliyev_Center', commons: 'Heydar Aliyev Center Zaha Hadid white fluid architecture', label: '艺术实拍', source: 'Wikimedia Commons · 扎哈流体建筑' },
  'ui-craft-tadao-ando': { kind: 'wiki', en: 'Church_of_the_Light', commons: 'Tadao Ando concrete architecture light shadow', label: '艺术实拍', source: 'Wikimedia Commons · 安藤忠雄清水模' },
  'ui-craft-barragan-pink': { kind: 'wiki', en: 'Luis_Barragán_House_and_Studio', commons: 'Luis Barragan pink wall architecture Mexico', label: '艺术实拍', source: 'Wikimedia Commons · 巴拉干建筑' },
  'ui-craft-kodak-portra': { kind: 'wiki', commons: 'Kodak Portra 400 analog film photography warm golden hour', en: 'Kodak_Portra', label: '艺术实拍', source: 'Wikimedia Commons · 柯达胶片实拍' },
  'ui-craft-wongkarwai': { kind: 'wiki', preferCommons: true, commons: ['Hong Kong neon night', 'Kowloon neon signs night'], label: '艺术实拍', source: 'Wikimedia Commons · 香港霓虹夜景' },
  'ui-craft-wes-anderson': { kind: 'wiki', preferCommons: true, commons: ['Grandhotel Pupp Karlovy Vary', 'pastel symmetrical facade architecture'], label: '艺术实拍', source: 'Wikimedia Commons · 对称粉彩建筑' },
  'ui-craft-kurosawa-bw': { kind: 'wiki', en: 'Seven_Samurai', commons: 'dramatic black and white rain Japanese temple cinema', label: '艺术实拍', source: 'Wikimedia Commons · 银盐黑白电影' },
  'ui-craft-museum-wayfinding': { kind: 'wiki', preferCommons: true, commons: ['Museum of Modern Art gallery interior', 'Kunsthaus Bregenz interior'], label: '艺术实拍', source: 'Wikimedia Commons · 美术馆导视' },
  'ui-craft-ancient-book': { kind: 'wiki', commons: 'Chinese Song dynasty woodblock printed book page', en: 'Woodblock_printing', label: '工艺实物', source: 'Wikimedia Commons · 古籍线装刻本' },
  'ui-craft-swiss-watch': { kind: 'wiki', commons: 'Swiss mechanical tourbillon watch movement macro steel', en: 'Tourbillon', label: '工艺实物', source: 'Wikimedia Commons · 瑞士机械制表' },
  'ui-craft-gothic-glass': { kind: 'wiki', en: 'Sainte-Chapelle', commons: 'Sainte Chapelle Paris stained glass rose window', label: '艺术实拍', source: 'Wikimedia Commons · 巴黎圣礼拜堂' },
  'ui-craft-origami-lowpoly': { kind: 'wiki', commons: 'geometric white paper origami tessellation light shadow', en: 'Origami', label: '工艺实物', source: 'Wikimedia Commons · 几何折纸光影' },
  'ui-craft-cyanotype': { kind: 'wiki', en: 'Cyanotype', commons: 'Anna Atkins cyanotype Prussian blue botanical print', label: '原画真迹', source: 'Wikimedia Commons · 1842 蓝晒法公版' },
  'ui-craft-woodcut-print': { kind: 'wiki', commons: 'woodcut printmaking black and white carving engraving', en: 'Woodcut', label: '原画真迹', source: 'Wikimedia Commons · 木刻版画公版' },

  // --- 12 经典视觉皮肤 (Best Benchmark Web / Historical UI Visuals) ---
  'ui-apple-minimal': { kind: 'web', url: 'https://www.apple.com/mac/', label: '官网实拍', source: 'Official Website · apple.com/mac' },
  'ui-swiss-bento': { kind: 'web', url: 'https://bentogrids.com/', label: '官网实拍', source: 'Official Website · bentogrids.com' },
  'ui-pixel-arcade': { kind: 'wiki', preferCommons: true, commons: ['Arcade cabinet', 'Video arcade'], en: 'Arcade_video_game', label: '工艺实物', source: 'Wikimedia Commons · 复古街机' },
  'ui-pixel-mac': { kind: 'wiki', commons: 'Macintosh 128K System 1 desktop screenshot', en: 'System_1', label: '产品实拍', source: 'Wikimedia Commons · Classic Mac 1984' },
  'ui-linear-aurora': { kind: 'web', url: 'https://magicui.design/', label: '官网实拍', source: 'Official Website · magicui.design' },
  'ui-vercel-mono': { kind: 'web', url: 'https://nextjs.org/', label: '官网实拍', source: 'Official Website · nextjs.org' },
  'ui-neobrutalism': { kind: 'web', url: 'https://www.neobrutalism.dev/', label: '官网实拍', source: 'Official Website · neobrutalism.dev' },
  'ui-editorial-paper': { kind: 'web', url: 'https://www.are.na/', label: '官网实拍', source: 'Official Website · are.na' },
  'ui-black-gold': { kind: 'web', url: 'https://tremor.so/', label: '官网实拍', source: 'Official Website · tremor.so' },
  'ui-cyber-hud': { kind: 'web', url: 'https://reactbits.dev/', label: '官网实拍', source: 'Official Website · reactbits.dev' },
  'ui-raycast-obsidian': { kind: 'web', url: 'https://www.raycast.com/pro', label: '官网实拍', source: 'Official Website · raycast.com/pro' },
  'ui-dopamine-pop': { kind: 'web', url: 'https://www.heroui.com/', label: '官网实拍', source: 'Official Website · heroui.com' },
};

// ===================== UTILITIES =====================
function execFileAsync(bin, args, opts = {}) {
  return new Promise((resolve, reject) => {
    execFile(bin, args, { timeout: 25000, ...opts }, (err, stdout, stderr) => {
      if (err) reject(new Error(stderr || err.message));
      else resolve(stdout);
    });
  });
}

async function fetchWithTimeout(url, headers = {}, timeoutMs = 14000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: { 'User-Agent': UA, ...headers },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function isValidJpegFile(filePath) {
  try {
    const st = fs.statSync(filePath);
    if (st.size < 8192) return false;
    const fd = fs.openSync(filePath, 'r');
    const hdr = Buffer.alloc(3);
    fs.readSync(fd, hdr, 0, 3, 0);
    fs.closeSync(fd);
    return hdr[0] === 0xff && hdr[1] === 0xd8 && hdr[2] === 0xff;
  } catch {
    return false;
  }
}

async function getImageDims(filePath) {
  const out = await execFileAsync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', filePath]);
  const w = Number((out.match(/pixelWidth:\s*(\d+)/) || [])[1] || 0);
  const h = Number((out.match(/pixelHeight:\s*(\d+)/) || [])[1] || 0);
  return { w, h };
}

/**
 * Normalizes any downloaded image into crisp JPEG at `destPath`:
 * - Ultra-wide scrolls (w/h > 2.4): keeps height >= 480px (capped at 1680px center-crop width so
 *   both cards AND `artwork-scroll-canvas` look razor-sharp without multi-MB bloat!).
 * - Tall hanging scrolls (h/w > 2.2): resizes width to 640px (capped height <= 1280px).
 * - Standard images: resizes width to 720px (or max side 800px), JPEG quality 82.
 */
async function normalizeToJpeg(srcPath, destPath) {
  const { w, h } = await getImageDims(srcPath);
  if (w < 180 || h < 120) {
    throw new Error(`Image too small (${w}x${h})`);
  }
  const tmpOut = path.join(TMP_DIR, `norm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.jpg`);
  const ratio = w / h;

  if (ratio > 2.4) {
    // Wide handscroll (e.g. 千里江山图 / 清明上河图): preserve crisp vertical detail (>= 460px)!
    const targetH = Math.min(h, 520);
    await execFileAsync('sips', ['--resampleHeight', String(targetH), '-s', 'format', 'jpeg', '-s', 'formatOptions', '82', srcPath, '--out', tmpOut]);
    const after = await getImageDims(tmpOut);
    if (after.w > 1680) {
      // Center-crop cleanly to 1680 x targetH so it's gorgeous for both card & horizontal scroll!
      await execFileAsync('sips', ['-c', String(after.h), '1680', tmpOut, '--out', tmpOut]);
    }
  } else if (ratio < 0.45) {
    // Tall hanging scroll (e.g. 溪山行旅图 / 早春图): preserve crisp horizontal detail
    const targetW = Math.min(w, 640);
    await execFileAsync('sips', ['--resampleWidth', String(targetW), '-s', 'format', 'jpeg', '-s', 'formatOptions', '82', srcPath, '--out', tmpOut]);
  } else {
    const targetMax = Math.min(Math.max(w, h), 820);
    if (w >= h && w > 760) {
      await execFileAsync('sips', ['--resampleWidth', '760', '-s', 'format', 'jpeg', '-s', 'formatOptions', '82', srcPath, '--out', tmpOut]);
    } else if (h > w && h > 820) {
      await execFileAsync('sips', ['-Z', String(targetMax), '-s', 'format', 'jpeg', '-s', 'formatOptions', '82', srcPath, '--out', tmpOut]);
    } else {
      await execFileAsync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', srcPath, '--out', tmpOut]);
    }
  }

  if (!isValidJpegFile(tmpOut)) {
    try { fs.unlinkSync(tmpOut); } catch {}
    throw new Error('Normalized JPEG failed validation (< 8KB or invalid header)');
  }
  const finalDims = await getImageDims(tmpOut);
  if (finalDims.w < 200 || finalDims.h < 140) {
    try { fs.unlinkSync(tmpOut); } catch {}
    throw new Error(`Final dims too small (${finalDims.w}x${finalDims.h})`);
  }
  // Reject near-blank monochrome images (tiny bytes per pixel < 0.028)
  const size = fs.statSync(tmpOut).size;
  const bpp = size / (finalDims.w * finalDims.h);
  if (bpp < 0.025 && size < 14000) {
    try { fs.unlinkSync(tmpOut); } catch {}
    throw new Error(`Image appears blank/monochrome (${size}B, bpp=${bpp.toFixed(4)})`);
  }

  fs.renameSync(tmpOut, destPath);
  return { width: finalDims.w, height: finalDims.h, bytes: size };
}

async function downloadUrlToTemp(url, extHint = '.jpg') {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetchWithTimeout(url, { Accept: 'image/*,*/*;q=0.8' }, 18000);
    if (res.status === 429 || res.status === 503) {
      await sleep(1200 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html') || ct.includes('svg')) {
      throw new Error(`Unexpected content-type ${ct}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 4096) throw new Error(`Downloaded buffer too small (${buf.length}B)`);
    const tmpFile = path.join(TMP_DIR, `dl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}${extHint}`);
    fs.writeFileSync(tmpFile, buf);
    return tmpFile;
  }
  throw new Error(`Retries exhausted for ${url}`);
}

// ===================== SOURCE 1: WIKIPEDIA / WIKIMEDIA COMMONS =====================
const BAD_COMMONS_TITLE_RE = /\.(svg|pdf|ogg|ogv|webm|djvu|tif|tiff)$/i;
const BAD_COMMONS_KW_RE = /(logo|icon|flag_of|coat_of_arms|signature|autograph|grave|tomb|plaque|bust_of|statue_of|map_of|diagram|chart|stamp|postage|coin|banknote)/i;

async function fetchWikiSummaryImage(lang, title) {
  if (!title) return null;
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(decodeURIComponent(title))}`;
  const res = await fetchWithTimeout(url, { Accept: 'application/json' }, 10000);
  if (!res.ok) return null;
  const json = await res.json();
  const candidates = [];
  const origW = Number(json.originalimage?.width || 0);
  const origH = Number(json.originalimage?.height || 0);
  const isUltraWide = origW > 0 && origH > 0 && origW / origH > 3.5;

  if (isUltraWide && json.thumbnail?.source) {
    // Request a wide enough thumbnail so vertical height stays >= 360px on wide handscrolls!
    const desiredW = Math.min(origW || 2800, Math.max(1600, Math.round((420 * origW) / Math.max(1, origH))));
    candidates.push(json.thumbnail.source.replace(/\/\d+px-/, `/${Math.min(desiredW, 3200)}px-`));
  }
  if (json.thumbnail?.source) {
    const highThumb = json.thumbnail.source.replace(/\/\d+px-/, '/960px-');
    candidates.push(highThumb, json.thumbnail.source);
  }
  if (json.originalimage?.source && !BAD_COMMONS_TITLE_RE.test(json.originalimage.source)) {
    candidates.push(json.originalimage.source);
  }
  for (const imgUrl of candidates) {
    if (BAD_COMMONS_TITLE_RE.test(imgUrl)) continue;
    try {
      const tmp = await downloadUrlToTemp(imgUrl, '.jpg');
      const dims = await getImageDims(tmp);
      if (dims.w >= 200 && dims.h >= 130) return tmp;
      try { fs.unlinkSync(tmp); } catch {}
    } catch {}
  }
  return null;
}

async function fetchCommonsSearchImage(queryOrList) {
  const queries = Array.isArray(queryOrList) ? queryOrList : [queryOrList];
  for (const query of queries) {
    if (!query) continue;
    const apiUrl =
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=10` +
      `&gsrsearch=${encodeURIComponent(query)}&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1600&format=json&origin=*`;
    let res;
    try {
      res = await fetchWithTimeout(apiUrl, { Accept: 'application/json' }, 12000);
    } catch {
      continue;
    }
    if (!res.ok) continue;
    const json = await res.json();
    const pages = Object.values(json?.query?.pages || {});
    if (!pages.length) continue;

    // Score results: prefer good landscape/artwork aspect ratio JPEGs, reject diagrams/icons/portraits
    const ranked = pages
      .map((p) => {
        const info = p.imageinfo?.[0];
        if (!info) return null;
        const mime = String(info.mime || '');
        if (!/^image\/(jpeg|png|webp)$/i.test(mime)) return null;
        const title = String(p.title || '');
        if (BAD_COMMONS_TITLE_RE.test(title) || BAD_COMMONS_KW_RE.test(title)) return null;
        const w = Number(info.width || 0);
        const h = Number(info.height || 0);
        if (w < 300 || h < 180) return null;
        let score = 100 - Number(p.index || 0) * 5;
        const ratio = w / h;
        if (ratio >= 0.65 && ratio <= 2.4) score += 28;
        else if (ratio > 2.4 && ratio <= 6.0) score += 12;
        else if (ratio > 12) score -= 25;
        if (/detail|painting|scroll|screen|mural|fresco|woodblock|print|section|part/i.test(title)) score += 18;
        if (/portrait|photo_of|photograph_of/i.test(title) && !/museum|interior|store|architecture|wall|garden|shop/i.test(query)) score -= 20;
        // For ultra-wide scrolls, scale thumburl width up so height stays crisp
        let thumbUrl = info.thumburl || info.url;
        if (ratio > 4 && thumbUrl && /\/\d+px-/.test(thumbUrl)) {
          const wideW = Math.min(w, Math.min(3200, Math.round(420 * ratio)));
          thumbUrl = thumbUrl.replace(/\/\d+px-/, `/${wideW}px-`);
        }
        return { title, url: thumbUrl, fallbackUrl: info.url, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);

    for (const cand of ranked.slice(0, 4)) {
      for (const u of [cand.url, cand.fallbackUrl]) {
        if (!u) continue;
        try {
          const tmp = await downloadUrlToTemp(u, '.jpg');
          const dims = await getImageDims(tmp);
          if (dims.w >= 200 && dims.h >= 130) return tmp;
          try { fs.unlinkSync(tmp); } catch {}
        } catch {}
      }
    }
  }
  return null;
}

async function resolveWikiSource(spec) {
  const order = spec.preferCommons ? ['commons', 'zh', 'en'] : ['en', 'zh', 'commons'];
  for (const step of order) {
    if (step === 'en' && spec.en) {
      const tmp = await fetchWikiSummaryImage('en', spec.en);
      if (tmp) return tmp;
    } else if (step === 'zh' && spec.zh) {
      const tmp = await fetchWikiSummaryImage('zh', spec.zh);
      if (tmp) return tmp;
    } else if (step === 'commons' && spec.commons) {
      const tmp = await fetchCommonsSearchImage(spec.commons);
      if (tmp) return tmp;
    }
  }
  return null;
}

// ===================== SOURCE 2: STEAM PUBLIC API =====================
async function resolveSteamSource(spec) {
  const url = `https://store.steampowered.com/api/appdetails?appids=${spec.appid}&l=english`;
  const res = await fetchWithTimeout(url, { Accept: 'application/json' }, 12000);
  if (!res.ok) return null;
  const json = await res.json();
  const data = json?.[String(spec.appid)]?.data;
  if (!data) return null;

  // Prefer actual HD in-game screenshot (screenshots[0] or [1]), fallback to header_image
  const urls = [];
  if (Array.isArray(data.screenshots)) {
    for (const s of data.screenshots.slice(0, 3)) {
      if (s.path_thumbnail) urls.push(s.path_thumbnail);
      if (s.path_full) urls.push(s.path_full);
    }
  }
  if (data.header_image) urls.push(data.header_image);

  for (const imgUrl of urls) {
    try {
      const tmp = await downloadUrlToTemp(imgUrl, '.jpg');
      return tmp;
    } catch {}
  }
  return null;
}

// ===================== SOURCE 3: CLEAN HEADLESS CHROME (ZERO BYPASS!) =====================
const CHALLENGE_RE = /(just a moment|checking your browser|verify you are human|attention required|cloudflare|turnstile|hcaptcha|recaptcha|access denied|403 forbidden|enable javascript and cookies|bot protection|perimeterx|datadome|security check)/i;

async function captureWebsitesBatch(webJobs) {
  if (!webJobs.length || !fs.existsSync(CHROME_BIN)) return new Map();
  const require = createRequire(path.join(WORKSPACE_DIR, 'studio-core', 'package.json'));
  const puppeteer = require('puppeteer-core');
  const results = new Map();

  const browser = await puppeteer.launch({
    executablePath: CHROME_BIN,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--window-size=1280,800'],
  });

  try {
    // Process cleanly 3 tabs at a time
    const CONCURRENCY = 3;
    let cursor = 0;
    const workers = Array.from({ length: CONCURRENCY }, async () => {
      while (cursor < webJobs.length) {
        const job = webJobs[cursor++];
        const page = await browser.newPage();
        try {
          await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
          await page.setUserAgent(
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
          );
          const resp = await page.goto(job.spec.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
          const status = resp ? resp.status() : 0;
          if (status >= 400 || status === 0) {
            throw new Error(`HTTP ${status} — skipped cleanly`);
          }
          await sleep(2600);

          // STRICT anti-bot / CAPTCHA / blank-page gate — NEVER bypass, immediately skip!
          const check = await page.evaluate(() => {
            const title = document.title || '';
            const bodyText = (document.body?.innerText || '').slice(0, 1200);
            const hasCaptchaIframe = Boolean(
              document.querySelector('iframe[src*="captcha"], iframe[src*="turnstile"], iframe[src*="challenge"], #cf-challenge-running, .cf-turnstile')
            );
            const textLen = bodyText.trim().length;
            const imgCount = document.querySelectorAll('img, svg, canvas, video').length;
            return { title, bodyText, hasCaptchaIframe, textLen, imgCount };
          });

          if (check.hasCaptchaIframe || CHALLENGE_RE.test(check.title) || CHALLENGE_RE.test(check.bodyText)) {
            throw new Error(`Gated/CAPTCHA detected ("${check.title.slice(0, 40)}") — skipped cleanly`);
          }
          if (check.textLen < 12 && check.imgCount < 2) {
            throw new Error('Blank/empty page — skipped cleanly');
          }

          const tmpShot = path.join(TMP_DIR, `web-${job.id}.jpg`);
          await page.screenshot({ path: tmpShot, type: 'jpeg', quality: 86 });
          const meta = await normalizeToJpeg(tmpShot, job.destPath);
          try { fs.unlinkSync(tmpShot); } catch {}
          results.set(job.id, { ok: true, ...meta, label: job.spec.label, source: job.spec.source });
        } catch (err) {
          results.set(job.id, { ok: false, error: err.message });
        } finally {
          try { await page.close(); } catch {}
        }
      }
    });
    await Promise.all(workers);
  } finally {
    await browser.close();
  }
  return results;
}

// ===================== MAIN ORCHESTRATOR =====================
async function main() {
  const t0 = Date.now();
  const data = JSON.parse(fs.readFileSync(UI_STYLES_PATH, 'utf8'));
  const items = data.items || [];

  const wikiJobs = [];
  const steamJobs = [];
  const webJobs = [];
  const existingOk = new Set();

  for (const item of items) {
    const destPath = path.join(PREVIEWS_DIR, `${item.id}.jpg`);
    if (ONLY_MISSING && isValidJpegFile(destPath)) {
      existingOk.add(item.id);
      continue;
    }
    const spec = SOURCES[item.id];
    if (!spec) continue;
    if (spec.kind === 'steam') steamJobs.push({ id: item.id, destPath, spec });
    else if (spec.kind === 'web') webJobs.push({ id: item.id, destPath, spec });
    else wikiJobs.push({ id: item.id, destPath, spec });
  }

  console.log(
    `Fetching real style previews (${items.length} total | already valid: ${existingOk.size} | ` +
      `wiki: ${wikiJobs.length}, steam: ${steamJobs.length}, web: ${webJobs.length})...`
  );

  let okCount = existingOk.size;
  let failList = [];

  // 1. Run Steam jobs (fast, reliable, concurrency 4)
  async function runPool(jobs, concurrency, handler, delayMs = 120) {
    let idx = 0;
    const workers = Array.from({ length: concurrency }, async () => {
      while (idx < jobs.length) {
        const job = jobs[idx++];
        try {
          const tmp = await handler(job.spec);
          if (!tmp) throw new Error('No candidate image returned');
          const meta = await normalizeToJpeg(tmp, job.destPath);
          try { fs.unlinkSync(tmp); } catch {}
          okCount++;
          process.stdout.write(`  ✓ ${job.id} (${meta.width}x${meta.height}, ${(meta.bytes / 1024).toFixed(0)}KB)\n`);
        } catch (err) {
          failList.push({ id: job.id, kind: job.spec.kind, err: err.message });
          process.stdout.write(`  ✗ ${job.id} [${job.spec.kind}]: ${err.message}\n`);
        }
        if (delayMs > 0) await sleep(delayMs);
      }
    });
    await Promise.all(workers);
  }

  console.log('\n--- Phase A: Steam Official Game Screenshots ---');
  await runPool(steamJobs, 4, resolveSteamSource, 120);

  console.log('\n--- Phase B: Wikimedia Commons & Wikipedia Museum Scans ---');
  await runPool(wikiJobs, 4, resolveWikiSource, 220);

  console.log('\n--- Phase C: Clean Public Website Captures (Zero CAPTCHA Bypass) ---');
  const webResults = await captureWebsitesBatch(webJobs);
  const webFallbacks = [];
  for (const job of webJobs) {
    const r = webResults.get(job.id);
    if (r?.ok) {
      okCount++;
      process.stdout.write(`  ✓ ${job.id} (${r.width}x${r.height}, ${(r.bytes / 1024).toFixed(0)}KB)\n`);
    } else if (job.spec.fallbackWiki) {
      process.stdout.write(`  ↷ ${job.id} web skipped (${r?.error}), trying Wikimedia fallback...\n`);
      webFallbacks.push({ id: job.id, destPath: job.destPath, spec: { kind: 'wiki', ...job.spec.fallbackWiki, label: '艺术参考', source: 'Wikimedia Commons' } });
    } else {
      failList.push({ id: job.id, kind: 'web', err: r?.error || 'failed' });
      process.stdout.write(`  ✗ ${job.id} [web]: ${r?.error}\n`);
    }
  }
  if (webFallbacks.length) {
    await runPool(webFallbacks, 3, resolveWikiSource, 200);
  }

  // Write verified `previewImageRel`, `previewImageLabel`, `previewImageSource` back into ui-styles.json
  let wiredCount = 0;
  let cnTradTotal = 0;
  let cnTradCovered = 0;
  for (const item of items) {
    const destPath = path.join(PREVIEWS_DIR, `${item.id}.jpg`);
    const isCn = (item.tags || []).includes('中国传统');
    if (isCn) cnTradTotal++;
    if (isValidJpegFile(destPath)) {
      const spec = SOURCES[item.id];
      item.previewImageRel = `style-previews/${item.id}.jpg`;
      item.previewImageLabel = spec?.label || item.previewImageLabel || '高清参考';
      item.previewImageSource = spec?.source || item.previewImageSource || 'Public Archive';
      wiredCount++;
      if (isCn) cnTradCovered++;
    } else {
      delete item.previewImageRel;
      delete item.previewImageLabel;
      delete item.previewImageSource;
    }
  }

  data.updatedAt = new Date().toISOString();
  const tmpJson = `${UI_STYLES_PATH}.tmp.${process.pid}`;
  fs.writeFileSync(tmpJson, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpJson, UI_STYLES_PATH);

  try { fs.rmSync(TMP_DIR, { recursive: true, force: true }); } catch {}

  const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(
    `\n=== Fetch Complete in ${elapsedSec}s ===\n` +
      `  Verified real images wired: ${wiredCount} / ${items.length}\n` +
      `  Chinese traditional coverage: ${cnTradCovered} / ${cnTradTotal}\n` +
      `  Skipped / failed: ${failList.length}`
  );
  if (failList.length > 0) {
    console.log('  Failed IDs:', failList.map((f) => `${f.id}(${f.err.slice(0, 35)})`).join(', '));
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  try { fs.rmSync(TMP_DIR, { recursive: true, force: true }); } catch {}
  process.exit(1);
});
