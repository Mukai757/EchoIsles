# 回声群岛 · 开发入口

独立的离线增量游戏。只需此仓库。不要引入 Minecraft、启动器或远程运行时依赖。用户界面、说明和报告用简体中文，保留已有 JS 模块命名。

## 第一次接手

1. 读 [HANDOFF](docs/HANDOFF.md) 和 [TODO](TODO.md)，检查 git status 与最近一次提交，认领一个 EI 编号。多人修改请先看 [协作方式](CONTRIBUTING.md)。
2. 选择入口。平衡与机制看 [设计说明](DESIGN.md) 和 [引擎](src/engine.js)，存档看 [store.js](src/store.js) 和 [app.js](src/app.js)，界面、场景、文案按 [代码地图](docs/ARCHITECTURE.md) 分工。
3. 初始验证运行以下命令。第一条会重新生成 dist 并在内容变化时报错。工作区有他人手改的 dist 时先保留对应差异。

~~~sh
node tools/check-dist.cjs
npm test
~~~

## 必须保留的行为

- 单文件从 file:// 打开，无服务器、CDN、外部字体或遥测。运行时零网络请求。脚本顺序由 [打包器](tools/build.cjs) 定义。改 src 后由生成器写入 dist，避免直接编辑成品。
- 钱包、当轮累计和全程累计分别维护。进化只抬高点击形态并清本阶点击等级。离线结算最多 24 小时，遵循前台经济规则。修改数值时同时比较四种策略和第 25 航。
- 存档键 underneathtime.echo.harbor，当前封装版本 1。已有存档要可导入。变更格式必须有旧档样例、迁移、异常回退和多窗口测试。不要用真实玩家进度做样本。
- 动态画面关闭、减少动态效果、小屏和长数字是必测情形。交互与存档改动跑 npm run test:browser。开发依赖见 [测试手册](docs/TESTING.md)。
- test 只写 qa-output。qa 保存经过筛选的参考图片。提交前核对源文件、dist、存档兼容和界面。写明采用的测试、影响和未验证范围，更新 [交接记录](docs/HANDOFF.md)。
