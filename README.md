# 年度特刊 · Annual Issue

> **用几分钟，把这一年装订成一册。**

给个人用的年度回顾网页生成器：填几个问题（或贴一段今年写过的文字），生成一份杂志感的「年度特刊」网页。可以一键导出 **1080 宽长图**发朋友圈，也可以下载**单文件 HTML** 发给朋友——离线双击就能看。

- 入口：**[index.html](index.html)**（单文件、零依赖、不登录）
- 在线版（GitHub Pages）：https://cangxia06109.github.io/annual-issue/
- 仓库：https://github.com/cangxia06109/annual-issue
- 版本：v1.2 · 2026-12-29（v1.1 加了 B站 / 网易云年报 截图·文字导入；v1.2 把 OCR 组件**全部内嵌**进 index.html，不用再开本地服务）
- 需求范围：[产品方案.md](产品方案.md)　｜　GitHub 调研：[调研-GitHub现成项目.md](调研-GitHub现成项目.md)

![样刊 · 纸刊](screenshots/sample-paper-full.png)

## 怎么用

1. 用 Chrome / Edge 双击打开 **index.html**（桌面、手机浏览器都可以；手机上可以用同局域网静态服务，或直接把这个文件发到手机）。
2. 点「开始制作」，按 7 章填：

   | 章 | 内容 | 必填 |
   |---|---|---|
   | 01 封面 | 称呼、年份、封面语 | 称呼 / 年份必填 |
   | 02 三个词 | 3 个年度关键词 + 可选注脚 | 至少 1 个词 |
   | 03 年度数字 | 数字 + 单位 + 它是什么（最多 4 组） | 至少 1 组 |
   | 04 高光时刻 | 月份 + 标题 + 一句话（最多 4 件） | 至少 1 件 |
   | 05 年度最爱 | 类别 + 名字 + 注脚（书 / 电影 / 歌 / 地方…） | 可跳过 |
   | 06 年度画面 | 最多 3 张照片 + 图注 | 可跳过 |
   | 07 写给明年 | 给明年的自己的一封信 | 可跳过 |

   - 桌面右侧有**实时封面预览**，边填边变。
   - 不想打字：点顶部「**贴文字找素材**」，把今年写过的日记/总结/朋友圈粘进来，本地规则挑出「像金句的句子 / 数字 / 关键词」，点一下填进草稿（不调用 AI，不联网）。
   - 草稿自动存在浏览器里（localStorage），关掉再回来还在。顶部「清空」可以从头开始。
3. 点最后一章的「生成年度特刊」，往下滚着读。底栏：

   | 按钮 | 作用 |
   |---|---|
   | **导出长图** | 生成 **1080 px 宽**的完整长图 PNG（按 1080 宽重新排版后渲染，不是截屏） |
   | **下载 HTML** | 下载单文件 HTML（内嵌全部 CSS / JS / 图片），发给朋友离线双击可看，带动效 |
   | **复制分享文案** | 按你的关键词 / 第一件高光生成一句分享文案，复制到剪贴板 |
   | **纸刊 / 夜航** | 两套主题随时切换，导出跟着当前主题走 |
   | **← 重新编辑** | 回到问卷继续改（样刊模式下是「用这份样稿开始」） |

4. 「先看一份样刊」会打开一份用虚构示例数据做好的成品（不写进草稿）。

## Android 版（APK）

- 文件：[年度特刊-v1.2.apk](年度特刊-v1.2.apk)（约 5.7 MB；minSdk 21 / target 34，包名 `com.cangxia.annualissue`，桌面图标红底「年」）
- 安装：把 APK 发到安卓手机点开安装（第一次要允许「安装未知来源应用」）。
- 界面和网页版同一份 index.html（WebView 壳在本机拦截 `https://appassets.local/index.html`，从 APK 的 assets 里读；页面不发起外部网络请求。manifest 声明 INTERNET 只是 WebView 加载拦截页所需）。
- 导出长图 / 下载 HTML：存到手机的 **下载/年度特刊/**（Android 10+ 走 MediaStore，不需要存储权限）；Android 9 及以下落在应用专属目录。
- 选照片 / 年报截图：走系统图片选择器，可多选。
- 已知：只做了编译、签名校验和桌面 JS 桥 mock 测试，**没有真机 / 模拟器实测**（这台电脑没设备、没有 emulator 镜像）。WebView 得比较新（SIMD wasm、DecompressionStream、Blob Worker）。
- 重新打 APK：`python build.py` → `powershell -ExecutionPolicy Bypass -File .\build_apk.ps1`。签名密钥在 `keystore/annual-issue.jks`（不进仓库，升级 APK 必须同一把）。

## 导入 B站 / 网易云 年度报告（v1.1 起；v1.2 已内嵌 OCR）

**入口在哪**
- 落地页主按钮下面一行：「已经有年报了？ 导入 B站年度报告 · 导入网易云年度报告」
- 编辑器顶部（章节圆点上方）：「有现成年报？ 导入 B站年报 / 导入网易云年报」

点进去会弹「导入年报素材」窗口：先选来源（B站 / 网易云），然后**截图或文字，二选一，也可以都用**：

1. **丢截图**：点「＋ 选择截图，或拖到这里」，最多 6 张，可一次选多张。
2. **或者贴文字**：把年报页面上能复制的文字直接贴进来。
3. 点 **提取素材**（选了截图会显示「识别截图并提取（N 张）」）。
   - 有截图时：先在浏览器里做 OCR，识别出的文字会**填进文字框**——可以顺手改错字，再点一次「提取素材」。
   - 然后给出候选：**年度数字 / 关键词 / 年度最爱 / 可用的句子**。
4. 点每条右边的 **加进数字 / ＋关键词 / 加进最爱 / 当封面语 / 当高光** 单条填进草稿；或点 **全部填入草稿**（数字、关键词、最爱三类一起填）。
   - 数字 → 第 3 章「年度数字」；关键词 → 第 2 章；年度UP主 / 年度歌手 / 年度歌曲 / 专辑 / 分区 / 视频 → 第 5 章「年度最爱」；句子 → 封面语或高光标题。
   - 各章有上限（数字 4 组、关键词 3 个、最爱 3 条、高光 4 件），满了会提示。

**截图识别已经内嵌在 index.html 里，直接就能用**：
- **不用开服务、不用装 Python、不用联网**，双击打开 index.html → 导入年报 → 选截图 → 识别截图并提取。
- v1.2 起，tesseract.js + wasm 核心 + 中英 fast 模型（约 10 MB）全部内联进 index.html；页面里现场拼成一个 Blob Worker 跑 OCR（file:// 页面不让 worker 用 importScripts 读 blob，所以核心和 worker 直接拼在一起创建）。
- 第一次识别要解码组件 + 解压模型，等几秒（实测 1 张合成年报图：建 worker ~0.3s、识别 ~0.4s + 解码/解压）；同一页面再识别会复用 worker，更快。
- 这些都只在本机浏览器里做，**没有任何网络请求**（连本机服务都不需要）。

**能认出什么（本地规则，不调用 AI）**
- 数字 + 单位：如 `320 小时`、`1234 个视频`、`5678 首歌曲`、`56 条弹幕`、`88 个`……并尽量从上下文推一个说明（不行就写「B站年度数字 / 网易云年度数字」，可在第 3 章改）。
- 年度字段：`年度UP主`、`年度歌手`、`年度歌曲`、`年度专辑`、`年度视频`、`最常看的分区` 等，名字会转成「年度最爱」。
- 关键词：显式的「年度关键词」+ 常见分区/曲风词（知识、游戏、民谣、深夜…）+ 重复出现的词。
- 句子：年报里像金句的行（8～70 字），可当封面语或高光标题。

**老实说**：OCR 用的是 tesseract.js 的 chi_sim+eng fast 模型，截图里的花字大数字/艺术字**可能认错**（比如 1234 认成 1?34），所以识别结果只是候选——先在文字框里改对，再点提取，再自己挑。它不会自动访问 B站 / 网易云，也不需要登录；「贴链接自动导入」做不了（数据要登录态，纯前端拿不到）。

## 隐私

- **完全不联网**：文案、照片、草稿、文字提炼、截图 OCR 全在本机；没有任何外部网络请求，连本机服务也不需要（OCR 组件和模型都内嵌在 index.html 里）。
- 照片上传后自动压到最长边 1280px、JPEG 0.78（4:3 显示裁切），以 dataURL 存 localStorage，最多 3 张。
- 截图 OCR 的图片只在本机内存里处理，不写入磁盘、不上传。
- 导出的 HTML / PNG 里只包含你自己填的内容；不包含草稿或其它数据。

## 数据模型（localStorage `annual-issue.draft.v1`）

```json
{
  "v": 1,
  "year": "2026",
  "name": "小鱼",
  "motto": "封面语",
  "keywords": [{"word": "重启", "note": "为什么是它"}],
  "numbers": [{"value": "12", "unit": "本", "label": "读完的书"}],
  "highlights": [{"month": "03", "title": "第一次……", "note": "当时的你"}],
  "favourites": [{"cat": "书", "name": "《…》", "note": "一句注脚"}],
  "photos": [{"data": "data:image/jpeg;base64,…", "caption": "那年那天"}],
  "letter": "写给明年的话",
  "theme": "paper"
}
```

## 文件结构

```
年终总结软件/
├── index.html            ← 成品：单文件应用（约 10 MB：含内嵌的 OCR 组件与中英模型）
├── build.py              ← 把 src/ + vendor/ 全部内联成 index.html；无依赖，python build.py
├── make_release.py       ← 打包：生成 发布/年度特刊-v1.2.zip（分享）与 源码包.zip
├── build_apk.ps1         ← 打 APK：aapt2 / javac / d8 / zipalign / apksigner，不用 Gradle
├── android/              ← WebView 壳：MainActivity.java、Manifest、图标（gen_icons.py）
├── keystore/             ← APK 签名密钥（不进仓库，别丢）
├── 年度特刊-v1.2.apk      ← Android 成品
├── src/
│   ├── shell.html        ← 应用外壳（落地页 / 编辑 / 报告 / 弹层）
│   ├── app.css           ← 落地页 + 问卷 + 工具栏样式
│   ├── report.css        ← 报告页样式（屏幕 / 导出长图 / 导出 HTML 共用）
│   ├── app.js            ← 应用逻辑（草稿、步骤、校验、导出、贴文字提炼）
│   ├── report.js         ← 报告渲染 + 滚动动效（initReport 会被序列化进导出 HTML）
│   └── noise.b64         ← 纸张颗粒噪点 PNG 的 base64
├── vendor/
│   ├── html-to-image.js  ← 导出长图用的 MIT 库（v1.11.13，内联）
│   └── tesseract/        ← 截图 OCR 源文件（约 7.4 MB）：tesseract.js 7 + core + 中英 fast 模型；构建时全部 base64 内嵌进 index.html
├── tests/                ← Playwright + Edge 的实测脚本
├── screenshots/          ← 实测截图 / 导出预览
├── 产品方案.md
├── 调研-GitHub现成项目.md
└── .tmp/                 ← 测试产生的临时文件（导出件、测试图）
```

### 改代码 / 重新打包

改 `src/` 下的文件后：

```powershell
python build.py
```

`index.html` 是产物，不要直接改它（会被下次 build 覆盖）。

### 跑实测

测试用 Playwright 驱动本机 Edge，装在项目内的 `.pylibs`（不进仓库；没装就 `python -m pip install --target .pylibs playwright`）。需要把 `TEMP`/`TMP` 指到能写的目录，否则 Playwright 起临时目录可能 EPERM：

```powershell
$env:TEMP='E:\H.D.D\年终总结软件\.tmp\pwtmp'; $env:TMP=$env:TEMP
python tests\e2e_flow.py        # 桌面全流程：贴文字→7章→生成→HTML/PNG导出→离线打开
python tests\mobile_flow.py     # 390px 手机：落地页 / 样刊 / 问卷 / 报告
python tests\edge_cases.py      # 草稿持久化 / 校验 / 行增删 / 夜航导出 / 无外链检查
python tests\edit_roundtrip.py  # 样刊→编辑→再生成→再编辑
python tests\mobile_export.py   # 手机视口下触发的长图导出
python tests\import_flow.py     # 年报导入：B站/网易云文字 + 截图 OCR（内嵌）→ 提取 → 填入；全程 0 条 http 请求
python tests\import_mobile_ocr.py  # 手机视口下的导入弹窗 + 内嵌 OCR
python tests\stats_wrap.py      # 年度数字长数字（1197/599/9.4）在 390/600/800/1440 宽度下不折行
python tests\android_bridge_mock.py  # 模拟 AndroidFile 桥：PNG / HTML 分块写入并回读校验
```

各脚本会输出检查结果并把截图写进 `screenshots/`，导出件写进 `.tmp/`。

### 打包 / 发给别人

```powershell
python make_release.py
```

会在 `发布/` 下生成：

- `年度特刊-v1.2.zip` —— **分享包**：解压得到 `年度特刊-v1.2/`，里面是 `年度特刊.html`（就是 index.html）+ `使用说明.txt` + `样刊封面.png`。发给别人解压双击就能用。
- `年度特刊-v1.2-源码包.zip` —— 源码 + vendor/tesseract + tests + 文档 + 关键截图 + index.html，自己留着改。
- 同时留一份解压好的 `发布/年度特刊-v1.2/` 目录，方便直接看。

（`.pylibs` / `.tmp` / `__pycache__` 不进包。）

## 已验证

- 桌面 1440×900 与手机 390×844：无横向溢出、无 console 错误。
- 导出的单文件 HTML：在 `file://` 下无外部请求；滚动时 `.reveal` 从 1 个显现到 24/24 个；无报错。
- 导出的长图：1080 × 6305 / 6444 px（取决于内容），从桌面或手机视口触发结果一致；纸刊、夜航两套主题都检查过。
- 草稿持久化：刷新后自动恢复；校验：缺必填项时停在编辑器、跳到第一处并给出提示。
- 行增删（数字 / 高光 / 最爱）、照片压缩、分享文案复制都实测通过。
- 年报导入（v1.2）：B站/网易云示例文字 → 提取到年度数字 / 关键词 / 年度最爱 / 句子 → 单条与「全部填入」都落入草稿；截图 OCR 在 **file:// 页面、不开任何服务**时成功识别合成年报截图（全程 0 条 http 请求、0 报错）；手机视口下弹窗与 OCR 都通过、无横向溢出。
- 年度数字排版修复（v1.2）：4 位/3 位数字（1197、599）不再被折成两行——之前 `<section class="chapter stats">` 和内部 `.stats` 网格 CSS 撞名，把整章压成两列半宽；改名为 `stats-ch`，并给 3～6 位数字按长度缩字号、数字不换行。390 / 600 / 800 / 1440 宽度实测都在一行内。

## 已知限制（v1）

- **纯前端，没有后端**：没有公开链接、账号、统计；「分享」靠长图 / 单文件 HTML / 文案。
- 贴文字是本地规则提炼（不是 AI）；提炼结果要自己挑，可能会漏或给出不太准的关键词。
- 草稿/照片存在 localStorage：照片多了可能超配额（会提示「草稿没存下」）；导出 HTML 依然正常。
- 字体用系统字体栈（Noto Serif SC / Songti SC / Songti / SimSun…）；没装思源宋体的设备会回退到本机宋体，观感略有差别。
- 还没做：更多主题、模板、公开托管与域名、AI 润色、后端分享链接。
- 长图导出用的是浏览器里的 html-to-image（SVG foreignObject → Canvas），目标浏览器为 Chrome / Edge；Safari / Firefox 没实测。
- 内嵌的截图 OCR 需要较新的 Chrome / Edge（SIMD wasm + DecompressionStream + Blob Worker）。只在 Playwright 驱动的桌面 Edge（含手机视口模拟）里实测过，手机真机浏览器还没实测；只对**中文+英文**做了识别测试；正式用前最好拿你手机截的真实年报图跑一遍。
- OCR 是有损的：花字/大数字/低清晰度截图会认错，导入结果只是可点选的候选，错了要在文字框里改。
- 没有做「贴链接自动导入」：B站 / 网易云的年报数据接口都要登录态（B站 `timemachine2026/user_report` 未登录返回 -101；网易云也是 weapi 登录接口），纯前端拿不到。

## 下一步可以做的

- 把 `index.html` 放到 GitHub Pages / Vercel 之类的静态托管，加一个域名就能公开访问（发布前再确认）。
- 接一个模型接口做「AI 润色文案」（纯前端要用户自带 key，或加一层轻后端）。
- 更多主题 / 模板；公开分享链接 + 访问统计。
