# Weekly development record · 每周开发记录

[Project README](../README.md) · [Playtest evidence](playtest-log.md) · [Changelog](CHANGELOG.md)

**Contributor / 记录人：XIE Tianqi**

Updated: **1 December 2026**. Weeks run Monday–Sunday; dates use Hong Kong time (UTC+8).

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
- **Completed — repository:** Refined order-sheet lettering, numeral outlines, checkmarks and clip-colour timing. Unified pause/settings typography, panel spacing and tutorial controls; pause Settings now uses the full home settings controls. Removed the inherited dark hover fill behind Level 2 Settings. Preserved a standalone copy of the approved Level 3 build, then reconnected its native artwork, layout and order hints with shared UI; chart, judgment-window, keyboard-scoring and pause/settings checks were recorded. Updated result lettering clarity while restoring the previously uploaded digit composition/spacing, and integrated the lighter italic COMBO HUD aligned to the pause glyph.
- **Feedback:** The contributor reported UI integration differing from the approved local game, missing order hints, inconsistent Settings behaviour and incorrect number spacing after a redraw. Responses were to retain a separate reference build, remove unnecessary art substitutions, compare the integrated/native builds and restore original digit positions rather than re-typeset them.
- **Blockers / open work:** The result-page layout is **not approved**. Several alternatives were disliked; the latest five remain local concepts. The Level 3 `#FF786E` tutorial/count-in/gameplay/result theme was prepared locally, but is not counted here as a repository-wide shipped colour update. Target-phone player testing and device/audio measurements remain unrecorded in the shared playtest log.
- **Next steps:** Select a result-page layout; review the restored number spacing and outline on the target display; verify/apply the approved Level 3 theme to the shared build; test the current multi-level flow on the intended phone and record the tested version, observations and follow-up actions.
- **Evidence:** [Order typography](https://github.com/sd5913/321-Serve-/commit/517a647), [full Settings](https://github.com/sd5913/321-Serve-/commit/452f937), [hover fix](https://github.com/sd5913/321-Serve-/commit/6e68a1d), [native Level 3 reintegration](https://github.com/sd5913/321-Serve-/commit/76f34ff), [integration notes](guides/level3-native-ui-integration.md), [result lettering](https://github.com/sd5913/321-Serve-/commit/1534e19), [COMBO HUD](https://github.com/sd5913/321-Serve-/commit/8a62d38).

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
