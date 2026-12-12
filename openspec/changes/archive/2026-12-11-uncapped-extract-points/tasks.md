# Tasks

## 1. Host 半（index.js）

- [x] 1.1 删除 `MAX_SUMMARY_POINTS` / `MAX_MERGED_POINTS`，`normalizeLlmLines(output)` 不再截断条数
- [x] 1.2 提炼与合并提示词改为「条数不设上限，内容有多少独立要点就写多少」；`MAX_OUTPUT_TOKENS` 2048→8192 并注明是单次传输预算
- [x] 1.3 模型撞 max-tokens 时丢弃半截的末行，不把残句当要点

## 2. 客户端（client.js）

- [x] 2.1 删除 `EXTRACT_POINT_MAX`，`dedupePoints(points)` 不再带 limit
- [x] 2.2 新增 `MERGE_BATCH_BYTES = 120000` 与 `packMergeBatches` / `mergePointsBatch` / `mergePointsByBatches`：按字节分批调 `mergePoints`，map-reduce 直到收敛
- [x] 2.3 确认弹窗要点列表 `maxHeight: 320` 可滚动；兜底手动提示词去掉「不超过 20 条」

## 3. 文档与规范

- [x] 3.1 README.md「会话提炼（v0.4.8）」与「已知限制」、docs/DETAIL.md 同节、AGENTS.md「五之二」补「条数不设上限」说明
- [x] 3.2 新增本 change，`openspec validate uncapped-extract-points --strict` 通过后归档进主 spec
