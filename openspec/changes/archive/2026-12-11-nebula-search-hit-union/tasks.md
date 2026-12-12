# Tasks

## 1. 前置核对

- [x] 1.1 按 AGENTS.md 硬性约束核对 `POST /collections/{name}/points`（retrieve）端点的请求/响应形态（asar 真实源码或 Qdrant 官方文档），确认 `{ids:[], with_payload:true}` 的响应结构（`result` 数组、元素含 `id`/`payload`）。
- [x] 1.2 通读 client.js 流式加载管线的采样/聚类/着色三段（采样器调用、`kFor` 就近认领、`makeStarColors` 局部刷新），确认可复用的追加入口与 `galaxyRand` 种子状态的归属位置。

## 2. 数据层

- [x] 2.1 把加载会话的采样器句柄（形状 sampler + `galaxyRand` 状态 + 当前簇心引用）提升为模块级可访问（挂在 nebulaCache 或模块级变量），挂载切换与搜索阶段均可用；注意 `nebulaLoadSeq` 语义不破坏。
- [x] 2.2 实现纯函数式的并集填充构造器：输入 `{coords, colors, points}`、命中 id 集、加载限制、采样句柄；输出完整新 `{coords, colors, points}`（尾部截断未命中 + 续采样命中点 + 就近认领着色），不触碰引擎状态。
- [x] 2.3 新增 `retrievePointsByIds(config, name, ids)`（retrieve 端点封装，走 `apiPost` + 现有超时机制），含 id 去重与空集早退。

## 3. 搜索编排

- [x] 3.1 改造 `NebulaView.runSearch`（client.js:3441）：保留服务端检索与 `searching` 互斥；命中后调用填充流程，填充纳入 `nebulaLoadSeq` 作废判定；成功后重算发光索引（新点集上的命中索引）经 `uHits` 走桥。
- [x] 3.2 错误降级：检索失败时不 commit 任何状态（恢复填充前发光），错误走 `uSearchError` 现有文案通道；Embedding 未配置仍先走 `EmbOnboard` 向导。
- [x] 3.3 locale（zh/en）补需要的提示键（如「命中点已带入星云」或错误变体），键集合双语一致性校验。

## 4. 验证

- [x] 4.1 `node --check client.js && node --check index.js`；采样器自测 `node test-galaxy-samplers.js` 全过。
- [x] 4.2 `plugin_manager set_plugin 'include:qdrant'` false→true 重载，用户刷新确认 build 号递增。
- [ ] 4.3 用户目视场景验证（对真实服务）：①全部命中已加载→发光无重排；②部分未加载→尾点被顶替、命中点亮、已有星不动；③加载数<命中数→不超限、部分发光；④填充后切页签再回→状态保持；⑤填充后点「加载」→整轮重建覆盖填充。
- [ ] 4.4 渲染健壮性抽查：填充后拖拽/缩放/悬停无异常，`g.arc` 无 IndexSizeError（depth 夹取未被绕过）。

## 5. 收尾

- [ ] 5.1 AGENTS.md 进度行与「已知坑」按需更新（新端点、种子续采样句柄的归属）。
- [ ] 5.2 版本号 + build 号递增，commit + push（用户验证通过后）。
