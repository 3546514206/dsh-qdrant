# Proposal: nebula-single-collection-select

## Why

星云工具栏的集合选择器目前是多选（复选框列表），多集合合并进同一个星系。用户在 2026-12-01 的多星系改造（B33）中确认"多集合分星系"方向不可行，且多集合挤进一个星系本身语义混乱（预算按比例分配、位置随机）。用户拍板：**集合下拉框只支持单选**。单选让"一个星系 = 一个集合"的映射清晰，也消除了多集合合并带来的复杂度（比例预算、逐集合配色混杂）。

## What Changes

- 星云工具栏的集合选择器从多选复选框列表改为**单选下拉**：点开列表、点一项即选中并立刻重载该集合的星云，再无"勾选多个"状态。
- 选中项始终高亮；不允许取消到空选（星云永远恰好有一个集合在展示）。
- 配置存储字段 `nebulaCollections` 保留（localStorage key `dsh-qdrant.connection` 不变），但值恒为**长度 ≤1 的数组**——兼容旧持久化数据（多于一个的历史选择取第一个有效项），不改 `readConfig` 白名单。
- 会话缓存 `nebulaCache.name` 相应只存单个集合名。
- 搜索（语义搜索命中的集合）跟随当前唯一选中集合。

## Capabilities

### nebula-collection-selector

星云视图选择目标集合的交互：单选下拉、即时重载、持久化与迁移。

## Impact

- `client.js`：NebulaView 工具栏选择器 UI（复选框列表 → 单选下拉）、选择状态效应（3 处 `nebulaCollections` 写盘点）、`runSearch`/加载逻辑（`sel` 恒单元素或空）。
- `locale/zh.json` + `locale/en.json`：若新增提示文案（如占位项）需加键；现有键尽量复用。
- 不影响：星云渲染引擎、向导、设置页、集合列表页。
