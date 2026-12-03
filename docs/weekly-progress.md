# Weekly development record · 每周开发记录

[Project README](../README.md) · [Playtest evidence](playtest-log.md) · [Changelog](CHANGELOG.md)

**Contributor / 记录人：XIE Tianqi**

Updated: **3 December 2026**. Weeks run Monday–Sunday; dates use Hong Kong time (UTC+8).

This record documents my individual work on the project’s overall visual design, artwork and asset preparation, visual feedback, and integration. The focus is on adapting visuals to each level’s gameplay and creating a consistent visual system across tutorials, formal gameplay, level selection, pause/settings and results, including AI-assisted implementation.

本记录仅记录个人工作，涵盖项目整体视觉设计、美术与素材制作整理、视觉反馈及接入。工作重点是根据各关卡玩法持续完善视觉表现，并统一教程、正式关卡、选关、暂停设置和结算等页面的视觉风格与构成，包含 AI 辅助实现。

**Evidence:** repository design records, linked code/assets and screenshot reviews. Earlier goals and next steps are summarised retrospectively from these records. Design reviews and browser checks are distinguished from recorded player/device tests.

**依据：** 仓库已有设计记录、相关代码与素材，以及截图评审。早期目标与下一步根据这些记录回顾整理；设计评审、浏览器检查与玩家／设备实测分别记录。

## 2–8 November · Establish the visual direction

- **Goal:** Choose a recognisable kitchen-rhythm-game identity and start-page direction.
- **Completed:** Selected the current start-page direction from six proposals on 5 November; established the reference for subsequent UI work.
- **Feedback:** The selected start page became the visual reference; later components needed to feel like part of the same game.
- **Blockers / open work:** A selected visual direction did not yet provide a complete, integrated game interface.
- **Next step at that point:** Extend the chosen direction into typography, screens and reusable components.
- **Evidence:** [Previously confirmed design milestones](playtest-log.md#confirmed-ui-choices--已确认的-ui-设计与资产选择), [recorded milestone reconciliation](https://github.com/sd5913/321-Serve-/commit/14ee40a).

## 9–15 November · Build the UI and asset system

- **Goal:** Turn the start-page style into a consistent set of screens and reusable artwork.
- **Completed:** Confirmed forward-slanted, angular display lettering with navy outlines and cream fills on 9 November. Developed the wider UI/components on 12 November and organised full-screen references alongside individual transparent elements.
- **Feedback:** The earlier rounded lettering was replaced by a sharper, heavier display style; other UI elements were developed to follow it.
- **Blockers / open work:** Visual exports still needed runtime integration, clear asset grouping and checks at the intended screen size.
- **Next step at that point:** Connect the supplied UI to the playable prototype and check framing and legibility.
- **Evidence:** [Confirmed design milestones](playtest-log.md#confirmed-ui-choices--已确认的-ui-设计与资产选择), [UI export organisation](https://github.com/sd5913/321-Serve-/commit/b98db9f), [artwork integration](https://github.com/sd5913/321-Serve-/commit/24d722f).

## 16–22 November · Integrate the interface and level navigation

- **Goal:** Make the visual design usable around the current game and prepare a multi-level entry flow.
- **Completed:** Integrated the supplied UI in a 19.5:9 frame; aligned pause/settings/quit panels. Added the layered start-page animation with fixed clock hands. Connected a swipeable four-level selector while preserving the existing first-level game. Grouped loose artwork, consolidated duplicate shared controls and corrected level-folder naming.
- **Feedback:** Tutorial arrivals needed visible spacing without excessively slow movement. The clock hands should stay still. A shorter SELECT LEVEL button needed redrawing rather than vertical squashing; arrows needed to remain circular.
- **Blockers / open work:** Low-resolution artwork, stretched controls and inconsistent panel sizes affected presentation; new navigation also changed the entry sequence expected by older checks.
- **Next step at that point:** Refine tutorial pacing and feedback, maintain reusable transparent assets, and check the updated entry path against the evolving game.
- **Evidence:** [One-second tutorial spacing](https://github.com/sd5913/321-Serve-/commit/858f934), [fixed-hand animation](https://github.com/sd5913/321-Serve-/commit/ed4d62c), [swipe selector](https://github.com/sd5913/321-Serve-/commit/04bb4bf), [redrawn capsule](https://github.com/sd5913/321-Serve-/commit/6f42af1), [asset grouping](https://github.com/sd5913/321-Serve-/commit/16e2066).

## 23–29 November · Improve teaching, feedback and cross-level consistency

- **Goal:** Reduce gameplay UI clutter, make tutorials clearer and bring incoming levels into a coherent interface without changing their music or rules.
- **Completed:** Added variable-length/slim judgment bars, tutorial Skip and a four-input formal-play bar that fills before paging. Integrated English explanation → demonstration → practice flows, with demonstrations repeated after unsuccessful practice. Added consistent ON BEAT / TOO EARLY / TOO LATE / OFF BEAT artwork and a demonstration label. Applied a shared UI shell to incoming levels; addressed Safari local-file/loading issues. Added phone-oriented tutorials for Levels 1/2 and developed the order-sheet selector design.
- **Feedback:** Reviews identified too many simultaneous hints, blurred lettering, inconsistent navy/cream colours, missing button text and discrepancies between approved local previews and uploaded UI. The selector needed to keep level names and numbers together; the chosen direction was a food-order sheet.
- **Blockers / open work:** Large embedded files, local-file browser restrictions and stale verification assumptions complicated integration. New scenes and native engines needed checking separately from UI replacements.
- **Next step at that point:** Reconcile uploaded UI with approved previews, finish panel/tutorial alignment and preserve native level behaviour during further integration. Record actual device/player observations separately.
- **Evidence:** [Four-slot paging](https://github.com/sd5913/321-Serve-/commit/bf71476), [English tutorial flow](https://github.com/sd5913/321-Serve-/commit/4b8b55a), [repeat demonstration](https://github.com/sd5913/321-Serve-/commit/16cde48), [shared level UI](https://github.com/sd5913/321-Serve-/commit/d5d54fc), [Safari/local-file fix](https://github.com/sd5913/321-Serve-/commit/969b8e1), [mobile tutorials](https://github.com/sd5913/321-Serve-/commit/f9e5dc2), [order-sheet selection](https://github.com/sd5913/321-Serve-/commit/b8217d3).

## 30 November–6 December · Integration fidelity and UI polish

**In progress; confirmed work recorded through 1 December only.**

- **Goal:** Make the integrated build match approved local designs and native level behaviour, while standardising shared controls.
- **Completed — repository:** Refined order-sheet lettering, numeral outlines, checkmarks and clip-colour timing. Unified pause/settings typography, panel spacing and tutorial controls; pause Settings now uses the full home settings controls. Removed the inherited dark hover fill behind Level 2 Settings. Preserved a standalone copy of the approved Level 3 build, then reconnected its native artwork, layout and order hints with shared UI; chart, judgment-window, keyboard-scoring and pause/settings checks were recorded. Updated result lettering clarity while restoring the previously uploaded digit composition/spacing, and integrated the lighter italic COMBO HUD aligned to the pause glyph. On 1 December, completed the approved animated receipt result page and integrated the same layout and three-color SVG/PNG background assets across all four levels.
- **Feedback:** The contributor reported UI integration differing from the approved local game, missing order hints, inconsistent Settings behaviour and incorrect number spacing after a redraw. Responses were to retain a separate reference build, remove unnecessary art substitutions, compare the integrated/native builds and restore original digit positions rather than re-typeset them.
- **Blockers / open work:** Earlier result-page concepts have been superseded by the **approved, integrated receipt layout**; choosing a layout is no longer an open task. Level 3 gameplay/count-in now retain the approved `#FF786E` theme, and the receipt uses its matching flat-color background. Target-phone player testing and device/audio measurements remain unrecorded in the shared playtest log.
- **Next steps:** Review receipt printing, scrolling, text/number readability and RETRY/HOME usability on the intended phone across all four levels. Record the tested version and actual observations; continue refining from that feedback without altering level rules or music.
- **Evidence:** [Order typography](https://github.com/sd5913/321-Serve-/commit/517a647), [full Settings](https://github.com/sd5913/321-Serve-/commit/452f937), [hover fix](https://github.com/sd5913/321-Serve-/commit/6e68a1d), [native Level 3 reintegration](https://github.com/sd5913/321-Serve-/commit/76f34ff), [integration notes](guides/level3-native-ui-integration.md), [result lettering](https://github.com/sd5913/321-Serve-/commit/1534e19), [COMBO HUD](https://github.com/sd5913/321-Serve-/commit/8a62d38), [approved receipt integration](https://github.com/sd5913/321-Serve-/commit/4f232ba), [receipt implementation notes](guides/receipt-results.md).

### 1 December · Result-page visual design and integration / 今晚结算页更新

- **Goal / 目标:** Develop the result screen into a coherent part of the game's visual experience, matching the approved local design across all levels / 将结算页完善为整体视觉的一部分，四关接入效果与确认的本地设计一致。
- **Completed / 已完成:** Selected and integrated the animated receipt/printer design. Paper moves through a clipped outlet, with RETRY/HOME emerging first; the completed receipt is scrollable. Unified the order of logo, level name, NICE CUTS, actual game accuracy, judgment breakdown and action buttons. Exported matching three-flat-color backgrounds as SVG/PNG assets for all four levels; refined percentage kerning and selector numeral 1 / 确定并接入动态小票／打印机结算；纸张从出口向下打印，底部按钮先出现，打印后可滚动。统一内容顺序、实际判定明细、四关纯色色块背景素材，并调整百分比字距及选关数字 1。
- **Feedback and response / 反馈与处理:** Earlier layouts were rejected; iteration moved from comparing alternatives to matching the approved receipt prototype. The integration reuses the same background assets and original button handlers, preserving the native accuracy calculations, scoring, chart, timing windows and music / 从不满意的方案继续迭代到确认的小票方案；接入时共用背景素材、保留按钮原功能及原有玩法、计分和音乐。
- **Blockers / 待验证:** The shared design is integrated; its printing/scrolling readability on the intended phone still needs a recorded device review / 共用设计已接入，目标手机上的打印、滚动与阅读体验仍需记录实测。
- **Next steps / 下一步:** Test all four result screens, verify displayed breakdowns against actual judgments, and record any readability or interaction issues / 检查四关结算、明细与实际判定是否对应，并记录可读性和交互问题。
- **Evidence / 依据:** [Receipt integration](https://github.com/sd5913/321-Serve-/commit/4f232ba), [shared design notes](guides/receipt-results.md), [background and asset notes](../assets/ui/elements/result/receipt/README.md).

### 1 December · DEMO stamp and shared HUD polish / 示范印章与共用界面

- **Completed / 已同步:** Added a transparent navy circular DEMO stamp with logo and level name. Each demonstration presses the stamp down, rebounds and holds; positions vary within the upper/middle area with ±5–15° rotation. Practice hides the stamp; pause/resume retains its position. Four level assets are included; currently integrated with the existing Level 1 and 2 tutorials. A `demo-stamp-impact` event is ready for future sound; no stamp sound has been added.
- **UI / 界面:** Removed tutorial top-left lesson text and tutorial COMBO; formal COMBO sits at lower left, vertically centered with the rhythm dots. Standardised HOME/RESTART confirmations, modal bars, Settings BACK and thin italic confirmation text. Updated SKIP, centred CONTINUE, symmetric footer margins, pause alignment, selector dot spacing and settings-icon placement. Adjusted Level 1 table rails and rice visual bounce contact positions without changing chart, judgment timing or music.
- **Feedback / 反馈:** Repeated local screenshot reviews led to a medium rail thickness, restored Settings controls, balanced footer spacing, and upper-half stamp placement. Contributor approved this local version for synchronisation.
- **Checks / 检查:** Browser checks loaded all four entries without page script errors and exercised HOME/RESTART confirmation visibility and cancellation. Pause bars measured equally; selector dot midpoint and START/BACK/settings bottom alignment were measured. These are automated browser checks, not a new player or physical-phone test.
- **Next / 下一步:** Pair the stamp contact with the planned sound, then review on the target phone. Preserve the current game rules and soundtrack.
- **Evidence / 依据:** [Stamp module](../assets/ui/demo-stamp.js), [shared HUD](../assets/ui/hud-review.js), [layout rules](../assets/ui/hud-review.css), [stamp assets](../assets/ui/elements/tutorial/demo-stamps/README.md).

### 1 December · HUD alignment follow-up

- Corrected rhythm-dot HUD and footer buttons to share the same bottom baseline; pause uses the matching top inset. Left/right navigation and utility controls share symmetric margins.
- Browser geometry checks passed for all four entries at 1358×650 and 844×390. Tutorial-to-formal COMBO visibility was also corrected; this remains browser evidence, not phone-player observation.

### 1 December · Playtest follow-up fixes

- Fixed transient selector-dot bounds and stale homepage COMBO visibility; removed demo cue hints and slowed stamp animation to 1.35× duration. Updated rice visual rail contact, low-contrast Level 2/3 block backgrounds and higher-resolution fish-bend rendering.
- Triple input now selects an unresolved target independently of missed prior slots. Five exact-timing groups pass; a missed middle tap no longer blocks the third tap/sweep. Timing windows, chart and music remain unchanged.
- Integrated the approved transparent table perspective artwork as one Level 2 environment layer; fish motion functions are unchanged.
- Documented [actual result percentage formulas](guides/result-percentages.md) separately from the proposed uniform metric. Current percentage formulas are unchanged. Checks are browser/simulation evidence, not a phone-player test.

### 1 December · Tutorial typography, motion and Level 3 refresh

- **Shipped / 已同步:** Removed focus frames across all entries and START glow; selector dots update immediately with stable geometry. Smoothed Level 2 fish pose transitions while preserving high-resolution cached rendering.
- **Typography / 字体:** All tutorial small text, including bottom gesture captions, uses the custom italic glyph renderer with explicit letter and word advances. Desktop and landscape phone emulation found no overflow.
- **Level 3 / 第三关:** Clear hands, extended board, plate/slices and normal/miss fish artwork; hid order hints and moved scene above footer. Added one combined left/right tutorial with demo, practice, replay, skip, pause and shared Settings/confirmations.
- **Gameplay / 玩法:** Native-game.js and formal music are byte-identical to the original. Same 50 timestamps, 1400 ms travel, grading/catch windows and scores. All-hit differential run: 17750 score / 50 combo. Keyboard and emulated touch work after tutorial teardown. Physical-phone review remains pending.
- **Evidence:** [Tutorial](guides/level3-mobile-tutorial.md), [typography](../assets/ui/tutorial/tutorial-type.js), [artwork](../assets/level3/visual-refresh/README.md).

### 3 December · Cross-level tutorial layout and scene polish / 四关教程与场景统一

- **Completed / 已同步:** Fixed title glyph size and placement plus body-line, caption and gesture slots across all 16 tutorial cards, including the Level 1 completion page. Shared italic lettering retains explicit spacing and optical kerning. Removed the Level 1 practice corner input hints.
- **Navigation / 导航:** HOME and BACK return to the originating level in the selector; entering SELECT LEVEL from the start page resets to Level 1. Return routes restore on hash changes/page restoration and use refreshed asset versions.
- **Scenes / 场景:** Added the approved thin gray foreground board in Level 2 formal/demo/practice scenes while keeping COMBO unchanged and horizontal. Retained the native fourth-level engine and dual-flame chart, refined its tutorial wording/colors, raised the grill/fish drawing group and adjusted torch angle/scale to reduce overlap. Only render transforms were changed in its gameplay file.
- **Results / 结算:** Removed the down-arrow indicator and extended the scrollable receipt to the bottom frame edge; original printing and action buttons remain.
- **Checks / 检查:** Browser checks cover 32 tutorial renders (16 cards at desktop/phone sizes), return navigation, native four-cue red/blue practice, receipt edge/scroll/button visibility and unchanged non-render Level 4 gameplay code. These are automated/emulated checks, not physical-phone results.
- **Evidence / 依据:** [Tutorial layout](reviews/tutorial-fixed-type-20261203.md), [navigation/hints](reviews/local-navigation-hints-20261203.md), [Level 4 review](reviews/level4-ui-local-20261202.md).

## Continue the record · 后续填写

Append one short entry each week. Distinguish **shipped**, **local-only**, **awaiting a decision** and **not tested**. Link a relevant screenshot, asset, change or test record when available; use it to explain a decision rather than report activity totals.

```text
Week:
Goal:
Completed (with evidence/status):
Feedback received and response:
Blockers / open questions:
Next steps:
```

This ongoing record stays linked from the same repository. It introduces no additional Canvas submission.

## 3 December · Unified result percentages and local review follow-up

- Four levels now use FINAL = HITS / (TOTAL + EXTRA), while receipt ON BEAT = HITS / TOTAL. PERFECT/GOOD both count as hits. Consumed wrong actions are not charged again as extras; Level 4 keeps a dedicated receipt counter while preserving native gameplay stats.
- Integrated the approved symbolic formulas and single-line glossary into the actual receipt. NICE CUTS outline reduced by one third, percentage outline unchanged.
- Moved all four READY completion-card small-text blocks downward, corrected Level 3 tutorial PAUSED title positioning, and applied optical spacing to tutorial small text, including gesture captions. Tutorial card underlay colors remain unchanged.
- Fixed Level 1 valid-window inputs being rejected before the landing animation completes. Timing windows, chart, music and native score rules preserved.
- Retained the intervening GitHub receipt/stamp audio and Level 4 file-entry updates. Validation: shared result formula and rounding tests, four actual result entrypoints at desktop/phone sizes, Level 1 input regression, tutorial layout/pause checks. See [result rules](guides/result-percentages.md).

## 3 December · Level 4 direct-file compatibility (local)

- Added a generated file-only bundle so the downloaded game opens Level 4 directly from the root HTML menu or its own HTML, without Node.js or a local server. Retains the original SuperSonic WASM engine, original MP3 and sound resources, and unchanged game source. HTTP entry remains separate and does not load the 9 MB file bundle.
- Validation in macOS Chrome: file-menu entry, 17 SynthDefs / 19 buffers, active tutorial audio, 126 formal actions, a correct hit, pause/resume and final receipt; no HTTP/network requests. All 34 bundled inputs are byte-identical to their source files. HTTP extra-input accounting also passes.

- Replaced the start-page clock-hands sprite with the approved clearer transparent asset; preserved its existing canvas placement and fixed angles. Cache versions updated for the sprite and renderer.

## 3 December · Reorder displayed levels without gameplay changes

- New displayed order: Catch Me If You Can → Sashimi Shimmy → Grill Me Maybe → Rice Rice Baby. Renumbered selector cards/numbers/titles/food/clip assets, tutorial background folders, demo stamps and result backgrounds.
- Preserved stable engine IDs, native source/music and keyboard/touch actions; mapped display indices at navigation and shared asset loading boundaries. HOME/BACK returns to the current new display position; a fresh selector entry from the homepage starts at new Level 1.
- Four-level end-to-end checks cover selection, tutorial back, physical key hits, pause/settings/restart confirmation/cancel/resume, result title and HOME; roast direct-file package and unified percentages remain valid. See [mapping](guides/level-order.md).

## 3 December · Unified local session and tutorial flow (not uploaded)

- All four RESTART/RETRY actions enter the formal level. Resuming either demonstration/practice or formal play shows 3, 2, 1, GO while the underlying game/audio remains paused; countdown input is blocked.
- All tutorial text cards use INSTRUCTION as their shared main heading; subtitles identify the level and lesson. Existing path-font optical spacing remains in use. Desktop teaching captions identify A/D/W, and a small real-time prompt appears below the dots during practice only. Touch devices keep their gesture instructions and have no desktop prompt.
- Grilling (now displayed Level 3) explicitly uses visible butter: A = no butter, D = butter, independent of fish species. No input windows, schedules, music or scoring formulas were changed.
- Added a full-row NEXT LEVEL button below RETRY/HOME with the same button height. It opens the next level tutorial in the new order; the final level disables NEXT LEVEL.
- Local Chrome checks: all four physical correct-key hits, pause/settings/back, restart confirmation/cancel, resume countdown, receipt titles, NEXT LEVEL navigation and dimensions; tutorial restart and frozen countdown input across all four; rice A/D hints and touch suppression; 16 tutorial cards at two widths. Source/package parity and unified result percentage unit checks pass. Human timing feel and actual mobile devices remain manual checks.

### Local follow-up · PRESS-only prompts and ending page

- Removed the idle LISTEN FOR THE CUE prompt across all four tutorials; only the imminent PRESS A/D/W hint is shown.
- Final-level NEXT LEVEL now opens `to-be-continued.html`: three subtle red blocks based on the selector’s #fa2e45 background, navy path-font text and a 500 ms one-to-six-dot loop. Earlier NEXT LEVEL links remain unchanged.
- Browser verification covers final receipt navigation, all six dot states and wraparound, layout at 1358×650 and 844×390, and no page errors. Local only; not uploaded.

### 3 December · Approved session-flow and ending-page sync

- Approved for direct `main` synchronization: unified formal RESTART/RETRY, frozen 3–2–1–GO resume, INSTRUCTION tutorial headings and level/lesson subtitles, desktop PRESS-only practice prompts, visible-butter grilling instructions, receipt NEXT LEVEL navigation, and the final TO BE CONTINUED page.
- The ending page uses the selector’s red palette in three blocks, centered smaller navy lettering, one-to-six animated dots, a fixed landscape frame, and the same subtle 9/11-second block motion as tutorial backgrounds. Reduced-motion settings stop background movement.
- Preserve all existing charts, input windows, music resources and result formulas. No pull request is created. Earlier “local” entries above record the review stage before this approved synchronization.
