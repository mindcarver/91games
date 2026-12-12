# 91games

[游戏大厅](https://mindcarver.github.io/91games/) · [中国象棋残局闯关](https://mindcarver.github.io/91games/?app=xiangqi)

打开浏览器即可游玩，无需注册。关卡进度和未完成的棋局保存在当前浏览器。

## 中国象棋

执红先行，每步都要将军。12 道残局分为一步杀到四步杀，黑方会自动寻找解围方法。点击红子后，圆点表示可走，圆圈表示可吃。可提示、悔棋、重来，过关后可返回选关重玩。

## 本地运行

使用 Node.js 22 或更高版本，无需安装项目依赖。

- `npm run dev` 启动本地开发服务，访问 http://127.0.0.1:5173/
- `npm test` 检查走棋规则、关卡可解性、最短步数、唯一首着及存档恢复
- `npm run build` 生成可直接双击打开的 `dist/index.html`

## 结构与发布

- `src/main.js` 管理大厅、URL 参数、操作和音效。
- `src/apps/xiangqi/` 包含棋盘、规则、求解、关卡数据和对局状态。
- `src/scene.js` 绘制山水背景，`src/style.css` 处理桌面与手机布局。
- `scripts/build.js` 将模块和样式内联成单个 HTML 文件。添加游戏时需同步更新模块列表，避免模块顶层重名。
- 推送到 main 后，GitHub Actions 运行测试并构建，通过后部署到 GitHub Pages。拉取请求只运行测试和构建。
