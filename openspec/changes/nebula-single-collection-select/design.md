# Design: nebula-single-collection-select

## 现状（代码锚点，client.js）

- 选择状态：`sel`（数组）；写盘点三处 `nebulaCollections`——消失集合清理（~3347）、恢复默认（~3365）、工具栏点击（~3500）。
- 工具栏 UI：复选框列表（drawn box，注释明确说明不能用真 checkbox 的原因——label 双触发）。
- `readConfig` 白名单：`nebulaCollections` 已放行（数组过滤），字段名保留则白名单**零改动**。

## 方案

**数据层：字段名与存储形态不动，值域收窄。** `nebulaCollections` 恒为 `[name]` 或 `[]`。理由：`readConfig` 白名单是历史踩坑重灾区（B11），不动它风险最低；旧持久化值天然可读（多元素数组取首个有效项即完成迁移，无需显式迁移代码）。

**UI 层：复用现有下拉样式。** client.js 已有下拉范式（星系形状选择器 `nebulaShape` 的 SelectField / 自定义下拉），单选集合选择器照同一模式实现：收起态显示当前名 + ▾ 箭头，展开态为绝对定位列表，点选项 `setSel([n])` + `writeConfig` + `loadCollection([n])`；点已选项只收起。

**状态层：`sel` 仍为数组**（`loadCollection(sel)`、搜索等下游逻辑签名不变，只是恒单元素），把"数组"当作单值的容器，改动面最小——这是 B33 教训的应用：一次只动一层（这轮只动 UI 与选择语义，不动加载管线）。

## 风险与对策

- 点击外部收起下拉：加 document click 监听（挂载 effect，卸载清理——沿用现有监听器清理纪律）。
- 切换集合时旧搜索命中残留：`loadCollection` 已重置 nebulaCache.hits 走桥（nebulaNotify），确认切换路径会清 `setNebulaHits`；若已有此行为则零改动，验证即可。
- 不重载 HMR 半成品：client.js 编辑一次性完成（AGENTS.md 已知坑），完成后 `node --check` + set_plugin false→true。

## 不做

- 不做多星系/分面渲染（B33 已否决）。
- 不改 `readConfig` 白名单与 STORE_KEY。
- 不动渲染引擎、聚类、自转。
