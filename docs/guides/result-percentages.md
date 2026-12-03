# 结算百分比与判定口径 / Result percentages

2026-12-03 起，四关使用同一个结算函数 `ReceiptResults.calculate()`。本说明是 GitHub 游戏设定文档；小票也提供简短的符号公式。

## 两种百分比

| 显示位置 | 公式 | 含义 |
| --- | --- | --- |
| 大百分比 FINAL % | `round(100 × HITS / (TOTAL + EXTRA))` | 成功完成规定动作的比例，并对额外输入作扣算 |
| 小票 ON BEAT % | `round(100 × HITS / TOTAL)` | 只统计规定动作的命中率 |

- `HITS`：正确且在该关原有允许时间窗内完成的动作数。PERFECT、GOOD 都计一次命中，不再使用隐藏的 0.7 权重。
- `TOTAL`：本次正式关卡要求完成的动作总数；教程与演示不计入正式结果。
- `EXTRA`：正式游戏进行中、未消耗任何规定动作的输入次数，包括重复或空按。
- 一个规定动作只能占 TOTAL 中的一次。按错或时机不对且已经消耗该动作，就记录该动作失败，不再把同一次输入计入 EXTRA。漏按已经包含在 TOTAL 中，同样不重复扣算。
- 暂停、菜单、结算、教程和游戏开始前的操作不进入正式 EXTRA。
- 分母为零时显示 0%。显示值四舍五入到整数；大百分比始终小于或等于 ON BEAT。

## 例子

| TOTAL | HITS | EXTRA | 大百分比 | ON BEAT |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 80 | 0 | 80% | 80% |
| 100 | 80 | 20 | 67% | 80% |
| 100 | 100 | 20 | 83% | 100% |

因此 ON BEAT 很高但大数字较低，表示命中了大部分规定动作，同时存在额外输入。

## 小票其余明细

TOO LATE、TOO EARLY、OFF BEAT 仅表示规定动作中的失败类别，不把 EXTRA 混入其中。未输入的动作归入 TOO LATE；错误动作归入 OFF BEAT，各关保留现有原生判定标签。ON BEAT 按上述公式独立四舍五入，其余分类用最大余数法分配剩余百分点，有规定动作时四类合计 100%。EXTRA 只影响大百分比。

小票说明放在明细与 RETRY/HOME 之间，使用原有斜体字、分式和单行 HITS/TOTAL/EXTRA 释义。未改变各关既有的命中时间窗、谱面、音乐或原始积分规则。

## 各关数据来源

- 饭团（现第 4 关，固定引擎 1）：`game.js` 的 `finish()`，HITS 为 perfect + good；TOTAL 为 notes.length；EXTRA 为 `ReceiptResults.extras().length`。原生 strays 同时含部分已消耗动作的失败，不能直接拿来作 EXTRA。
- 抓鱼（现第 1 关，固定引擎 2）：`fish-adapter.js`，新出现 hitAt 的响应表示本次输入消耗了动作（含按错）；没有消耗响应才增加 receiptExtras。
- 刺身（现第 2 关，固定引擎 3）：`sushi-adapter.js`，每条鱼的 hit/miss 各算一次，Empty 输入另计 receiptExtras。
- 烤鱼（现第 3 关，固定引擎 4）：`level04/game.js` 的 receiptExtras，与原生 stats.strays 分开；动作已被标记 charred 的失败不再增加 receiptExtras，正式游戏无可处理槽位的输入也计入 EXTRA。`roast-adapter.js` 传递这项计数。
- 共用入口：`assets/ui/shared-level/shell.js`。
- 公式、取整和小票：`assets/ui/receipt-results.js` / `.css`。

## 同轮第一关输入修复

第一关过去在有效时间窗内仍要求饭团动画落稳，导致部分首拍提前约 100ms 输入被拒绝。现允许有效时间窗内的正确输入通过落稳限制；PERFECT 约 ±102.86ms、GOOD 约 ±171.43ms 保持原值。90 个规定动作在 -170/-150/-100/-50/0/+50/+100ms 受控模拟中全部成功；五组三连与中途漏拍后的恢复通过。受控模拟不代替手机实测。

关卡显示顺序已调整，见 [关卡顺序与固定引擎标识](level-order.md)。上述计分公式未变。
