# Level 04 — Roast Fish (Grill Me Maybe)

第 4 关「烤鱼」独立可玩版本，严格还原 Figma 视觉帧，基于 [SuperSonic](https://github.com/samaaron/supersonic)（SuperCollider `scsynth` AudioWorklet WASM）构建，配乐为 `assets/Kitchen Party-90bpm.mp3`（实际全拍精确 93.00 BPM，48 小节）。

## 在线试玩 / Play Online (GitHub Pages)

- **Play:** https://sd5913.github.io/321-Serve-/level04/

已内置最小化 SuperSonic 运行时（`vendor/supersonic/`），无需 `npm install` 或外部 CDN；在无 COOP/COEP 响应头的静态托管（如 GitHub Pages）下会自动切换至 `postMessage` 模式运行。

## 下载后直接打开 / Open the downloaded files

完整解压下载的文件夹后，直接双击根目录 `index.html`，在选关页进入第四关即可；也可以直接双击 `level04/index.html`。不需要安装 Node.js、启动服务器或连接网络。已在 macOS Chrome 验证。

文件模式使用 `file-runtime.js`，其中打包原始 SuperSonic 模块、WASM、音乐、采样和 SynthDef。通过内嵌模块加载，仍运行同一套音频引擎与游戏代码，不采用替代音色或改写谱面。网页模式继续走原来的模块入口，不加载该文件包。

开发者修改 `game.js`、`audio-supersonic.js` 或所打包音频资源后，运行 `node level04/build-file-runtime.cjs` 重新生成文件包，再提交二者。打包完整性测试：`node tests/level4-file-package.cjs`。

## 本地低延迟运行 / Run Locally (SharedArrayBuffer Mode)

无需安装依赖，只需本地已安装 Node.js：

- **Windows**：双击 [start.bat](start.bat)，自动启动 COOP/COEP 本地服务并打开浏览器。
- **命令行**：
  ```bash
  node level04/server.cjs
  ```
  浏览器打开 `http://127.0.0.1:4104/` 并从主菜单选第 4 关，也可直接打开 `http://127.0.0.1:4104/level04/`。直接文件打开不再依赖该服务；如需手动使用此服务，它会启用 `SharedArrayBuffer` 低延迟音频模式。

## 操作与关卡结构 / Controls & Structure

- **双键操作**：
  - 按 **`A` / `←`**（或点击/触屏画面**左半区**）在烤鱼拍喷火烤鱼（电子防风打火机/喷枪点火音效）。
  - 按 **`D` / `→`**（或点击/触屏画面**右半区**）在跳下拍让鱼跳下烤架（清脆出餐弹响音效）。
  - 待机界面按 `A` / `D` / `Space` / `Enter` 或点击任意位置开始。
- **被下一条鱼挤下效果（Figma Frame 37–42）**：在同组连击中，若未及时按 `D` 跳下（或在跳下拍误按 `A`），旧鱼会留在烤架上并在下一拍被新鱼带着 `> ‿ <` 表情从左侧撞飞；每组最后一条鱼不触发挤飞。
- **侧/背面烤鱼表情框与新 `YOU` 标识**：侧面与背面烤鱼时同步弹出波浪表情框（成功 `> <` / 失败惊恐抖动 `o ▽ o`），右侧喷枪使用新版 `YOU` 艺术字标识。
- **三段式关卡结构**：
  - **第一部分（无主 BGM 练习）**：恒定 93.00 BPM 厨房节拍，依次练习 2 条三文鱼（4 烤 + 1 跳下）与 2 条鱿鱼（2 烤 + 1 跳下）。
  - **第二部分（和弦组合，Bars 0–23）**：完整播放 `Kitchen Party-90bpm.mp3` 2 小节前奏后，连贯示范 + 玩家整组跟打。
  - **第三部分（完整合奏 + 终段同屏冲刺，Bars 24–48）**：和弦串烧组合后进入左右烤炉同步连烤冲刺。

## 目录结构 / Directory Layout

- `index.html`, `style.css`, `game.js` — 画面、双键判定、表情框、挤飞动画与三段式节拍核心逻辑
- `audio-supersonic.js` — SuperSonic 音频引擎封装 + 实时合成电子打火机点火 / 清脆跳下 / 撞飞音效（左右烤架音色统一，玩家端零起音直出）
- `assets/` — 12 张 Figma 精灵图与 UI 素材 + `Kitchen Party-90bpm.mp3`
- `vendor/supersonic/` — 精简内置 SuperSonic 运行时、WASM、17 个 SynthDef 与 10 个采样
- `server.cjs`, `start.bat` — 本地零依赖 COOP/COEP 静态服务器

