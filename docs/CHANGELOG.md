# 更新记录

## 2026-12-01 · DEMO stamp and shared HUD

- Integrated approved animated DEMO stamp assets and upper-area random placement; sound hook prepared.
- Unified confirmation dialogs, footer alignment, SKIP, formal COMBO and Level 1 rail/bounce visuals.
- Updated weekly development and playtest records; gameplay/music unchanged.

现行操作见[试玩指南](guides/play.md)。原始说明与早期细节见[旧版 README 存档](archive/README-before-reorganization.md)。

## 2026-11-24 · 饭团谱面、音频和浏览器表现

- 把饭团关卡对齐到录音，形成约 77 秒、44 组、90 个操作点。选关页接入新版饭团关卡和四项教学。[选关与游戏整合](https://github.com/sd5913/321-Serve-/commit/38b92bf)
- 自动播放出场提示，按键即时触发捏、扫或挤海绵音效。教学背景音乐在同一项内循环，换项从头播放。
- 三连换成《弹出加捏三下加拍走》音源，最后一拍从约 3.03 秒移到 3.19 秒。新音源的动作声与教学背景音乐分轨。
- 调音台波形推迟到打开时生成。限制大窗口画布的渲染分辨率，把整屏调色移到静态界面，减少首页和游戏里的绘制开销。[开局优化](https://github.com/sd5913/321-Serve-/commit/5d69435) · [音频和大窗口优化](https://github.com/sd5913/321-Serve-/commit/c4ee16f)

<details>
<summary>展开早期版本 · 2026-11-05 至 2026-11-19</summary>

| 日期 | 里程碑 |
| --- | --- |
| 11-19 | 从单键原型迭代到 A 捏、D 扫，加入故障反弹、三连和海绵。保留 Godot 编辑原型和后续试玩记录 |
| 11-16 | 接入开场、教学、倒计时、判定、暂停、设置、退出和结算画面；加入六格判定 HUD 和音量设置 |
| 11-12 | 将首页确定的字形与色彩扩展到整套界面和独立组件 |
| 11-05 至 11-09 | 对比六个首页方案，确定粗重倾斜标题、深蓝描边和米白字面 |

早期版本的关卡时长、拍点和按键见[原始记录](archive/README-before-reorganization.md)。

</details>
