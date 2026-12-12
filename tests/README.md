# 浏览器回归测试 / Browser tests

在仓库根目录执行。需要 Node.js、npm 和 Playwright，两个示例本身无需安装依赖。

From the repository root, install Playwright for development only. Both demos run without it.

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node tests/starter.cjs
node tests/lab.cjs
```

已有 Chrome 或 Edge 时，可将环境变量 `CHROME_PATH` 设为浏览器可执行文件的绝对路径，跳过下载 Chromium。测试在离线浏览器上下文中打开本地文件。剪贴板写入由测试模拟，不访问系统剪贴板。

Set `CHROME_PATH` to an installed Chrome or Edge executable to skip the Chromium download. Tests load local files offline and mock clipboard writes.

- `starter.cjs` 检查 16 种宽度下的中文深色和英文浅色布局、系统主题、菜单、键盘、协议示例一致性、轮播中断、复制回退和禁用脚本。
- `lab.cjs` 检查 8 种宽度的双语布局、主题独立设置、滑块、配色、波纹、下载与复制。将实际下载的 CSS 加载到另一张空白页，比对两页计算样式，并检查宿主按钮可点击。

自动化通过后仍应目视检查窄屏排版、明暗层次和键盘焦点。浏览器模拟无法替代真机及辅助技术测试。
