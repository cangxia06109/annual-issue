# 年终总结软件 · GitHub 现成项目调研

- 日期：2026-12-29
- 来源：GitHub Search API + 各仓库 README 实读
- star 数为查询当时的数据，只作参考
- 搜索词：年终总结 / 年度总结 / 年度报告 / 年度总结 生成器 / 年终述职 / year-in-review / wrapped generator 等

## 一句话结论

**「通用型年终总结软件」没有大 star 的成熟项目。** 能直接用的那几个几乎全是最近一两个月的新仓库（0~5 star），而且不少是 Agent Skill 而不是软件。真正 1000+ star 的，全是绑定某个平台数据的年度报告（微信、B站、GitHub、代码提交）。

---

## 一、最接近「输入资料 → 一键出年终总结」的完整软件

### wanmwli/yearcraft-studio — 年报工坊 · YearCraft Studio

- https://github.com/wanmwli/yearcraft-studio
- 0★ · Python · 2026-12-28 创建（昨天）· README 写 MIT，但仓库没挂 LICENSE 文件
- 在线 demo：https://wanmwli.github.io/yearcraft-studio/
- 指定文件夹**只读扫描**：`.md .txt .csv .json .docx .xlsx .pdf .pptx`
- README 说能自动解析带时间戳的聊天记录、月度活跃曲线、24 小时节律、Q1–Q4 里程碑、高频关键词、年度金句
- 5 套杂志风格 × 4 套模板：个人全景年报(10页) / 职场年终述职(8页) / 成长复盘手账(8页) / 极简 6 页快报
- 点击 16:9 画布直接改字，右侧面板增删 KPI、季度条目、金句、协作榜单，可撤销/重做
- 敏感词脱敏（手机号、邮箱、身份证、银行卡、wxid_，可自定义）
- 导出：真 `.pptx` / `.pdf` / 1080px 竖版长图 `.png` / 单文件离线互动 `.html`
- 本地跑：`pip install python-pptx pillow pymupdf python-docx openpyxl` 然后 `python src/launch_yearcraft.py`
- 有 v1.0 Release 包 `YearCraft-Studio-v1.0.zip`（0.1 MB）
- **风险**：昨天才建，0 star，没人验证过；README 功能写得很满，实际好使不好使要自己跑

---

## 二、职场述职 / 文字总结向

| 项目 | ★ | 技术 | 做什么 / 备注 |
|---|---|---|---|
| [qkgecn93/bys-work-report](https://github.com/qkgecn93/bys-work-report) | 49 | AI Skill | 不一书工作汇报助手：日报、周报、述职答辩、年终总结；把二十件杂事压成三件说得清的事，每条带可验证的数字 |
| [kabeep/annualize](https://github.com/kabeep/annualize) | 3 | TS · MIT | git commit → 个人贡献分类统计 → Markdown；为年终述职而生；2024-01 建，2025-12 还在更 |
| [hzy2009999/yearbento](https://github.com/hzy2009999/yearbento) | 3 | JS | 本地隐私，2026 年终述职 16:9 幻灯片 + 年度 Bento 战报（Canvas 2D）；2026-12-01 |
| [miaomiao1102/shuzhice-app](https://github.com/miaomiao1102/shuzhice-app) | 0 | TS | 述职册：纯前端，浏览器本地生成真 `.pptx`；2026-12-25 |
| [niedongri/annual-summary-generator](https://github.com/niedongri/annual-summary-generator) | 1 | Python | 基于大模型的年度总结生成器；2026-01 |

---

## 三、AI 年度回顾 / 视觉大片向（2026 这批新货）

| 项目 | ★ | 技术 | 做什么 / 备注 |
|---|---|---|---|
| [Butter-Creatives/wrap-anything](https://github.com/Butter-Creatives/wrap-anything) | 421 | MIT · Agent Skill | 任意数据（CSV/JSON/收藏清单/照片/片段）→ Spotify Wrapped 风格竖屏 1080×1920 60fps 视频；p5.js sketch，浏览器录屏导出；带 2024/2025/2026 样式参考；2026-11-30 建 |
| [Neeeophytee/last-1-year](https://github.com/Neeeophytee/last-1-year) | 45 | MIT · Python | 17 个独立 AI Skill 从日历/笔记/邮件/commit/聊天里复盘一年（timeline、time-audit、quiet-wins、unfinished-projects、year-dashboard…）；2026-12-24 |
| [fxyadela/annual-recap-studio](https://github.com/fxyadela/annual-recap-studio) | 0 | MIT · Agent Skill | 把全年数据做成「六幕电影感」交互网页：十二扇任意门圣诞树、3D 纸团、手账信笺、冰蓝信封；自带 `scripts/build_recap.py`，给数据就能出单文件 HTML；demo: https://fxyadela.github.io/annual-recap-studio/demo/ |
| [Dominic-DK/year-in-review](https://github.com/Dominic-DK/year-in-review) | 6 | MIT · Python | commits + SSH 机器 + AI agent 会话 → 离线交互 web archive，365 天 3D 天际线、Sankey、24h 时钟；自带 15 道无头 Chromium 验证；极客向 |
| [3588834014-del/memory-desk-2026](https://github.com/3588834014-del/memory-desk-2026) | 22 | TS | 「2026 记忆书桌」16:9 电影感 3D 个人年度总结短片生成器（Vite + React + Three.js） |
| [dalaoshi245/annual-report-2026](https://github.com/dalaoshi245/annual-report-2026) | 1 | TS | 「2026 双面画册」高光大片 ⇄ AI 锐评；基于智谱 GLM-5.4 + ZCode |
| [Eileenes/2026-ai-film](https://github.com/Eileenes/2026-ai-film) | 0 | HTML | 「2026 岁末胶片」35mm 电影风个人 AI 年度报告 + 海报；纯浏览器本地跑 |
| [DBDBite/YearFlip](https://github.com/DBDBite/YearFlip) | 0 | Python | 拖照片出片：翻页牌开场、自动卡点、开头编辑 |
| [Simonlau4/builder-recap-2026](https://github.com/Simonlau4/builder-recap-2026) | 1 | JS | 「AI Builder 病历确诊单」本地优先的 AI Agent 年度总结 + 长图 |

---

## 四、绑定平台数据的年度报告（star 最高那一批）

| 项目 | ★ | 技术 | 做什么 / 备注 |
|---|---|---|---|
| [LifeArchiveProject/WeChatDataAnalysis](https://github.com/LifeArchiveProject/WeChatDataAnalysis) | 4858 | Python | 微信 4.x 数据库解密与分析，聊天记录与朋友圈导出、年度总结；2025-07 建，星涨得很快 |
| [remotion-dev/github-unwrapped](https://github.com/remotion-dev/github-unwrapped) | 1353 | TS | GitHub 年度回顾视频（Remotion）；线上 githubunwrapped.com |
| [Codennnn/Green-Wall](https://github.com/Codennnn/Green-Wall) | 812 | MIT · TS | GitHub 贡献图生成；带 AI 年度报告，可配 OpenAI 兼容 API；2026-12 还在推 |
| [LifeArchiveProject/BiliHistoryFrontend](https://github.com/LifeArchiveProject/BiliHistoryFrontend) | 513 | Vue | B 站历史记录 → 详细年度总结 |
| [LC044/AnnualReport](https://github.com/LC044/AnnualReport) | 370 | MIT · Vue | 年度聊天报告模板（2024 版）；数据在 `getData.js` 手改；Node 20；预览 memotrace.cn/2024/single/ |
| [zhuobichen/weflow-cli](https://github.com/zhuobichen/weflow-cli) | 353 | MIT · Python | 本地优先的微信数据工具 + AI 接入（聊天记录、收藏、朋友圈、公众号日报、知识库、年度报告；CLI + 本地阅读器 + MCP）。`weflow-cli annual-report 2026 --template rich --skip-ai`，默认本地统计不调 AI、可 `--hide-names`；2026-05 建，今天（12-29）还在推，很活跃 |
| [Lakr233/myyearwithgit](https://github.com/Lakr233/myyearwithgit) | 274 | MIT · Swift | 代码仓库年终总结报告 |
| [Milvoid/SJTU-Annual-Eat](https://github.com/Milvoid/SJTU-Annual-Eat) | 201 | Go | 思源码消费年度总结（校园卡账单，仿网易年度报告） |
| [ZhangYukwiver/DouyinDataReview](https://github.com/ZhangYukwiver/DouyinDataReview) | 181 | MIT · TS | 抖音数据工作台 + 年度报告，Windows/macOS/Linux 桌面版 |
| [zhaohongxuan/dsh-weread](https://github.com/zhaohongxuan/dsh-weread) | 109 | TS | 微信读书 DSH 插件：书架管理、年度书墙、阅读统计、AI 总结 |
| [Nintoryan/git-wrapped](https://github.com/Nintoryan/git-wrapped) | 0 | MIT · Go | 团队 git 年度回顾 slideshow，一条 `npx @nintoryan/git-wrapped` 出单文件 HTML |
| [augmentcode/augment-repo-wrapped](https://github.com/augmentcode/augment-repo-wrapped) | 0 | TS | GitHub repo 年度 Stories（Augment Code 出的） |

---

## 我的判断（老爸可反驳）

1. **想直接拿现成的**：通用向看 `yearcraft-studio`（功能最全，但是昨天的新仓库，先当 demo 看待）；数据向看 `weflow-cli`（微信，MIT，活跃）或 `LC044/AnnualReport`（聊天模板）。
2. **这个赛道的形态变了**：个人年度回顾现在主流是 Agent Skill（`wrap-anything` 421★、`last-1-year`、`annual-recap-studio`），不是独立软件。
3. **空白点**：真正「人人都能用、不依赖某一个平台」的通用年终总结软件没有大哥——要么只吃微信/抖音/GitHub 数据，要么只是生成一篇文字。如果你要做，往「输入（聊天记录/照片/笔记/消费）→ 提炼 → 排成网页/PPT/视频」这条普通人能用的产品走，跟现成的 Skill 比，是差异化。

## 等老爸定的事（答完这几个我再出方案）

1. 给谁用、写什么内容的年终总结？（职场述职 / 个人年度回顾 / 某个平台的数据报告）
2. 输出要什么形态？（网页长图 / PPT / 视频 / 桌面软件 / 手机 app）
3. 自己用，还是打算做成产品卖？
4. 数据从哪来？（手动填 / 一个文件夹 / 某个平台导出）

---

## 证据链接（可直接点开的 demo）

- 年报工坊在线 demo：https://wanmwli.github.io/yearcraft-studio/
- Annual Recap Studio 在线 demo：https://fxyadela.github.io/annual-recap-studio/demo/
- 年度聊天报告模板预览（LC044/AnnualReport）：https://memotrace.cn/2024/single/
- 微信年度报告样本 HTML（weflow-cli）：https://github.com/zhuobichen/weflow-cli/blob/master/docs/showcase/annual-report-sample.html
- GitHub Unwrapped：https://www.githubunwrapped.com
- Dominic-DK/year-in-review demo：https://dominic-dk.github.io/year-in-review/demo/
