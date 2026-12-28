# 构建与验证

使用 Node.js 24 和 npm，进入仓库根目录。页面直接用浏览器打开，本地测试用独立的浏览器上下文，避免触及玩家的存档。

| 场景 | 命令 | 预期 |
| --- | --- | --- |
| 初次接手 | `node tools/check-dist.cjs` | 提交的单页与源码一致，不引用外部脚本或样式 |
| 修改后重建 | `npm run build` | dist 中生成一个 HTML |
| 经济、存档、进度 | `npm test` | 10 组引擎检查、4 种策略及 25 航长线模拟通过 |
| 远航策略 | `node test/sim.cjs` | 比较每航耗时。速度不同要解释，不能仅看能否结束 |
| 存档恢复 | `node test/recovery.cjs` | 四种存储异常均能恢复或降级 |
| 全部回归 | `npm run test:browser` | 包括单元、交互、离线、六种场景、窄屏、双开和结局卡 |

## 浏览器环境

~~~sh
npm ci --ignore-scripts
npx playwright install chromium
npm run test:browser
~~~

Linux 系统缺少图形依赖时，按环境要求使用 npx playwright install --with-deps chromium。已有 Chrome、Edge 或 Chromium 时也可设置 CHROME_PATH 指向可执行文件。测试优先使用指定路径，然后探测常见系统安装位置，再使用 Playwright 下载的 Chromium。测试浏览器包由 package-lock.json 固定，不使用机器私有工具目录。

- 自动截图默认写入 qa-output，可用 ECHO_QA_DIR 覆盖。测试前确保目标目录不是存档目录。脚本拦截页面的 HTTP(S) 请求。
- 测试生成的截图不要自动替换 qa 下的基线。画面失败先看截图、Playwright 版本、字体、系统缩放和测试用的浏览器，再决定是否修改断言。
- 仅运行浏览器子脚本前先执行 npm run build。完整细节和历史模拟数据见 [QA](../QA.md)。

## 手工复查

在一个新浏览器配置中断网打开 dist 单页。按住钟面，购买时钟，刷新并比对累计收入。导出进度后在另一份临时配置导入。两窗口接管后先前窗口应暂停写入。最后关闭动态效果，在 320 像素窄屏复查市场和编织盘，不要在玩家唯一的真实存档上执行重开。
