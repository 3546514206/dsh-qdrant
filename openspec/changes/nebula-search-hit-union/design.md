# Design

## Context

现状（client.js 实测）：`NebulaView` 的 `runSearch`（client.js:3441）向服务端 `points/search`（limit 20, with_payload:false）拿命中 id 后，只与 `nebulaCache.data.points` 求交集生成 `indexSet`，经 `uHits` → `nebulaNotify` 桥 → 引擎 `setHits`（client.js:1422，S.hits 按**索引** Set 判发光/压暗其余）。未加载的命中被丢弃。星云数据 = scroll 流式拉取的点 id（`with_vector:false`），坐标来自形状采样器，`data = {coords, colors, points, truncated}`；引擎有 `ensureCapacity` 帧缓冲复用与流式增量追加管线（采样块 → 增量聚类 → makeStarColors 局部刷新）。

约束：跨页签状态必须走 `nebulaNotify` 桥 + `nebulaCache`（B06）；inline style 与 CSS 分层规则（B36）；改动一次只动一层（B33 教训）；`node --check` + 用户目视验证（build 号）。

## Goals / Non-Goals

**Goals:**
- 搜索后全部命中点在天上可见并发光（装不下时以限制为准）。
- 复用现有流式追加/增量聚类管线，不做全量重排。
- 会话持久与错误降级不破坏既有桥机制。

**Non-Goals:**
- 语义布局、相似度排序落位、Top-K 可调——不做。

## Decisions

1. **按 id 检索用 `POST /collections/{name}/points`**（Qdrant retrieve 端点，`{ids: [...], with_payload: true}`）。项目此前未用过该端点，实现前按硬性约束先在 asar 真实源码/官方文档核对请求与响应形态（`result` 数组，元素含 `id`/`payload`）。备选 `points/scroll` 带 id filter 被否：retrieve 语义直接、一次请求。
2. **填充作为搜索的后续阶段，复用 `loadCollection` 的 commit/桥/缓存通道而非另起一套**：新增一个模块级 `applyHitUnion(config, name, hitIds)`，内部完成「算差集 → 淘汰尾部 → 检索 → 采样追加 → 颜色认领 → commit」。commit 直接走现有 `commit`（client.js:3087）同款桥逻辑；发光仍走 `uHits`（索引 Set），填充后**重算索引**（点集变了，旧索引作废）。
3. **淘汰=未命中点按加载顺序从尾部删**：`data.points` 顺序即 scroll 加载顺序，直接按数组尾部截断未命中点（保留的未命中点与前缀位置不动），`coords`/`colors` 同步截断。替代方案（随机淘汰/按簇淘汰）否决：破坏"保留早期视觉连续性"且打乱数组成本高。
4. **新星落位=延续采样 + 就近认领簇心**：新增点坐标用当前形状 sampler 以同一种子续采样（保留 `galaxyRand` 状态于加载会话；若会话已丢则重掷种子并接受位置不同——记录在 tasks 验证项）。颜色走现有增量聚类的廉价路径（`kFor` 就近认领 `centroids`），不做全量重聚类；若新增点触发重算阈值，顺延一次全量补算（与流式收尾逻辑一致）。
5. **加载数 < Top-K**：不放大加载量。填充数 = min(未加载命中数, 限制 − 已加载命中数)。极端情形（天空全被命中占满）自然出现，全部发光。
6. **错误降级为原子操作**：先在本地完成「截断 + 新点」的完整数据构造，检索成功才 commit；失败则不触碰任何状态（连发光都不改，恢复填充前 `uHits`），错误文案走 `uSearchError` 现有通道。
7. **payload 拉全**：retrieve 带 `with_payload: true`，使点选气泡立即有内容（现有气泡在点击时单点拉 payload，命中点直接带上了，点击路径无需特判）。

## Risks / Trade-offs

- **搜索后点集变化是行为变化**：用户明确要这个语义（搜索=把命中带到天上）；整轮「加载」仍完全覆盖填充结果，两条路径互不纠缠。
- **引擎追加路径是敏感区**（B33）：严格复用流式期间已被验证的「采样块 → 增量聚类 → 局部着色」序列，不碰投影内层循环；一次实现只动数据层与搜索编排层。
- **并发**：填充期间用户再点「加载」→ 走 `nebulaLoadSeq` 序号使填充 commit 作废（填充也纳入同一个 seq 判定）；填充期间再点「搜索」→ `searching` 状态互斥已有。
- **种子续采样的实现位置**：`galaxyRand` 目前是加载闭包内变量，需要把"续采样"能力暴露为可从搜索阶段调用的模块级句柄（存于 nebulaCache 或模块级 `nebulaSampler` 引用），挂载切换不丢。
