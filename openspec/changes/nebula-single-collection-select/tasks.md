# Tasks: nebula-single-collection-select

## 1. UI 与交互

- [x] 1.1 星云工具栏集合选择器改为单选下拉：原生 `<select>`（与形状/距离/协议下拉同一范式），点选即换、点已选无副作用、键盘与 Esc 免费获得
- [x] 1.2 移除复选框列表及"取消勾选到空选"路径；选中恒为 `[n]`
- [x] 1.3 locale：en `nebulaPick` 改单数（zh 无需改）；未新增键，复用现有键

## 2. 选择状态与持久化

- [x] 2.1 三处 `nebulaCollections` 写盘点收窄为单元素数组；旧多选值取「第一个仍存在的项」迁移（审查 M1：原先取 `remembered[0]`，该项已删时会跳到无关集合并覆盖存储）
- [x] 2.2 挂载恢复：持久化选择有效则恢复，否则回退列表第一个集合
- [x] 2.3 服务端集合消失时自动回退第一个集合并重新加载
- [x] 2.4 确认切换集合时旧搜索命中被清空（nebulaNotify 桥 / nebulaCache.hits）

## 3. 验证与发布

- [x] 3.1 `node --check client.js`（一次成文，避免 HMR 半成品）
- [ ] 3.2 手工走查三个 Scenario：切换集合、点已选无副作用、重开恢复上次选择；旧多选 localStorage 数据迁移
- [x] 3.3 `npm pack --dry-run` 核对（15 文件、无新增文件）；版本号 0.4.4 → 0.4.5
- [x] 3.4 BUGLIST/AGENTS.md 如有新坑则补录（B34 迁移覆盖丢失、B35 手搓面板）；commit + push
