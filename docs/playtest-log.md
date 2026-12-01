# Playtest record & next actions · 试玩记录与后续计划

> **1 December HUD update:** The approved DEMO stamp and shared HUD/footer refinement are now synchronised; see the [weekly record](weekly-progress.md). Stamp sound and target-phone testing remain pending.

> **1 December 2026 update:** See the [weekly development record](weekly-progress.md) for later confirmed changes. The older tables below retain their dated review context: the latest shared HUD removes the numeric score and retains the lighter COMBO display. The approved animated receipt result layout is now integrated across all four levels; see the weekly record for the 1 December update. No new physical-device player session is added here.
>
> **2026年12月1日补记：** 后续已确认进展见[每周开发记录](weekly-progress.md)。下方保留原日期的评审背景；最新共用 HUD 已去掉数字分数，保留较轻的 COMBO。动态小票结算已确认并接入四关，详见每周记录的12月1日更新，本次没有新增真机玩家试玩记录。

Use this shared record for the 19 November 2026 playtest and subsequent weekly updates. Record the tested commit so observations remain tied to the version actually played.

用于记录 2026 年 11 月 19 日试玩及后续每周进展。每次填写实际测试的 commit，避免将旧版本反馈当成当前版本的问题。

## How to read this record · 这份表怎么看

Updated draft: 30 November 2026; repository reference: [591b878](https://github.com/sd5913/321-Serve-/commit/591b878). This is a progress reconciliation, not a new player-playtest session.

本次整理日期：2026年11月30日，核对仓库版本为 [591b878](https://github.com/sd5913/321-Serve-/commit/591b878)。本次只核对开发进展，不新增或编造玩家试玩结果。

| Status / 状态 | Meaning / 含义 |
| --- | --- |
| Implemented / 已完成接入 | The change exists in the linked code or assets; this alone does not prove that every player understands it / 已有代码、素材及接入依据，不等于所有玩家都已理解 |
| Browser checks passed / 浏览器检查通过 | The documented automated/browser checks passed; these are not physical-phone player observations / 已记录的自动化、浏览器检查通过，不冒充玩家真机试玩 |
| Player test not recorded / 尚未录入玩家试玩 | A learning or usability question still needs an actual player observation; it is not a confirmed bug / 还缺实际玩家观察，不代表已发现故障 |
| Record incomplete / 资料待补全 | Session details, ownership or asset-source information is missing; this is a documentation task / 缺场次、分工或素材来源信息，是记录任务 |
| Historical / 历史记录 | Kept for traceability; do not count an obsolete question as an unresolved issue in the current build / 保留旧版背景，不把过时提问计为当前未修复问题 |

### Latest implemented changes · 最近已完成的修改

These entries record approved design/integration work. Browser checks below refer to the checks recorded with the relevant changes, not a new 30 November device playtest. Unrelated later team changes are not represented as this user's work.

以下记录已确认的设计及接入修改。浏览器检查指相关修改时已记录的检查，不代表11月30日新增真机试玩；不将其他组员后续修改归为本次用户工作。

| Change / 更新 | Current implementation / 当前情况 | Evidence / 依据 | Status / 状态 |
| --- | --- | --- | --- |
| Level 1 teaching flow / 第一关教学流程 | Four lessons: regular, triple, bouncing rice and sponge. Explanation → demo → player practice; a failed practice replays the demo. Count-in follows completion or Skip / 保留普通饭团、三连饭团、弹跳饭团、海绵四段；说明、示范、练习、失败后重新示范，完成或跳过后倒计时 | [Mobile tutorial notes](guides/mobile-tutorials.md), [f9e5dc2](https://github.com/sd5913/321-Serve-/commit/f9e5dc2) | Implemented; flow/browser checks passed / 已接入，流程及浏览器检查通过 |
| Level 1 phone controls / 第一关手机操作 | Tap to shape; swipe down to send away. Gestures apply to tutorial and formal play; existing computer controls remain available. Tutorial explanations show phone gestures / 点按塑形、下滑送走；教程和正式关均可用，电脑原按键保留，教程说明只介绍手机手势 | [f9e5dc2](https://github.com/sd5913/321-Serve-/commit/f9e5dc2) | Implemented; touch/keyboard checks passed / 已接入，触屏及键盘检查通过 |
| Level 2 teaching flow / 第二关教学流程 | Two lessons: left/right jumps, then upward jumps. Each has an explanation, demonstration and practice; failure repeats the demo. Introduction explains TV cues in the formal level / 左右跳、上跳两段，均有介绍、示范和练习，失败后重新示范；说明正式关的电视提示 | [f9e5dc2](https://github.com/sd5913/321-Serve-/commit/f9e5dc2) | Implemented; flow/browser checks passed / 已接入，流程及浏览器检查通过 |
| Level 2 phone controls / 第二关手机操作 | Tap left half to jump left, tap right half to jump right, swipe up to jump up. Existing computer controls remain available / 点左半屏左跳、右半屏右跳、上滑上跳；电脑原按键保留 | [f9e5dc2](https://github.com/sd5913/321-Serve-/commit/f9e5dc2) | Implemented; touch/keyboard checks passed / 已接入，触屏及键盘检查通过 |
| Level 2 bars & tutorial widgets / 第二关判定条及教程组件 | Left/right practice shows three slots per triple, not six at once; upward practice shows two. Formal play keeps its four-slot bar. Skip, demo label and pause artwork follow Level 1; visible direction buttons removed / 左右跳每组三点，上跳两点，正式关保留四点；Skip、示范标签和暂停素材与第一关统一，移除可见方向按钮 | [f9e5dc2](https://github.com/sd5913/321-Serve-/commit/f9e5dc2), [9268af6](https://github.com/sd5913/321-Serve-/commit/9268af6) | Implemented; three-slot paging and three viewport sizes checked / 已接入，三点分页及三种屏幕尺寸检查通过 |
| Level 2 environment / 第二关场景 | Shelf moved right at unchanged size; cabinet color smoothed; table and fish raised, four legs added; TV reduced approximately 8% with its top edge fixed to leave a gap above the table / 装饰保持大小右移、柜子颜色均匀、桌子和鱼上移、改四条桌腿，电视缩小约8%且顶端不变，与桌子留空隙 | [f8ce5bf](https://github.com/sd5913/321-Serve-/commit/f8ce5bf), [9268af6](https://github.com/sd5913/321-Serve-/commit/9268af6) | Design confirmed and integrated / 设计已确认并接入 |
| Level 2 TV title / 第二关电视标题 | Custom two-line HOW TO / CATCH A FISH artwork; existing television effects and formal timing retained / 使用自定义两行标题，保留电视效果及正式时间安排 | [4c87808](https://github.com/sd5913/321-Serve-/commit/4c87808) | Design confirmed and integrated / 设计已确认并接入 |
| Gameplay information hierarchy / 游玩信息层级 | Level 1 hides its formal phase text, A/D guide ring and repeated action hints; score and COMBO remain. Success feedback shows ON BEAT without the extra grade/millisecond caption / 第一关正式关隐藏分段文字、A/D 圆环及重复动作提示，保留分数和 COMBO；成功只显示 ON BEAT，不显示附加等级及毫秒小字 | [d2ed00b](https://github.com/sd5913/321-Serve-/commit/d2ed00b), [17efe4d](https://github.com/sd5913/321-Serve-/commit/17efe4d) | Implemented; score/COMBO removal is not an agreed next action / 已接入；删除分数和 COMBO 并非已同意的后续任务 |
| Feedback artwork / 判定字条 | ON BEAT, TOO EARLY, TOO LATE and OFF BEAT use the approved artwork; OFF BEAT is no longer ordinary fallback text / 已接入统一字条，OFF BEAT 不再使用普通替代文字 | [688697e](https://github.com/sd5913/321-Serve-/commit/688697e), [874d0de](https://github.com/sd5913/321-Serve-/commit/874d0de) | Implemented / 已接入 |

Formal music, chart timings, judgment windows and scoring were not changed by these tutorial/UI updates. The approved change to phone gesture mapping is listed above; computer controls are retained.

以上教程及 UI 更新未改正式音乐、谱面时间、判定窗口和计分。经用户确认的手机手势映射变更已单列，电脑输入保留。

## Sessions · 试玩场次

No physical-device playtest results have been entered yet. Automated/browser checks are separate evidence; see [verification notes](prototype/VERIFICATION.md).

尚未录入实际设备的玩家试玩结果。自动化和浏览器检查不等同于真实设备节奏同步验证，相关记录见 [验证说明](prototype/VERIFICATION.md)。

| Date / 日期 | Tested commit / 测试版本 | Device & browser / 设备与浏览器 | Input / 键盘或触屏 | Audio output / 扬声器或耳机 | Offset / 补偿毫秒 | Observer / 记录人 |
| --- | --- | --- | --- | --- | --- | --- |
| To fill / 待填写 | — | — | — | — | — | — |

## Observations & next actions · 观察与下一步

The original review questions were added when this record was created on 19 November; they were not confirmed player findings. The implementation status below has now been reconciled with the current code. Keep future player findings tied to a tested commit.

这些问题在11月19日建表时就已预先列出，并非玩家已经报告的问题。下表现已区分开发完成度与缺少的试玩记录；未来玩家反馈需填写实际测试版本。负责人未分配也不代表功能未完成。

| Topic / 项目 | Observation or evidence / 观察与依据 | Next action / 下一步 | Owner / 负责人 | Status / 状态 |
| --- | --- | --- | --- | --- |
| First-time learning / 首次上手 | The old six-note-practice description is obsolete: Level 1 now has four teaching patterns and Level 2 has two lessons; explanation/demo/practice/retry flow is integrated / 原“六次练习”描述已过时，现第一关四段、第二关两段教学已接入 | Observe whether a first-time player understands the current phone gestures and timing without coaching; record the tested version and actual observations / 观察新玩家能否独立理解现行手势和节奏，填写版本及真实表现 | Player-test observer: to assign / 玩家试玩记录人待分配 | Implementation complete; player learning not recorded / 教学已接入，玩家学习效果尚未录入 |
| SQUISH transition / 阶段切换 | Historical review question from the original record. The current Level 1 lessons are regular/triple/bouncing rice and sponge; the current tutorial no longer uses this SQUISH heading / 建表时的旧版评审提问；现行第一关为普通、三连、弹跳饭团及海绵教学，不再采用该 SQUISH 教学标题 | Retain as historical context; evaluate the current four lessons instead of treating this old wording as a current defect / 保留历史背景，按现行四段教程观察，不将旧提问计为当前缺陷 | — | Historical; replaced as an active review question / 历史问题，已由现行教程检查项替代 |
| Timing / 节奏同步 | No physical-device audio/input measurements have been entered in this record / 本表仍未录入真机音频和输入延迟测量 | Record actual phone/computer, speaker/headphone, early/late tendency and offset measurements / 补充设备、音频输出、偏早偏晚表现及实际补偿值 | Device-test observer: to assign / 设备测试记录人待分配 | Measurements not recorded; no confirmed timing bug here / 实测资料待录入，不代表已确认节奏故障 |
| Feedback / 判定反馈 | Approved ON BEAT / TOO EARLY / TOO LATE / OFF BEAT artwork is integrated; the old artwork-replacement work is complete / 统一判定字条已接入，字条替换工作已完成 | Observe whether players can distinguish the feedback and recover rhythm; do not infer this from artwork completion alone / 观察玩家能否理解反馈并恢复节奏，不用“已换素材”代替玩家结论 | Player-test observer: to assign / 玩家试玩记录人待分配 | Implementation complete; player recovery not recorded / 字条已完成，玩家恢复效果尚未录入 |
| Phone controls / 手机操作 | New touch gestures and retained keyboard controls are integrated for Levels 1/2. Browser checks cover input, pause blocking, practice retries, Skip and formal handoff; no physical-phone session has been recorded here / 两关新手势及原键盘输入已接入，已有浏览器输入、暂停拦截、练习重试、跳过及正式关交接检查；本表未登记真机玩家场次 | On the intended phone, record gesture comfort, accidental input, pause/resume/retry/quit and audio sync / 在目标手机记录手势舒适度、误触、暂停继续重试退出及音画同步 | Device-test observer: to assign / 设备测试记录人待分配 | Implemented; browser checks passed; phone-player record missing / 已接入，浏览器检查通过，缺手机玩家记录 |
| UI hierarchy & clutter / UI 信息层级与冗余 | The 26 November screenshot review is historical evidence. Subsequent changes hide Level 1 formal guide clutter and extra successful-hit captions while retaining score/COMBO; Level 2 table/fish were raised so the bar no longer covers the resting fish / 11月26日截图为历史依据；后续已隐藏第一关正式关冗余提示及成功反馈附加小字，保留分数/COMBO；第二关已上移桌子与鱼，避免 bar 遮住静止鱼 | Review the current layout in a future playtest. The old suggestion to remove score/COMBO is not an approved task and should not remain labelled as pending implementation / 后续试玩看现行布局，不再将未获同意的“删除分数/COMBO”方案写成待开发任务 | UI implementation complete; observer to assign / UI 已接入，试玩记录人待分配 | Approved layout changes implemented / 已确认的布局修改已接入 |
| UI rendering clarity / UI 渲染清晰度 | Vector/HD artwork, high-density rendering and the separate judgment overlay were integrated; the existing 26 November browser-check results remain implementation evidence / 已接入矢量/高清素材、高密度渲染及独立判定层，保留11月26日已有浏览器检查作为开发依据 | If new blur is observed, record a current-version screenshot, device and exact element; no new physical-device result is claimed here / 如发现模糊，再记录当前版本截图、设备及具体元素；本次不补写未经提供的真机结论 | UI integration / UI 接入 | Implemented; no new player/device review entered / 已接入，尚无新增玩家/设备复看记录 |

## Asset decisions & credits · 素材状态与来源

Implementation, design approval and source/permission records are separate questions. The outstanding entries below concern missing records; do not read them as confirmed software bugs or as rejection of already approved UI choices.

功能已接入、设计已确认、来源/许可资料齐全是不同状态。下方未完成项主要是记录待补，不是已发现软件问题，也不撤销下表中已经确认的 UI 选择。

| Material / 素材 | Current reference / 当前来源记录 | Final or prototype / 最终或临时 | Next action / 下一步 |
| --- | --- | --- | --- |
| Music & sound / 音乐与音效 | [Audio files](../assets/audio/) and [verification notes](prototype/VERIFICATION.md) / 音频文件与已有验证说明 | In use; source/permission record incomplete / 使用中，来源与许可记录待补全 | Record creator/source and permission or licence; do not change the music based on this bookkeeping entry / 补充作者、来源和许可，不因本记录擅改音乐 |
| UI & artwork / UI 与美术 | [Figma design](https://www.figma.com/design/wDOcRmw9hqUAvnOOdLzmeV/HP?node-id=0-1&p=f), [UI guide](../assets/ui/README.md), [start-page layer notes](../assets/ui/startpage-motion/README.md) | Approved UI directions integrated; whole-library final/prototype labelling incomplete / 已确认的 UI 方向已接入，整个素材库的最终/临时标注待补 | Keep confirmed choices below and the implemented updates above; label any remaining placeholders individually / 保留下表已确认选择及上方已接入更新，逐项标记仍存在的占位素材 |
| Small-text font / 英文小字字体 | IBM Plex Mono; [SIL OFL licence](../assets/fonts/IBM-Plex-Mono-OFL.txt) | Confirmed current small-text font / 已确认的现行小字字体 | Retain the bundled licence; no blanket font replacement has been agreed / 保留许可文件，未同意全局替换字体 |
| Tools & AI assistance / 工具及 AI 辅助 | Figma design reference; AI assistance described in the README and start-page layer notes / Figma 设计参考，README 与开始页图层说明中的 AI 辅助记录 | Record of process / 过程记录 | Keep credits accurate as assets change / 随素材变化更新来源说明 |

### Confirmed UI choices · 已确认的 UI 设计与资产选择

Confirmed design choices recorded on 19 November 2026. The dates below identify earlier design milestones where provided. These choices do not constitute physical-device playtest results or confirmation of unrelated assets and licences.

以下为 2026年11月19日确认同步的 UI 选择；已提供日期的项目保留原设计节点日期。这些记录不代替真实设备试玩结果，也不代表其他素材及授权已全部确认。

| Item / 项目 | Confirmed direction / 已确定的方向 |
| --- | --- |
| Startpage / 开始页方案 | Selected the current design from six Startpage proposals on 5 November 2026 / 2026年11月5日，从6个 Startpage 方案中选定当前版本 |
| Large headings / 大标题风格 | Confirmed on 9 November 2026: rounded, soft lettering evolved into forward-slanted, angular, heavy display lettering with cut corners, thick dark-navy outlines and cream fills / 2026年11月9日确定：由圆润柔和改为前倾、棱角分明、带切角的粗重字形，配厚深蓝描边与米白字面 |
| UI components / UI 小组件 | Full UI screens and components refined on 12 November 2026, following the selected Startpage visual language / 2026年11月12日完善全套 UI 页面与小组件，沿用开始页建立的视觉语言 |
| Small-text font / 小字字体 | IBM Plex Mono; retain the [bundled licence](../assets/fonts/IBM-Plex-Mono-OFL.txt) / 当前选用 IBM Plex Mono，保留随附许可 |
| Cream color / 统一米白色 | Earlier record: **#FFF0D9**. Current shared UI uses **#FCEBD1**, verified against the 30 November source; the earlier value is retained here only as design history / 早期记录为 **#FFF0D9**，11月30日核对的现行共用 UI 为 **#FCEBD1**，旧值仅作为设计历史保留 |
| Screen ratio / 页面比例 | Landscape **19.5:9 (13:6)** / 手机横屏 **19.5:9（13:6）** |
| Percentages & GO! / 百分比及 GO! | Use the supplied digit/symbol sheet, preserving its lettering and thick outlines; [101 transparent percentage PNGs](../assets/ui/elements/result/percentages/) and [GO! artwork](../assets/ui/elements/countdown/go.png) / 采用已提供的数字与符号图集，保留字形和粗描边 |
| Startpage animation / 开始页动态 | Follow the approved GIF: sushi characters move to the beat; **clock hands stay fixed**. See [layers and animation notes](../assets/ui/startpage-motion/README.md) and [GIF reference](../assets/ui/startpage-motion/preview.gif) / 以已确认的 GIF 为基础，寿司跟拍活动，**指针固定** |
| Panel sizes / 面板尺寸 | Settings and quit confirmation use the same panel size as Paused / Settings、退出确认框与 Paused 保持相同面板尺寸 |

## Weekly updates · 每周更新

Append a row after each review; link screenshots, issue numbers or recordings where available. Older dated rows describe their state at that time; use the latest row and current-status tables for present progress.

每次讨论后追加一行，可附截图、Issue 或录像链接。旧日期行保留当时状态，不代表那些事项目前仍未完成；现状以上方表格及最新一行为准。

| Week / 周次 | Evidence & observations / 证据与观察 | Decisions & next actions / 决定与下一步 | Owners / 负责人 | Status / 状态 |
| --- | --- | --- | --- | --- |
| 19 November 2026 / 2026年11月19日 | Awaiting playtest entry / 待录入试玩记录 | Complete the session and observation tables above / 填写上方场次与观察表 | To assign / 待分配 | Pending / 待填写 |
| 26 November 2026 / 2026年11月26日 | User screenshot/UI review; tested commit and device unconfirmed. Current repository reference: [c2b6677](https://github.com/sd5913/321-Serve-/commit/c2b66776f6a22625e4273309752df09fb8dff6e2). / 用户截图与 UI 评审，实测版本及设备未确认；当前仓库参考见链接 | Logged UI clutter and feedback-alignment concerns above. EARLY/LATE display feedback and centering are integrated; wider UI simplification remains pending. / 已在上表登记信息冗余及反馈对齐问题；早晚反馈显示及居中已接入，其余界面精简仍待确认 | To assign / 待分配 | Pending design review / 待设计确认 |
| 29–30 November 2026 / 2026年11月29–30日 | Approved Level 1/2 tutorial, phone-gesture and Level 2 scene changes; [f9e5dc2](https://github.com/sd5913/321-Serve-/commit/f9e5dc2), [9268af6](https://github.com/sd5913/321-Serve-/commit/9268af6), [f8ce5bf](https://github.com/sd5913/321-Serve-/commit/f8ce5bf). Browser/flow checks were recorded with these changes; the log was reconciled against [591b878](https://github.com/sd5913/321-Serve-/commit/591b878) on 30 November / 已确认两关教程、手机手势及第二关场景，相关浏览器与流程检查已有记录；11月30日核对当前版本并更新本表 | Mark implemented work accurately; retire obsolete six-note/SQUISH review wording from the active checklist; keep actual player/device measurements separate / 补记已完成事项，不再将旧六次练习/SQUISH 提问列为当前缺陷，玩家和真机实测另行填写 | Implementation recorded; player/device observers to assign / 开发进展已登记，玩家/设备记录人待分配 | Approved implementation complete; player playtest entries still missing / 已确认的开发修改完成，真实玩家试玩记录仍待录入 |

