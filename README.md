# 91games

[游戏大厅](https://mindcarver.github.io/91games/) · [中国象棋残局闯关](https://mindcarver.github.io/91games/?app=xiangqi)

打开浏览器即可游玩，无需注册。关卡进度和未完成的棋局保存在当前浏览器。

## 中国象棋

执红先行，每步都要将军。12 道残局分为一步杀到四步杀，黑方会自动寻找解围方法。点击红子后，圆点表示可走，圆圈表示可吃。可提示、悔棋、重来，过关后可返回选关重玩。

## 五子棋

在大厅点击「五子棋」。15 路棋盘，黑先白后，无禁手，横、竖或斜向连成五子及以上即胜。人机对战中你执黑，悔棋撤回一回合。同屏双人每次悔一手。两种模式分别在本地保存进度。

## [云间跃](https://mindcarver.github.io/91games/?app=jump)

按住画面或空格蓄力，金条到白线时松手。落在下一座浮岛得 1 分，正中靶心得 2 分。

## [星港突围](https://mindcarver.github.io/91games/?app=port)

方向键或 A、D 移动，空格跳跃，按住 J 连射。手机可同时按住移动和射击。跳过红色光弹，击败关底守卫。两款街机游戏分别保存本机最高分。

## 本地运行

使用 Node.js 22 或更高版本，无需安装项目依赖。

- `npm run dev` 启动本地开发服务，访问 http://127.0.0.1:5173/
- `npm test` 检查走棋规则、关卡可解性、最短步数、唯一首着、存档恢复、五子棋规则与电脑应手、跳跃落点及星港通关
- `npm run build` 生成可直接双击打开的 `dist/index.html`

## 结构与发布

- `src/main.js` 管理大厅、URL 参数、操作和音效。
- `src/apps/xiangqi/` 包含棋盘、规则、求解、关卡数据和对局状态。
- `src/apps/gomoku/` 包含五子棋规则、电脑选点和对局界面。
- `src/apps/arcade/` 包含云间跃和星港突围的游戏逻辑、绘制与输入。
- `src/scene.js` 绘制山水背景，`src/style.css` 处理桌面与手机布局。
- `scripts/build.js` 将模块和样式内联成单个 HTML 文件。添加游戏时需同步更新模块列表，避免模块顶层重名。
- 推送到 main 后，GitHub Actions 运行测试并构建，通过后部署到 GitHub Pages。拉取请求只运行测试和构建。
