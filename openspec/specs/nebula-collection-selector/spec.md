# nebula-collection-selector Specification

## Purpose
TBD - created by archiving change nebula-single-collection-select. Update Purpose after archive.

## Requirements

### Requirement: 单选下拉选择集合

星云工具栏 SHALL 提供一个单选下拉选择器，用于选择星云展示的集合。

- 下拉收起时显示当前选中集合名；未选中（集合列表未加载完）时显示占位文案。
- 点开显示全部可用集合（过滤不存在的服务端集合后）；点击任一项立即选中、收起下拉并触发该集合的星云加载。
- 点击已选中的项 SHALL NOT 取消选中（星云永远恰有一个集合在展示）。
- 选择器 SHALL 以「选中项 + 下拉箭头」的样式呈现，不出现复选框。

#### Scenario: 点击另一集合立即切换

- **WHEN** 用户点开下拉并点击一个与当前不同的集合名
- **THEN** 该集合成为唯一选中项，星云清空并开始加载新集合的点

#### Scenario: 点击当前选中项无副作用

- **WHEN** 用户点击下拉中已选中的集合名
- **THEN** 选中状态不变、不触发重新加载

### Requirement: 选择持久化与旧数据迁移

选中集合 SHALL 持久化到 `dsh-qdrant.connection` 的 `nebulaCollections` 字段，值恒为长度 ≤1 的字符串数组。

- 挂载时若持久化的选择仍存在于服务端集合列表，SHALL 恢复该选择；否则回退到列表第一个集合。
- 旧数据中长度 >1 的历史多选 SHALL 取第一个仍有效的项作为迁移结果。
- 服务端集合列表变化导致选中项消失时，SHALL 自动回退到列表第一个集合并重新加载。

#### Scenario: 重开星云恢复上次选择

- **WHEN** 用户上次选择了集合 A 且 A 仍存在于服务端
- **THEN** 再次挂载星云时选中项为 A，不重置为其他集合

#### Scenario: 旧多选数据迁移

- **WHEN** localStorage 中 `nebulaCollections` 为 `[A, B]` 且 A、B 均有效
- **THEN** 迁移后选中 A，存储值变为 `[A]`

### Requirement: 语义搜索跟随单选

语义搜索 SHALL 只在当前唯一选中集合上执行；选中集合切换后，上一次的搜索结果 SHALL 清空。

#### Scenario: 切换集合清空旧搜索结果

- **WHEN** 星云上有搜索命中发光点，用户切换到另一集合
- **THEN** 旧命中清除，搜索框结果区不再显示旧集合的命中
