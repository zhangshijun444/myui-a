# MyUi-A

[![浏览器回归测试](https://github.com/zhangshijun444/myui-a/actions/workflows/browser.yml/badge.svg?branch=main)](https://github.com/zhangshijun444/myui-a/actions/workflows/browser.yml)

[English](README.en.md) · [版本与下载](https://github.com/zhangshijun444/myui-a/releases/latest) · [MIT 许可证](LICENSE)

给 Codex 的网页设计技能。可以从一层炭灰底纹开始，也可以做完整的响应式首页。已有项目继续使用自己的框架、文案、组件和业务逻辑。

**v1.1.0 · 2026-12-26**　[下载主题工作台 studio.html](https://github.com/zhangshijun444/myui-a/releases/latest/download/studio.html) · [下载技能包](https://github.com/zhangshijun444/myui-a/releases/latest/download/myui-a.zip)

双击打开工作台。按 `/` 搜索 `lumen`，点「失败」再「重试」，看看筛选条件是否还在。换一组按钮颜色，检查文字对比度和窄屏布局，最后把两套主题下载成一份 CSS。无需安装 Codex 也能试用。

[![主题工作台。左侧设置两套主题、按钮色和圆角，右侧预览可搜索、可重试的构建列表。](assets/studio-preview.png)](https://github.com/zhangshijun444/myui-a/releases/latest/download/studio.html)

## 预览示例

| 想做什么 | 打开哪个文件 | 试一下 |
| --- | --- | --- |
| 给现有面板配色 | [主题工作台接入](references/theme-studio.md) | 为深浅主题分别选色，保存 JSON 供下次修改。将导出的 `.mua-console` 变量连接到现有组件。 |
| 调一个背景 | [下载单文件 lab.html](https://github.com/zhangshijun444/myui-a/releases/latest/download/lab.html) | 双击打开，改配色、光晕、网格强度和间距，再复制或下载 CSS。关闭波纹，选「冰川」回到首页底纹。 |
| 看完整首页 | [下载源代码 ZIP](https://github.com/zhangshijun444/myui-a/archive/refs/heads/main.zip) | 解压后打开 `assets/starter.html`，同目录保留 `myui-a.css` 和 `starter.js`。选中 Chat，按 → 切换到 Responses，试着复制请求。 |
| 改已有页面 | [局部接入指南](references/integration.md) | 把背景放进一个独立装饰层，保留原有表单、路由和点击区域。 |

三个示例都支持中英文、深浅主题和离线使用，无需构建、远程字体、API 密钥或后端。[背景实验室预览](assets/lab-preview.png)展示背景调节，它导出当前背景。工作台的数值只计算实色按钮与文字这一对颜色的对比度。列表状态、请求、响应和指标均为本地演示。

## 安装到 Codex

只安装一次。可下载 [myui-a.zip 技能包](https://github.com/zhangshijun444/myui-a/releases/latest/download/myui-a.zip)，把解压得到的 `myui-a` 文件夹放入用户目录的 `.agents/skills/`，确保入口为 `.agents/skills/myui-a/SKILL.md`。只在一个项目使用时，改放到该仓库的 `.agents/skills/`。[Codex 技能目录说明](https://developers.openai.com/codex/skills/)

也可以用 Git 安装，便于之后更新。以下命令适用于 PowerShell、macOS 和 Linux 的常用终端。

```sh
git clone https://github.com/zhangshijun444/myui-a.git "$HOME/.agents/skills/myui-a"
```

已有旧版时，优先在原目录更新，避免重复安装。通过 Git 安装且工作区干净时可执行 `git -C "$HOME/.agents/skills/myui-a" pull --ff-only`。手动安装的版本请先备份本地改动。技能未出现时重启 Codex。

## 试用提示词

**只改首屏背景**

```text
用 $myui-a 只改当前首屏的背景。保留原有文案、按钮、路由和布局。
使用炭灰底、12% 光晕和 64px 遮罩网格，不要波纹。检查手机上的点击和折行。
```

**接入导出的主题**

```text
用 $myui-a 把 myui-a-theme.css 接到查询面板。沿用现有主题开关和按钮组件，
只映射需要的变量。用同一个关键词测试失败后重试，检查相邻面板不受影响。
```

**改已有工具**

```text
用 $myui-a 改造订单查询页。沿用现有组件、查询和重试逻辑。
检查长单号、空结果与错误提示，确认 390px 下可以用键盘完成查询。
```

**新建首页**

```text
使用 $myui-a 为我的开发工具设计响应式首页。用项目真实的输入与结果做演示，
支持深浅主题和减少动态效果。检查 390px、1280px 以及布局切换处。
```

## 设计与维护

- [技能入口](SKILL.md) · [首页设计规范](references/design-system.md) · [背景与配色配方](references/background-and-color.md)
- [浏览器回归测试](tests/README.md)覆盖布局、主题、键盘、轮播、失败恢复、剪贴板回退、JSON 导入及导出样式独立使用。只有开发测试需要 Playwright。
- 欢迎提交 [Issue（问题反馈）](https://github.com/zhangshijun444/myui-a/issues)，请附浏览器、视口宽度、复现步骤和预期效果。提交合并请求时说明改动与测试结果。

视觉研究参考了 [7maooAPI 公开首页](https://api.7maoo.com/) 2026-10-18 的未登录状态。实现与预览图均出自本项目，不包含原站截图、脚本或品牌素材。双方无隶属或背书关系。详见[观察记录](references/source-observations.md)和[来源说明](NOTICE.md)。使用、修改或分发请保留 [MIT 许可及版权声明](LICENSE)。
