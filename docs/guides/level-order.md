# 关卡显示顺序 / Level order

2026-12-03 调整为：

| 显示编号 | 关卡 | 主题色 | 固定引擎标识 | 运行入口 |
| --- | --- | --- | --- | --- |
| 1 | Catch Me If You Can · 抓鱼 | #357CFF | 2 | assets/fish-beat-kitchen/index.html |
| 2 | Sashimi Shimmy · 刺身 | #FF786E | 3 | assets/sushi-making/index.html |
| 3 | Grill Me Maybe · 烤鱼 | #FDE880 | 4 | level04/index.html |
| 4 | Rice Rice Baby · 饭团 | #87DCB0 | 1 | index.html 中的饭团引擎 |

## 行为

- 只改变选关顺序与显示编号；原音乐、谱面、判定、分数、触屏/鼠标/键盘输入、教程内容、暂停/设置/确认框保持原行为。
- 从首页 SELECT LEVEL 进入，选中显示第 1 关（抓鱼）。
- 各关教程 BACK、暂停 HOME、结算 HOME 回选关页，停留在该关的新编号；从选关页 BACK 到首页后重新选关，回显示第 1 关。
- 内部 `data-level` 保留固定引擎标识，因为原生逻辑、CSS 和音频资源用它识别玩法；不能直接把这些 ID 当作显示顺序。映射为 engine 1→display 4，2→1，3→2，4→3。

## 素材编号

以下通用 UI 素材已按新的显示编号同步：

- assets/ui/level-select/title-N.svg / .png
- assets/ui/level-select/level-N.svg / .png（圆形编号素材）
- assets/ui/level-select/order-sheets/number-N.svg / .png、sheet-N.svg、clip-N.svg、food-N.png
- assets/ui/tutorial/backgrounds/level-N/
- assets/ui/elements/tutorial/demo-stamps/level-N.svg
- assets/ui/elements/result/receipt/background-N.svg

各引擎继续使用原目录及其专属美术/音乐路径，避免改动玩法依赖。共用加载器根据固定引擎 ID 选择新编号素材。内嵌选关餐牌也已同步，SVG 数字位置、边框与阴影沿用已确认版本。

## 验证

四个新顺序入口、选关圆点/箭头、教程 BACK、真实键盘命中、暂停/设置/重开确认/取消/恢复、结算名称/主题及 HOME 返回均逐关验证。烤鱼下载版从新第 3 关进入的离线文件流程与 34 个打包资源一致性测试通过。饭团核心源文件仅修改返回选关的位置；其它原生游戏核心和所有音乐源文件不变。
