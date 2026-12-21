# Design

## Context

见 `proposal.md` 的动机与 `specs/message-extract/spec.md` 的需求。实现落在现有 `client.js` 单文件插件内，当前已有：

- 两个由宿主提供的消息操作行列表槽：`conversation.chat.user-actions` 与 `conversation.chat.assistant-actions`；`inject` 只提供所属会话的 `sessionId`，当前消息的 `messageId` 由宿主 owner 作为 prop 传入。
- 会话文本读取函数 `sessionChatSource(sessionId)`、`messageTextFor(node)`，以及按内容寻址的 `extractPointId(content)` 与 `embedText(config, text)`。
- 共享配置 `dsh-qdrant.connection`，其中 `nebulaCollections[0]` 就是星云当前选中的唯一集合；写入后已有 `markCountsDirty` 与 `notifyDataChanged` 负责跨界面通知。
- 一个全应用挂载的根级列表槽 `shell.overlay`，以及现有 `EmbOnboard` 配置向导。

本次不修改 `index.js`（Host 半）、`package.json` 的打包清单和宿主的任何文件。

## Goals / Non-Goals

**Goals:**

- 把提取按钮放到宿主自己的消息操作行里，跟随消息的定稿状态和可见性。
- 点击时同步取到当前消息的正文并固定目标集合，之后异步完成分块、向量化、upsert 和反馈。
- 反馈不依赖操作行组件的存活：滚动、切会话、切页签后仍能看到任务结果。
- 复用现有配置、Embedding、Qdrant 写入和跨界面通知约定，不新增配置字段。

**Non-Goals:**

- 不改变现有「提取会话」的模型提炼流程和它的确认弹窗。
- 不在聊天界面提供集合选择器；目标集合只来自星云当前的共享选择。
- 不支持自定义/命名向量，不改变 embedding 维度，不做服务端语义去重。
- 不删除旧点；消息修改后重新提取只新增新内容的点。
- 不做任务队列、取消或页面刷新后的任务恢复；同一时间只跑一个提取任务。

## Decisions

### 1. 通过两个官方列表槽注入，而不是监听 DOM

在两个消息操作行槽各注册同一个组件（不同槽位、唯一 id），由宿主决定在哪些消息上渲染；`inject` 提供 `sessionId`，宿主 owner 通过 prop 传入 `messageId`。组件按 `messageId` 在会话快照中定位节点并判断是否有正文；无正文时返回 `null`。

理由：宿主的消息操作行槽已经把「这是哪条消息、这条消息是否定稿」暴露出来，插件不需要也不应该去改宿主 DOM 或猜测消息节点的 class。备选方案是观察会话 DOM 并在消息底部插入浮层，但宿主 DOM 没有稳定性承诺，会被 HMR、分栏和滚动卸载打碎。

### 2. 文本从会话快照按 `messageId` 读取

用 `sessionChatSource(sessionId)` 拿到已激活的 chat 目标，取 `getSnapshot().legacy.nodes`，收集 `node.messageId === messageId` 的节点，按文档顺序用 `messageTextFor(node)` 取出文本块（每个文本块首尾空白去掉、空块跳过、块间以换行连接），忽略推理、工具和图片块。角色取这些节点的 `kind`（`user`/`steering` 归为用户，`assistant` 归为助手）。

不新增 Host RPC。会话快照本来就在客户端，现有会话提炼也走同一条路；插件的按钮挂在 chat 视图内部，chat 视图自身的订阅已经激活目标并按快照更新驱动重渲染。若目标或节点暂时不可读，组件不显示按钮，等下一次渲染再判断。

### 3. 全局提取状态放在模块级 store，浮层注册到 `shell.overlay`

创建一个模块级 `messageExtract` 状态与订阅集合，字段大致为：

- 当前任务：`{ seq, sessionId, messageId, baseUrl, collection, phase, done, total, error }`；
- 配置向导开关：`wizardOpen`。

点击按钮时在 React 事件外启动异步流程，流程只写这个 store；操作行组件订阅它来决定按钮是否禁用和显示加载态；`shell.overlay` 中的组件订阅它来显示进度、结果或 `EmbOnboard`。

理由：消息操作行在切会话、滚动或列表虚拟化时会被卸载，若状态放在组件内，写入循环还在跑但用户看不到进度，切回来也接不上。`shell.overlay` 是根级挂载点，位于所有列和滚动容器之上，而且不依赖聊天页签的存活。备选方案是 `conversation.input.overlay`，但它位于 docked composer 卡片内部，固定遮罩会被包含，且只在会话视图内挂载；不采用。

浮层只在有任务或向导时渲染；任务态的容器使用 `position: absolute`（`shell.overlay` 覆盖整个窗口），提示卡片按 `[data-rightbar-col]` 前一个元素（对话栏）的矩形居中，并随窗口和栏宽变化重新量取；非向导态让外层 `pointer-events: none`、提示卡片自身 `pointer-events: auto`，不拦截页面其他区域的点击。`EmbOnboard` 需要一个有定位的父容器，向导态用全屏 `position: absolute` 包裹并接收指针事件。

### 4. 点击时固定配置，文本先切块，再逐块向量化、批量 upsert

`runMessageExtract(sessionId, messageId)` 的同步部分：

1. 读取一次 `readConfig()`，取 `collection = config.nebulaCollections[0]`，并校验 `baseUrl` 与 embedding 配置；
2. 取消息正文（各文本块首尾去空白、以换行连接）并在分块前归一为首尾去空白的字符串；
3. 调用纯函数 `splitMessageChunks(text)` 得到块数组；
4. 在内存里生成每一块的 `id = extractPointId(chunk)` 与 payload，启动异步写入。

配置和集合在点击时冻结（含 Embedding 配置），Embedding 配置只在入口校验一次，写入过程中不重新读取配置，也不中途重新校验或再次弹向导。用户在写入期间切换星云集合不会把任务改写到另一个集合；下一次点击才会使用新选择。

切块上限取 `MESSAGE_CHUNK_MAX_CHARS = 2000` 个字符。切块用贪心扫描：在当前位置到 `start + 2000` 之间优先找段落边界（连续换行），其次换行，其次句末标点（`。！？!?…` 及其后的引号/括号），再次逗号/分号/顿号（`，、；,;`），最后才硬切；硬切不能落在 UTF-16 代理对中间。每块 `trim()` 后加入结果，跳过空白块。这样既覆盖全文，又让每块保持完整语义；2000 字符也远低于文档推荐的 bge-m3 8k token 上下文。备选方案是沿用 500 字的 `EXTRACT_POINT_MAX_CHARS`，但对原始消息会把一句话拆得太碎；不采用。超大消息会产生很多块和多次 embedding 请求，这是原始内容直写的固有成本，进度提示用来暴露它。

写入管线：

- 每块用 `embedText(config, chunk)` 取向量；顺序执行以保持进度可解释，也避免把 Embedding 服务打出并发尖峰。
- 每凑够 10 个点（复用 `EXTRACT_WRITE_BATCH` 的量级）或遇到结尾，就用一次 `PUT /collections/{name}/points?wait=true` 写入并等待 Qdrant 确认，body 为 `{ points: [{ id, vector, payload }] }`；集合名和字段都按现有约定做 URL 编码。
- 点 id 复用现有 `extractPointId(chunk)`，即沿用同一个 UUIDv5 命名空间和 `session-extract:` 前缀。这样同一内容在本入口重复点击、或与既有会话提炼写出的同内容点相遇时，都落在同一个点 id 上；不能换成新前缀，否则会凭空多出重复点。
- payload 为 `{ content: chunk, source: 'message-extract', role, sessionId, messageId, chunkIndex, chunkCount, timestamp }`，`chunkIndex` 从 1 开始，`timestamp` 在点击时取一次，所有块共用。
- 写入过程中一段失败即停止继续取向量；在停止前把已经取好向量、尚未 flush 的批次写掉，再报告已写入数量。已写入的块不回滚。再次点击会重新生成相同 id 的块并覆盖它们。

### 5. 按钮外观与状态

按钮使用现有 `QdrantIcon`（`currentColor`，16px）放在原生 `<button type="button">` 内，另加 `aria-label`、`title`、`aria-disabled` 和 `aria-busy`。尺寸、透明底、无边框、圆角、常规/悬停/按压（`:active`）/禁用颜色全部写在 `apply()` 注入的 `<style>` 的 `.dshq-msg-extract` 类里，只用 DSH 主题 token；按 B36 的规则，基础背景和边框不能出现在 inline style 中，否则会压过 `:hover` 与 `:active`。进行中不显示旋转指示器，只用透明度/禁用态与 `aria-busy` 表达；不要用内联 `background` 覆盖悬停态。

禁用原因为未配置 Qdrant、未选集合或已有任务进行中；按钮以 `aria-disabled` 标记禁用态，禁用原因写入 `aria-label` 与 `title`（`aria-label` 同时作为本地化名称）。消息没有可提取正文时组件返回 `null`，不渲染按钮，而不是显示禁用态。其他情况显示按钮，让用户知道入口存在但当前不可用。

### 6. 全局反馈文案与关闭规则

`shell.overlay` 浮层按 store 渲染：

- 进行中：显示「正在提取到 {collection}…」与 `done/total` 进度，不自动关闭，不提供取消（本轮不做取消）。
- 成功：显示「已写入 {collection}：{count} 条」，5 秒后自动消失，也可手动关闭。
- 失败：显示「写入失败：{message}」，已有部分写入时同时显示已写入条数；保留到用户关闭或发起下一次任务。
- 未配置 Embedding：显示现有 `EmbOnboard`，关闭向导只把 `wizardOpen` 置 false，不自动重试；用户再次点击会重新读取配置。

成功提示的自动关闭计时按任务 `seq` 和状态绑定，新任务开始或用户关闭时清掉旧计时器，避免旧定时器把新任务的提示关掉。

### 7. 写入后的通知与星云过期标记

写入流程结束（成功或部分失败）且 `done > 0` 时：

1. 调用现有 `markCountsDirty(baseUrl, collection)`，再调用 `notifyDataChanged({ kind: 'points-written', collections: [collection], baseUrl, delta: done })`。侧栏的现有监听会重拉目标集合点数，未挂载时靠脏标记在下次挂载补拉。
2. 标记一个模块级 `nebulaStale` 集合，键为 `baseUrl + '|' + collection`。星云视图在挂载、选择/加载量生效、收到写入事件或加载结束时检查当前集合的键；命中则删除标记并用当前有效加载数调用现有 `loadCollection`。这样用户在聊天页提取后切到星云，不会继续看到 `nebulaCache` 里的旧云图。
3. 星云正在加载/计算该集合时保留标记，待加载结束后再检查；当前选中的不是本次写入的连接与集合时也保留标记，切到目标集合时再消费。连接不一致的键不会命中，避免把连接 B 的同名集合误刷新。

现有会话提炼的 `reloadAfterWrite` 只存在于已挂载的 `NebulaView` 闭包里，聊天页的操作行拿不到；因此这里的过期标记是必须的，不能假定「写入后星云会自动刷新」。

## Migration Plan

- 无配置字段或 Qdrant 数据模型迁移：不新增 localStorage key，不改现有集合结构。
- 部署走现有流程：`node --check client.js && node --check index.js`，在 profile 为 `link:` 形态时通过 `plugin_manager` 禁用再启用 `include:qdrant` 重载，刷新 DSH 窗口验证。
- 回退：移除两处操作行注册、全局浮层注册和对应模块级状态/纯函数，即可回到旧行为；已写入 `source: 'message-extract'` 的点是普通点，不需要迁移或删除。

## Open Questions

无。目标集合、提取内容（原文直写）、消息范围和交互方式已在规划阶段由用户确认；实现细节（切块阈值、提示时长）不改变行为契约。

## Risks / Trade-offs

- **槽位契约是宿主内部 API** → 按钮依赖已核对过的两个列表槽与 `inject` 形态。实现前按 `AGENTS.md` 第六节再核对一次；不改宿主、不挂 DOM，出问题时按钮只是不出现，不会影响聊天。
- **配置或会话在任务中途变化** → 点击时冻结配置、集合和文本快照；任务只写冻结的目标，Embedding 配置只在入口校验一次，写入沿用冻结的配置，不中途重新校验或再弹向导。
- **长消息产生大量请求、且无法取消** → 顺序执行、每批 10 个点、浮层持续显示进度；取消和队列留待后续。失败后已写入块保留，重试按内容幂等。
- **旧星云缓存继续显示** → 用连接+集合键的 `nebulaStale` 标记强制消费；只刷新目标连接和集合，不碰其他集合。
- **模型上下文不足** → 2000 字符的块不一定被所有 embedding 模型接受；失败会原样显示服务错误，本条不改变维度或模型限制。
- **修改消息后旧点仍在** → 内容寻址保证重复点击幂等，但也意味着编辑后的新正文生成新点；旧点不删除，作为已知限制记录。
- **页面刷新丢失任务** → 任务状态只在内存；刷新后需要重新点击，已写入的块不会重复。与现有会话提炼一致。
- **同内容跨入口覆盖 payload** → 复用现有内容寻址点 id 时，来源字段会被最后一次写入的入口更新；正文仍在，检索结果不受影响。
