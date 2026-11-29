# Level 04 — Roast Fish (Grill Me Maybe)

第 4 关「烤鱼」独立可玩版本，严格还原 Figma 视觉帧，基于 [SuperSonic](https://github.com/samaaron/supersonic)（SuperCollider `scsynth` AudioWorklet WASM）构建，配乐为 `assets/Kitchen Party-90bpm.mp3`（实际全拍精确 93.00 BPM，48 小节）。

## 在线试玩 / Play Online (GitHub Pages)

- **Play:** https://sd5913.github.io/321-Serve-/level04/

已内置最小化 SuperSonic 运行时（`vendor/supersonic/`），无需 `npm install` 或外部 CDN；在无 COOP/COEP 响应头的静态托管（如 GitHub Pages）下会自动切换至 `postMessage` 模式运行。

## 本地低延迟运行 / Run Locally (SharedArrayBuffer Mode)

无需安装依赖，只需本地已安装 Node.js：

- **Windows**：双击 [start.bat](start.bat)，自动启动 COOP/COEP 本地服务并打开浏览器。
- **命令行**：
  ```bash
  node level04/server.cjs
  ```
  浏览器打开 `http://127.0.0.1:4104/`（启用 `SharedArrayBuffer` 低延迟音频模式）。

## 操作与关卡结构 / Controls & Structure

- **操作**：按 `Space` / `Enter` / `Z` / `J` / `K` 或点击 / 触屏画面开始并喷火烤鱼。
- **第一部分（无主 BGM 练习）**：恒定 93.00 BPM 厨房节拍，依次练习 2 条三文鱼（正面 → 侧面 → 背面 → 侧面，4 拍）与 2 条鱿鱼（正面 → 背面，2 拍）。
- **第二部分（和弦组合，Bars 0–23）**：完整播放 `Kitchen Party-90bpm.mp3` 2 小节前奏后，连贯示范 + 玩家整组跟打（三文鱼/鱿鱼多条连击组合）。
- **第三部分（完整合奏 + 终段同屏冲刺，Bars 24–48）**：和弦串烧组合后进入左右烤炉同步连烤冲刺。
- **拍点与反馈**：鱼跳上烤炉与跳下烤炉均落在完整整数拍上，跳上/跳下拍保持不按不受干扰；烤鱼拍提供提前抢拍容错、零起音直出打击音效与即时变熟重绘反馈。

## 目录结构 / Directory Layout

- `index.html`, `style.css`, `game.js` — 画面与三段式节拍核心逻辑
- `audio-supersonic.js` — SuperSonic 音频引擎封装 + 玩家零起音直出打击反馈音效
- `assets/` — 10 张 Figma 精灵图 + `Kitchen Party-90bpm.mp3`
- `vendor/supersonic/` — 精简内置 SuperSonic 运行时、WASM、17 个 SynthDef 与 10 个采样
- `server.cjs`, `start.bat` — 本地零依赖 COOP/COEP 静态服务器
