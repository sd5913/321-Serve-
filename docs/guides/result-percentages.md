# 结算百分比与判定口径 / Result percentages

本说明是 GitHub 游戏设定文档，不会显示在游戏界面。记录 2026-12-01 当前实际实现；本次修复未改变百分比算法。此前建议的统一命中率口径尚未实装。

## 当前大百分比

| 关卡 | 算法 | 含义 |
| --- | --- | --- |
| 1 · Rice Rice Baby | `round(100 × (perfect + 0.7 × good) / (notes.length + strays))` | 加权准确率：PERFECT 计 1，GOOD 计 0.7，多余/错误输入增加分母 |
| 2 · Catch Me If You Can | `round(100 × hits / max(1,total))` | 原生引擎命中数除以全部预定响应数；perfect/good 均算命中 |
| 3 · Sashimi Shimmy | 同第二关 | 原生鱼列表中 hit 数除以全部鱼数量 |
| 4 · Grill Me Maybe | 同第二关 | 原生统计 hits 除以 totalNotes |

第二至四关的大百分比由共享 shell 计算并限制在 0–100%。第一关保留原生加权公式；不要将它解释为简单 ON BEAT 占比。第一关错误输入可能既影响音符结果，也增加 strays。

## 小票判定明细

小票先收集判定标签：ON BEAT、TOO LATE、TOO EARLY、OFF BEAT。不识别的标签归入 OFF BEAT；第二至四关还会加入适配器统计的额外输入数。每一类除以这些标签与额外输入的总数，再用最大余数法取整，使有数据时显示百分比合计为 100%。

第一关由 feedback 的标签形成明细，成功的 perfect/good 都显示 ON BEAT。漏按通常为 TOO LATE，提前、错误或额外输入按实际标签分类。第二关错误方向可计 OFF BEAT，空按/未消耗响应的输入也可能另计额外次数；第三、四关使用各自适配器返回的数据。

因此大数字与 ON BEAT 明细目前不一定相等：第一关可出现大数字 28% / ON BEAT 42%（加权、分母不同）；第二关可出现大数字 90% / ON BEAT 83%（额外输入扩大明细分母）。这些数字只说明口径可以产生此类差异，不是假定截图中的完整按键记录已被重建。

## 待采用的统一方案（尚未实装）

建议四关统一为 `ON BEAT 次数 / 本关应完成次数 × 100%`，大数字与 ON BEAT 明细共用同一分母；PERFECT/GOOD 都计命中，早按、晚按、错误/漏按对应其余应完成动作，额外乱按单独显示次数。采用前需要统一每个适配器的一次动作/额外输入归属，避免双重统计。

## 实现位置

- [第一关原生结果与判定](../../game.js)：`finish()`、`hit()`、`feedbackLabel()`。
- [共享结算入口](../../assets/ui/shared-level/shell.js)：`result()`。
- [小票明细与取整](../../assets/ui/receipt-results.js)：`show()`。
- [第二关适配](../../assets/ui/shared-level/fish-adapter.js)、[第三关适配](../../assets/ui/shared-level/sushi-adapter.js)、[第四关适配](../../assets/ui/shared-level/roast-adapter.js)：`snapshot()`。

## 本次三连输入修复

每次捏饭在本组尚未判定的动作中选择最近目标，不再因为前一拍已漏判而消耗旧槽位；扫走允许此前动作已被判定为漏按。五组三连的精确时刻模拟全部命中，中间漏拍后第三下及扫走仍可命中。原有目标时间、判定宽度、音乐和分数权重保持不变；仍需手机实际操作验证。
