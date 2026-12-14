# 小城人生

晴海镇暗色漫画版。主角有五个年龄阶段，八位街坊各有固定头像。继续使用原创漫画形象，避免真人肖像。

网页入口为 dist/index.html。直接编辑 dist 中的 HTML、JS、CSS 和三张插画。游戏没有后端，使用当前浏览器的 localStorage 自动保存，存档键为 sunnytown.life.v1。保留旧存档兼容。

- free.js 管理自由开局、摆摊和街区探索。
- rent.js 管理可选三晚房租挑战，使用 node rent-test.cjs 验证。旧存档可选择独立备份后再挑战。
- engine.js 管理每月结算、工作风险、经济周期、股市和住房。
- story.js 管理分支、跨月事件和结局。新分支需要能在不中断老存档的情况下恢复。
- game.js 和 money.js 管理弹窗和操作。
- view.js、icons.js、style.css 管理主界面和适配。

在 Codex 云端或本地使用 Node.js，基础测试与构建无需安装依赖。运行 npm test 和 npm run build 即可测试并生成离线版。

也可在项目根目录运行 node test.cjs、node free-test.cjs、node rent-test.cjs 和 node story-test.cjs。使用 node build.cjs 生成单文件离线版。可选浏览器测试需要已安装的 Chrome 和 Playwright，在构建后创建 output/playwright 目录并运行 node browser-test.cjs、node age-test.cjs、node free-ui.cjs 和 node rent-ui.cjs。像素版仅用于老存档迁移验证。

线上静态目录为 dist，仓库根目录的脚本、说明和旧版无需对外提供。更新后检查手机和桌面视图，未经授权保持访问范围为仅所有者。
