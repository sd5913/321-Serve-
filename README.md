# 321 Serve!

**321 Serve! 是一款音乐节奏游戏。** 观察示范、聆听提示，在拍点上完成动作。游戏包含四个主题关卡，每关都有自己的音乐、画面和操作方式，可使用电脑键盘或手机触屏游玩。

**321 Serve! is a rhythm game.** Watch the demonstrations, listen to the cues, and perform each action on the beat. Four themed levels bring their own music, visuals, and controls, with keyboard and touchscreen input.

[在线试玩 / Play online](https://sd5913.github.io/321-Serve-/) · [English](#english) · [文档目录 / Documentation](docs/README.md) · [每周开发记录 / Weekly progress](docs/weekly-progress.md) · [Figma 原始设计 / Original design](https://www.figma.com/design/wDOcRmw9hqUAvnOOdLzmeV/HP?node-id=0-1&p=f)

## 中文

### 开始游玩

- **在线：**打开[在线版](https://sd5913.github.io/321-Serve-/)，点击 **SELECT LEVEL**，选择关卡后点击 **START**。
- **下载：**下载并解压完整仓库，保留文件夹结构，用浏览器打开根目录的 [index.html](index.html)。四关均可从首页进入，炙烤关也无需另开本地服务器。
- **设备：**电脑使用下表的按键；手机请横屏，按游戏区域的左右半边或滑动手势操作。首次进入后点击页面，让浏览器启用声音。

### 四个关卡

以下编号以当前选关页为准。

| 关卡 | 名称 | 玩法 |
| --- | --- | --- |
| 1 | **Catch Me If You Can** · 抓鱼 | 观察电视里鱼跳跃的方向与节奏，在自己的回合用中间的鱼重复动作。 |
| 2 | **Sashimi Shimmy** · 刺身 | 识别三文鱼与鱿鱼，在提示的拍点上完成对应的夹取、摆盘动作。 |
| 3 | **Grill Me Maybe** · 炙烤 | 观察食材上是否有黄油，选择对应输入，跟着声音节奏炙烤各面。 |
| 4 | **Rice Rice Baby** · 饭团 | 跟着提示塑形、扫走饭团，并识别三连、弹跳与只需扫走的海绵。 |

### 电脑按键与手机操作对照

左右指的是**游戏画面的左右半边**。这些操作适用于教程练习与正式关卡；演示阶段先观看、聆听。

| 关卡 | 动作／判断依据 | 电脑按键 | 手机触屏 |
| --- | --- | --- | --- |
| 1 · Catch Me If You Can | 向左跳 | **A** | 点按游戏区域左半边 |
| 1 · Catch Me If You Can | 向右跳 | **D** | 点按游戏区域右半边 |
| 1 · Catch Me If You Can | 向上跳 | **W** | 在游戏区域向上滑动 |
| 2 · Sashimi Shimmy | 三文鱼 | **A**（或 **←**） | 点按游戏区域左半边 |
| 2 · Sashimi Shimmy | 鱿鱼 | **D**（或 **→**） | 点按游戏区域右半边 |
| 3 · Grill Me Maybe | 食材**没有黄油** | **A**（或 **←**） | 点按游戏区域左半边 |
| 3 · Grill Me Maybe | 食材**有黄油** | **D**（或 **→**） | 点按游戏区域右半边 |
| 4 · Rice Rice Baby | 捏饭／塑形 | **A**（或 **空格**） | 点按游戏区域任意位置 |
| 4 · Rice Rice Baby | 扫走饭团／海绵 | **D** | 在游戏区域向下滑动 |
| 全部关卡 | 暂停 | **Esc**，或点击暂停图标 | 点按暂停图标 |

**炙烤关看黄油，不按鱼的种类区分。** 火焰颜色是输入后的反馈，不是需要提前辨认的提示。饭团关的三连需要按提示连续塑形三次，再扫走；海绵只需扫走。

### 教程与界面

- 教程说明页统一以 **INSTRUCTION** 为大标题，小字标明关卡名与 lesson。流程为阅读说明 → 观看盖有 **DEMO** 印章的演示 → 自己练习；未通过时会重新演示。
- 抓鱼有左右跳、上跳两段；刺身为一段；炙烤分无黄油、有黄油两段；饭团包含普通、三连、弹跳、海绵四种模式。
- 电脑教学练习会在点 bar 下方实时显示 **PRESS A／D／W**；等待时不显示提示。手机保留触屏图示与手势说明。
- **SKIP** 跳过教程，进入正式关卡的倒计时。
- **RESUME** 播放 **3、2、1、GO** 后继续；倒计时期间游戏保持暂停，输入不会计入判定。
- **RESTART／RETRY** 重开当前正式关卡，不返回教程。暂停菜单的 RESTART 会先询问确认。
- 教程 **BACK**、暂停或结算的 **HOME** 返回当前关卡的选关位置；从首页重新点击 **SELECT LEVEL** 则从第 1 关开始。
- **SETTINGS** 可调节音乐、音效、输入时间补偿（INPUT OFFSET），以及减少动态（REDUCED MOTION）。

### 结算与下一关

结算以动态吐出的小票呈现，可上下滚动查看完整内容。四关使用相同的百分比口径：

```text
FINAL %   = round(100 × HITS ÷ (TOTAL + EXTRA))
ON BEAT % = round(100 × HITS ÷ TOTAL)
```

- **HITS：**正确且在有效时间窗内完成的动作数；PERFECT、GOOD 都计一次成功。
- **TOTAL：**正式关卡要求的动作总数，不包含教程或演示。
- **EXTRA：**没有消耗规定动作的额外输入，如空按、重复输入。已算作某个规定动作失败的输入不会再重复扣算。

大百分比会对额外输入扣算，因此小于或等于 ON BEAT。比如要求 100 次动作、成功 80 次、额外输入 20 次，FINAL 为 **67%**，ON BEAT 为 **80%**。完整设定见[结算百分比说明](docs/guides/result-percentages.md)。

小票底部的 **RETRY** 重玩当前正式关卡，**HOME** 返回选关，**NEXT LEVEL** 进入下一关教程。第 4 关的 NEXT LEVEL 打开 **TO BE CONTINUED** 页面。

### 文档与开发入口

| 内容 | 文档 |
| --- | --- |
| 关卡顺序、显示编号与代码入口 | [关卡顺序与固定引擎标识](docs/guides/level-order.md) |
| 结算公式与判定统计 | [游戏设定：结算百分比](docs/guides/result-percentages.md) |
| 关卡设计与节拍编排 | [关卡设计指南](docs/guides/level-design.md) |
| 声音与时间轴编辑 | [调音台指南](docs/guides/audio-studio.md) |
| 代码结构、素材与验证 | [开发与迭代指南](docs/guides/development.md) · [美术素材目录](assets/README.md) |
| 打包 iOS 与设置 TestFlight | [iOS / TestFlight 指南](docs/guides/ios-testflight.md) |
| 开发进度与试玩记录 | [每周开发记录](docs/weekly-progress.md) · [试玩记录](docs/playtest-log.md) · [更新记录](docs/CHANGELOG.md) |

仓库部分文件夹沿用旧关卡编号；请以上述当前显示顺序与[映射说明](docs/guides/level-order.md)为准。建议从根目录入口游玩，以获得统一的教程、HUD、设置与结算流程。

---

## English

### Start playing

- **Online:** open the [online game](https://sd5913.github.io/321-Serve-/), choose **SELECT LEVEL**, select a level, and press **START**.
- **Download:** download and extract the complete repository, keep its folder structure, and open the root [index.html](index.html) in a browser. All four levels are available from the home screen; the grilling level also works without a separate local server.
- **Devices:** use the keyboard controls below on a computer. On a phone, play in landscape and use the left/right halves of the play area or the specified swipe gesture. Click or tap the page after opening it to enable browser audio.

### The four levels

Numbers below match the current level-selection screen.

| Level | Name | Gameplay |
| --- | --- | --- |
| 1 | **Catch Me If You Can** | Watch the direction and rhythm of the fish on the TV, then repeat the pattern with the middle fish on your turn. |
| 2 | **Sashimi Shimmy** | Identify salmon and squid, then use the matching input to pick up and plate each piece on the cue. |
| 3 | **Grill Me Maybe** | Check whether the food has butter, choose the matching input, and sear each side to the sound cues. |
| 4 | **Rice Rice Baby** | Shape and send rice on the cues, following regular, triple, and bouncing patterns while sweeping sponges away without shaping them. |

### Keyboard and touchscreen controls

Left and right mean the **left and right halves of the game area**. The same actions apply to tutorial practice and formal play; watch and listen during demonstrations.

| Level | Action / visible cue | Keyboard | Phone touchscreen |
| --- | --- | --- | --- |
| 1 · Catch Me If You Can | Jump left | **A** | Tap the left half of the play area |
| 1 · Catch Me If You Can | Jump right | **D** | Tap the right half of the play area |
| 1 · Catch Me If You Can | Jump up | **W** | Swipe up in the play area |
| 2 · Sashimi Shimmy | Salmon | **A** (or **←**) | Tap the left half of the play area |
| 2 · Sashimi Shimmy | Squid | **D** (or **→**) | Tap the right half of the play area |
| 3 · Grill Me Maybe | Food **without butter** | **A** (or **←**) | Tap the left half of the play area |
| 3 · Grill Me Maybe | Food **with butter** | **D** (or **→**) | Tap the right half of the play area |
| 4 · Rice Rice Baby | Shape rice | **A** (or **Space**) | Tap anywhere in the play area |
| 4 · Rice Rice Baby | Send rice / sweep a sponge away | **D** | Swipe down in the play area |
| All levels | Pause | **Esc**, or click the pause icon | Tap the pause icon |

**In the grilling level, look for butter, regardless of fish species.** Flame colour is feedback after an input, not the cue used to choose it. For triple rice, shape three times before sending it away; sponges only need a sweep.

### Tutorials and interface

- Tutorial explanation cards share the heading **INSTRUCTION**, with the level name and lesson underneath. Read the instructions → watch the **DEMO** stamp demonstration → practice. An unsuccessful attempt replays the demonstration.
- Catching fish has two lessons: left/right and upward jumps. Sashimi has one lesson; grilling has two, without/with butter; rice covers regular, triple, bouncing, and sponge patterns.
- Desktop tutorial practice displays a real-time **PRESS A / D / W** hint below the dot HUD when an action is approaching, with no idle message. Phones retain touch diagrams and gesture instructions.
- **SKIP** bypasses the tutorial and starts the formal level’s count-in.
- **RESUME** shows **3, 2, 1, GO** before continuing. The game stays paused and inputs are excluded from judgement throughout this countdown.
- **RESTART / RETRY** starts the current formal level again, rather than returning to its tutorial. RESTART in the pause menu asks for confirmation first.
- Tutorial **BACK** and pause/result **HOME** return to the current level in level selection. Choosing **SELECT LEVEL** from the home screen starts selection at Level 1.
- **SETTINGS** provides music volume, sound-effect volume, **INPUT OFFSET**, and **REDUCED MOTION**.

### Results and the next level

Results print as an animated receipt. Scroll vertically to see its full contents. All four levels use the same formulas:

```text
FINAL %   = round(100 × HITS ÷ (TOTAL + EXTRA))
ON BEAT % = round(100 × HITS ÷ TOTAL)
```

- **HITS:** correct actions within the allowed timing window. PERFECT and GOOD each count as one successful action.
- **TOTAL:** required actions in the formal level, excluding tutorials and demonstrations.
- **EXTRA:** inputs that do not consume a required action, such as empty or repeated inputs. An input already counted as a failed required action is not penalised again as EXTRA.

The headline percentage penalises extra inputs, so it is less than or equal to ON BEAT. With 100 required actions, 80 hits, and 20 extra inputs, FINAL is **67%** and ON BEAT is **80%**. See the [result-percentage specification](docs/guides/result-percentages.md) for details.

At the bottom of the receipt, **RETRY** replays the current formal level, **HOME** returns to level selection, and **NEXT LEVEL** opens the next level’s tutorial. After Level 4, NEXT LEVEL opens the **TO BE CONTINUED** page.

### Documentation and development

| Topic | Documentation |
| --- | --- |
| Level order, displayed numbers, and code entry points | [Level order and stable engine IDs](docs/guides/level-order.md) |
| Result formulas and judgement accounting | [Result percentages](docs/guides/result-percentages.md) |
| Level design and rhythm arrangement | [Level design guide](docs/guides/level-design.md) |
| Audio and timeline editing | [Audio studio guide](docs/guides/audio-studio.md) |
| Code structure, assets, and validation | [Development guide](docs/guides/development.md) · [Art asset index](assets/README.md) |
| Build for iOS and set up TestFlight | [iOS and TestFlight guide](docs/guides/ios-testflight.md) |
| Progress and playtests | [Weekly progress](docs/weekly-progress.md) · [Playtest log](docs/playtest-log.md) · [Changelog](docs/CHANGELOG.md) |

Some repository folders retain their original level numbers. Use the current displayed order above and the [mapping document](docs/guides/level-order.md) when navigating the source. Start from the root entry for the shared tutorial, HUD, settings, and result flow.
