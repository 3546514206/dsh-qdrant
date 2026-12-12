# Proposal

## Why

会话提炼原先对要点条数有三层固定上限：Host 侧每段最多 10 条（`MAX_SUMMARY_POINTS`）、合并最多 20 条（`MAX_MERGED_POINTS`）、客户端最终硬顶 20 条（`EXTRACT_POINT_MAX`）。长会话里真实存在的独立要点常常超过 20 条，被上限直接截掉，用户拿到的记忆不完整，而截掉的恰好是模型认为靠后的内容。

## What Changes

- Host 半（`index.js`）删除两个条数常量；`normalizeLlmLines(output)` 只去重与剥列表标记，不再按条数截断；提示词改为「条数不设上限，内容有多少独立要点就写多少」。`MAX_OUTPUT_TOKENS` 从 2048 提到 8192，并注明它是单次传输预算而非内容上限；模型撞 max-tokens 时丢掉半截的末行。
- 客户端（`client.js`）删除 `EXTRACT_POINT_MAX`，`dedupePoints(points)` 不再接收 limit；新增 `MERGE_BATCH_BYTES = 120000` 与 `packMergeBatches` / `mergePointsBatch` / `mergePointsByBatches`，把无上限候选按 UTF-8 字节分批交给 Host 合并（map-reduce，直到收敛），避免单次入参撞 Host 的 200000 字节守卫。
- 确认弹窗的要点列表改为 `maxHeight: 320` 可滚动；手动兜底提示词去掉「不超过 20 条」。
- 同步 README、docs/DETAIL.md、AGENTS.md 与主 spec。

## Capabilities

### Modified Capabilities

- `session-extract`: 「模型提炼要点」不再声明固定条数上限；分段提炼后的合并只去重、不截断条数。

## Impact

- `index.js` / `client.js`：代码改动已完成（本变更只补规范与文档）。
- `README.md`、`docs/DETAIL.md`、`AGENTS.md`：补充「条数不设上限」说明与 Host/客户端契约。
- `openspec/specs/session-extract/spec.md`：归档时由 delta 同步。
- 不涉及 `locale/`，界面文案未新增键；不改动 Qdrant 写入格式与幂等规则。
