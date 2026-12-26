# 从工作台接入两套主题

[主题工作台](../assets/studio.html) 是可选的离线示例。用户已经给出设计变量时，先对照变量的用途，保留项目现有的命名、作用域和切换逻辑。仅调背景时改用[背景实验室](../assets/lab.html)。

## 选色与交接

1. 分别选「深色」「浅色」，用色板或输入六位十六进制颜色，调整圆角。输入不完整时暂时停用导出，按 Esc 恢复已生效的值。
2. 按 `/` 聚焦搜索，输入 `lumen`，切到「失败」并按「重试」。加载后应仍只有 Lumen API。输入 `xyz` 查看空结果，再清空搜索。点「加载中」可停在该状态，点「显示结果」退出。点「列表」会清除筛选。
3. 切换到 390 px。它限制的是**预览容器的最大宽度**，底部显示实际宽度。再用真实目标页检查窄屏输入、键盘焦点和溢出。示例以本地数据模拟网络状态。
4. 下载 CSS 后可直接使用两组变量。保存 JSON 留给工作台再次编辑。JSON 只保存两套主色、圆角和格式版本，不包含搜索词或界面语言。导入替换两套主题，重置也同时作用于两套。关闭页面前保存要保留的方案。

## 最小接入

把 `myui-a-theme.css` 放到项目静态样式目录，按项目方式引入。给实际组件容器添加 `mua-console`，将原有主题状态映射到**同一个元素**的 `data-theme` 属性。默认深色，`data-theme="light"` 选择浅色。导出的 CSS 只定义变量。下例中的类名换成项目原有选择器。

```html
<link rel="stylesheet" href="./myui-a-theme.css">
<section class="orders mua-console" data-theme="light">
  <!-- 保留已有的表单、结果列表、事件及重试逻辑 -->
</section>
```

```css
.orders.mua-console {
  color: var(--mua-ink);
  background: var(--mua-bg);
}
.orders .query-panel {
  background: var(--mua-panel);
  border: 1px solid var(--mua-line);
  border-radius: var(--mua-radius);
}
.orders .submit {
  background: var(--mua-brand);
  color: var(--mua-on-brand);
  border: 1px solid var(--mua-ink);
  border-radius: var(--mua-radius);
}
.orders .submit:focus-visible {
  outline: 3px solid var(--mua-ink);
  outline-offset: 3px;
}
```

- `--mua-sub` 用于次要文字，`--mua-good` 用于成功图标，搭配状态文本。`--mua-plot` 用于面板上的折线。主色与面板的计算对比度小于 3 时，折线使用正文色。
- 「按钮文字对比度」按 sRGB 相对亮度计算黑字和白字在实色主背景上的对比度，选较高的一项。它只覆盖这一对颜色。渐变、透明度、悬停、禁用态、焦点、其他文字和目标应用的层叠样式需另行检查。
- 宿主已经用 `.dark`、组件属性或主题服务控制颜色时，按需改写两组选择器或映射到现有变量。CSS Modules（局部样式模块）要确保样式与模板里的类名一致。跨容器挂载的弹层单独检查变量继承。

## 验收

先记录改动前同一条查询的结果与请求次数。改动后用相同条件复测。慢请求后立即修改条件，核对旧结果不会覆盖新结果。重试应保留输入，只有当前请求成功才能展示成功态。再切换两套主题，检查长内容和焦点环，确认容器外相邻按钮的计算样式未变。把示例验证和实际后端验证分开记录。
