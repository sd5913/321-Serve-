# 321 Serve!

一款以厨房动作为节拍的音乐游戏。听机器出饭，跟着拍点捏饭、扫走，也别把海绵当饭团。

[试玩指南](docs/guides/play.md) · [文档目录](docs/README.md) · [每周开发记录](docs/weekly-progress.md) · [Figma 原始设计](https://www.figma.com/design/wDOcRmw9hqUAvnOOdLzmeV/HP?node-id=0-1&p=f)

## 开始试玩

打开[在线试玩](https://sd5913.github.io/321-Serve-/)，或下载／克隆仓库后用浏览器打开 [index.html](index.html)。在首页进入选关，选择关卡并点击 **START**。

### 教程说明与操作对照（第一、二关）

**当前教程按手机横屏操作编写，文字和图示只介绍触屏手势；电脑网页版仍支持原有键盘操作。** 手机手势和电脑按键对应相同的游戏动作，教程练习和正式关卡均适用。

| 关卡 | 动作 | 手机触屏操作 | 电脑网页版按键 |
| --- | --- | --- | --- |
| Level 1 · Rice Rice Baby | 捏饭／塑形 | 点按游戏区域任意位置 | **A** |
| Level 1 · Rice Rice Baby | 向下扫走饭团／海绵 | 在游戏区域向下滑动 | **D** |
| Level 2 · Catch Me If You Can | 向左跳 | 点按屏幕左半边游戏区域 | **A** |
| Level 2 · Catch Me If You Can | 向右跳 | 点按屏幕右半边游戏区域 | **D** |
| Level 2 · Catch Me If You Can | 向上跳 | 在游戏区域向上滑动 | **W** |
| Level 4 · Grill Me Maybe | 喷火烤鱼 | 点按屏幕左半边烤架区域 | **A** / **←** |
| Level 4 · Grill Me Maybe | 鱼跳下烤架 | 点按屏幕右半边烤架区域 | **D** / **→** |
| 全部关卡 | 暂停 | 点按暂停按钮 | **Esc**，或点击暂停按钮 |

第一关有四段教学，第二关分为左右跳、上跳两段；先阅读说明、观看示范，再练习，未通过会重新示范。可用 **SKIP TUTORIAL** 跳过教程。第二关正式游玩时，观察电视中的鱼，并按提示的方向和节奏操作。详细流程见[手机教程说明](docs/guides/mobile-tutorials.md)。

## 从这里开始

| 想做什么 | 文档 |
| --- | --- |
| 看关卡风格、拆动作和编排节拍 | [关卡设计指南](docs/guides/level-design.md) |
| 替换声音、对齐拍点和保存音频 | [调音台指南](docs/guides/audio-studio.md) |
| 找代码和素材、验证改动 | [开发与迭代指南](docs/guides/development.md) |
| 记录试玩和查阅历史 | [试玩记录](docs/playtest-log.md) · [更新记录](docs/CHANGELOG.md) |

---


## Level 3 — Sashimi Shimmy / 第三关：寿司制作

**▶ PLAY (level3): https://sd5913.github.io/321-Serve-/assets/level3/play.html**

Play: https://sd5913.github.io/321-Serve-/assets/sushi-making/index.html  
Alternate entry: https://sd5913.github.io/321-Serve-/assets/level3/index.html

**Background music (standalone MP3):** [`final_bgm.mp3`](final_bgm.mp3) · https://sd5913.github.io/321-Serve-/final_bgm.mp3

Both entries also carry a copy at `<entry>/assets/final_bgm.mp3`.

## Level 4 — Grill Me Maybe / 第四关：炙烤三文鱼与鱿鱼

Play: https://sd5913.github.io/321-Serve-/level04/（也可从首页选关第 4 关 **GRILL ME MAYBE** 直接进入）

详情见 [level04/README.md](level04/README.md)。

---

## English

A rhythm game built around kitchen actions. Listen to the rice machine, pinch and sweep to the beat, and watch out for sponges disguised as rice balls.

[Play guide](docs/guides/play.md) · [Documentation](docs/README.md) · [Weekly development record](docs/weekly-progress.md) · [Original Figma design](https://www.figma.com/design/wDOcRmw9hqUAvnOOdLzmeV/HP?node-id=0-1&p=f)

### Start playing

Open the [online game](https://sd5913.github.io/321-Serve-/), or download/clone this repository and open [index.html](index.html) in your browser. Enter level selection from the home screen, choose a level, and select **START**.

### Tutorial instructions and control mapping (Levels 1 and 2)

**The current tutorials are written for phones in landscape orientation and explain touch gestures only. The desktop web version still supports the original keyboard controls.** Touch gestures and keyboard inputs trigger the same actions in both tutorial practice and formal play.

| Level | Action | Phone touch gesture | Desktop web keyboard |
| --- | --- | --- | --- |
| Level 1 · Rice Rice Baby | Pinch / shape rice | Tap anywhere in the play area | **A** |
| Level 1 · Rice Rice Baby | Sweep rice / sponge away | Swipe down in the play area | **D** |
| Level 2 · Catch Me If You Can | Jump left | Tap the left half of the play area | **A** |
| Level 2 · Catch Me If You Can | Jump right | Tap the right half of the play area | **D** |
| Level 2 · Catch Me If You Can | Jump up | Swipe up in the play area | **W** |
| Level 4 · Grill Me Maybe | Torch / roast fish | Tap the left half of the grill area | **A** / **←** |
| Level 4 · Grill Me Maybe | Hop fish off grill | Tap the right half of the grill area | **D** / **→** |
| All levels | Pause | Tap the pause button | **Esc**, or click the pause button |

Level 1 teaches four patterns. Level 2 has two lessons: left/right jumps and upward jumps. Read the explanation, watch the demonstration, then practice; an unsuccessful attempt replays the demonstration. **SKIP TUTORIAL** goes straight to the count-in. During Level 2 formal play, watch the fish on the TV and follow their direction and rhythm. See the [mobile tutorial notes](docs/guides/mobile-tutorials.md) for details.

### Where to start

| What you want to do | Documentation |
| --- | --- |
| Explore the level style, break down actions, and arrange rhythm patterns | [Level design guide](docs/guides/level-design.md) |
| Replace sounds, align timing, and save audio | [Audio studio guide](docs/guides/audio-studio.md) |
| Find code and assets, and verify changes | [Development and iteration guide](docs/guides/development.md) |
| Record playtests and review project history | [Playtest log](docs/playtest-log.md) · [Changelog](docs/CHANGELOG.md) |

