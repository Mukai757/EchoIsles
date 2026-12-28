# 从一次织时到下一次远航

## 主路径

1. [atlas.js](../src/atlas.js) 给出钟、进化阶段、路线、学派和叙事常量。[engine.js](../src/engine.js) 通过 fresh 初始化，decode 归一化导入数据。模拟脚本直接调用同一套函数。
2. [app.js](../src/app.js) 收集点击、键盘、可见性变化和最后结算时间。tap、advance、idle 改变经济，check 检测成就。spot 与 trade 共用市场状态，sail 结算航程。
3. [ui.js](../src/ui.js)、[cards.js](../src/cards.js)、[dialogs.js](../src/dialogs.js) 呈现视图。按钮通过 data-do 派发动作。新增动作需要同时检查按钮可用性与引擎内的条件。
4. [store.js](../src/store.js) 的 Vault 管理本地写入权和快照。app 按需保存、导出、恢复。双开时一个窗口持有写入权，另一个窗口只能等待或显式接管。
5. [打包器](../tools/build.cjs) 检查脚本语法，再按 files 数组将 CSS 和 JS 注入 [index.html](../src/index.html) 的两个标记。不可引入运行时模块下载或裸的脚本结束标签。

## 状态和兼容

| 数据 | 规则 | 首选测试 |
| --- | --- | --- |
| now、total、life | 可消费余额、当轮累计、跨轮累计。购买不能让已达成的解锁倒退 | [engine](../test/engine.cjs) |
| 等级与生成器 | 点击进化不重置计时器和钱包。购买批量报价与逐台计算应一致 | [模拟](../test/sim.cjs) |
| 远航与结局 | 满足条件才重置当轮。永久货币、学派、收藏保留，誓约可改变奖励 | [长线](../test/endurance.cjs) |
| save、anchor、backup | 主档、出航前快照、备用档各自保留，不互相顶替 | [恢复](../test/recovery.cjs) |
| rollback、repair、owner | 替换前备份、恢复辅助与多标签页写入权 | [交互](../test/play.cjs) |

## 显示层

[stage.js](../src/stage.js) 负责时钟、昼夜与海面，[islets.js](../src/islets.js) 负责岛屿，[icons.js](../src/icons.js) 提供图标，[postcard.js](../src/postcard.js) 生成结局卡，[audio.js](../src/audio.js) 处理浏览器声音。布局在 [style.css](../src/style.css)。美术、交互和经济测试可分支并行，最后由一人重建 HTML。设计选择及范围见 [DECISIONS](DECISIONS.md)。
