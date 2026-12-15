# 小城人生 · 晴海镇

在一座临海的小城过日子。地图以步行路线连接八个地点，手机里有会过期的邀约。主角从 18 岁开始生活，上一代的成年子女可以继承部分财产。

## 运行

浏览器打开 dist/index.html，或者从项目目录执行 `python -m http.server 8000 --bind 127.0.0.1 --directory dist`。地图在窄屏可以左右滑动，也可以点「地点」直达。

- `npm test` 用 Node.js 跑经济、剧情、房租、生意、时间和人际关系测试，无需安装依赖。
- `npm run build` 生成可独立运行的「小城人生.html」，将插画内嵌为本地资源。
- 可选浏览器回归需要 Playwright 和 Chrome。新建 output/playwright 目录，构建后运行 node browser-test.cjs、node free-ui.cjs、node age-test.cjs、node rent-ui.cjs。旧像素版仅用于存档迁移测试。

## 源文件

- dist/world.js 管理时钟、精力、街坊日程、邀约、家庭背景和代际交接。
- dist/city.js 管理街道移动、场景、手机、通讯录、拍照和时间控制。
- dist/engine.js 管理工作、家庭、房产、经济周期和月末结算。dist/story.js 和 dist/rent.js 负责剧情与可选房租挑战。
- dist/game.js、dist/money.js、dist/free.js 和 dist/view.js 提供存档、对话框、交易、摆摊和记录。
- dist/style.css、dist/icons.js 及五张插画构成界面。night.png 和 day.png 是同一街区的昼夜版本。

浏览器使用 localStorage 的 sunnytown.life.v1 存档，旧进度首次转换时会尝试保留 .beforeCity 备份。自动进度与手动进度分开，换设备、域名或浏览器不会自动同步。GitHub 和私有试玩站点单独维护。

### 晴海交易所
在自由逛街版里打开「手机 → 股票」：六个行业、十二只股票，每月六轮盘中行情。看盘和交易不消耗游戏时间；月底结算后重新开盘。同一个网址里的旧持仓、成本和历史行情会保留。

运行 `npm test` 验证旧存档和盘中交易，运行 `npm run build` 从当前源码刷新单文件离线版。
