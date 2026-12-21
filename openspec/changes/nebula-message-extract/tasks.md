# Tasks

## 1. 消息取文与切块

- [x] 1.1 在现有会话提取辅助函数附近新增按 `messageId` 收集会话节点、合并文本块与判定角色的纯函数，复用 `sessionChatSource` 与 `messageTextFor`；验证：`node --check client.js`，并用临时 vm 脚本断言同一 `messageId` 的多个文本节点按顺序合并、推理/工具/图片块被忽略、未知 id 返回空。
- [x] 1.2 实现 `splitMessageChunks(text)` 与 `MESSAGE_CHUNK_MAX_CHARS=2000`，覆盖段落、换行、句末、逗号/分号/顿号和硬切边界，硬切不拆代理对；验证：临时脚本断言短文本单块、长文本每块不超过上限且拼接覆盖全文、空白文本返回空数组。

## 2. 全局状态与反馈浮层

- [x] 2.1 在 `client.js` 模块作用域加入消息提取任务与向导开关的 store、订阅/通知函数、单任务互斥和按 `seq` 绑定的成功提示自动关闭计时器；验证：临时脚本断言订阅收到状态、第二个任务被拒绝、旧计时器不会清掉新任务提示。
- [x] 2.2 实现 `QdrantMessageExtractOverlay` 并通过 `ctx.slots.register` 注册到 `shell.overlay`（唯一 id），按 store 渲染进行中进度、成功/失败提示与包裹在固定定位容器内的 `EmbOnboard`；验证：`node --check client.js`，`grep` 确认只注册一个浮层 id，空闲时组件返回 `null`。
- [x] 2.3 在 `apply()` 注入的 `<style>` 中补充提取按钮、禁用态、`:active` 按压反馈和浮层提示卡片样式，背景/边框/圆角/颜色全部使用 DSH 主题 token 与既有语义色；验证：检查样式块不把按钮基础背景/边框写进 inline style，浅色与深色主题下的目视确认待用户验证。

## 3. 消息操作行入口

- [x] 3.1 实现 `QdrantMessageExtractAction({ sessionId, messageId, t })`：按消息 id 取文，监听 `STORE_KEY` 刷新配置，按未配置 Qdrant、未选集合、任务进行中计算禁用原因，渲染 `QdrantIcon` 按钮与 `aria-label`/`title`/`aria-disabled`/`aria-busy`；消息无正文时返回 `null` 不渲染按钮；验证：`node --check client.js`，临时脚本检查三种禁用态的原因与无正文时返回 `null`。
- [x] 3.2 在 `apply()` 分别向 `conversation.chat.user-actions` 与 `conversation.chat.assistant-actions` 注册同一按钮组件（各自独立 `ctx.effect`、唯一 id、`inject` 提供 `sessionId`、宿主 owner 传入 `messageId` prop、`locale: NS`）；验证：`grep` 确认两个槽位都已注册；重载插件后在用户消息和助手回复的操作行看到按钮待用户确认。

## 4. 提取写入管线

- [x] 4.1 实现 `runMessageExtract(sessionId, messageId)`：点击时冻结 `readConfig()`、目标集合、文本快照与块列表；为每块生成 `extractPointId(chunk)` 和 `{content, source:'message-extract', role, sessionId, messageId, chunkIndex, chunkCount, timestamp}` payload；验证：临时脚本以假 embedding/fetch 驱动，断言请求发往冻结集合、payload 字段完整、重复点击得到相同 id。
- [x] 4.2 实现顺序向量化与每 10 个点批量 `PUT /collections/{name}/points?wait=true` 写入并等待 Qdrant 确认，进度写回 store；遇到 embedding 或 upsert 失败时停止后续块、先 flush 已完成批次并报告已写入数量；验证：临时脚本分别注入第二个块失败和 upsert 失败，断言不再请求后续块、已成功批次保留、错误信息带已写入条数。
- [x] 4.3 只在流程入口校验点击时冻结的 `embUrl`/`embModel`，缺失时只打开向导且不发出任何 embedding 或 Qdrant 请求；写入期间不再中途校验。验证：临时脚本断言零 fetch 请求且 `wizardOpen` 为真，保存配置并关闭向导后再次点击能正常写入。
- [ ] 4.4 核对正文只进入当前消息的 embedding 请求与 Qdrant payload，不写入 `dsh-qdrant.connection` 或 `dsh-qdrant.extractPos` 等 localStorage 键；验证：需人工验证——`grep` 检查新增代码不写正文到 localStorage，并检查临时脚本记录的请求参数不含其他消息文本。

## 5. 侧栏刷新与星云过期

- [x] 5.1 在任一批次写入成功（含部分失败，写入请求带 `?wait=true` 并等待 Qdrant 确认）后调用 `markCountsDirty(baseUrl, collection)` 与 `notifyDataChanged({kind:'points-written', collections:[collection], baseUrl, delta:done})`；验证：临时脚本断言只通知一次且 `delta` 等于已写入条数；侧栏重新挂载后目标集合点数被拉新待用户确认。
- [x] 5.2 增加模块级 `nebulaStale` 集合（键为 `baseUrl + '|' + collection`），在消息提取有批次写入成功后标记；`NebulaView` 在挂载、选择/加载量生效、收到写入事件或加载结束时按连接+集合校验并消费标记（星云正在加载/计算或当前不是该连接+集合时保留，加载结束或条件满足后再消费），调用当前有效加载数的 `loadCollection`；验证：临时脚本断言同连接同集合命中、不同 `baseUrl` 不命中，DSH 中从聊天页提取后切到星云重新加载目标集合待用户确认。

## 6. 文档

- [x] 6.1 在 `README.md` 补充单条消息提取的用法与限制（原文直写与空白规范化、2000 字切块、每块单独 embedding、最多每 10 块批量 PUT（`?wait=true`）、同内容跨入口覆盖、无取消、编辑后旧点保留、需先选星云集合），在包内 `docs/DETAIL.md` 同步用户可见说明与 payload 字段；验证：检查两份文档与实现行为一致，且没有写入配置示例或敏感信息。

## 7. 集成验证

- [x] 7.1 运行 `node --check client.js && node --check index.js` 与 `openspec validate --strict nebula-message-extract`，确认零报错；验证：命令退出码为 0。
- [ ] 7.2 确认 profile 仍为 `link:` 形态后通过 `plugin_manager` 禁用再启用 `include:qdrant`，刷新 DSH 窗口，按 spec 场景验证用户/助手按钮、禁用提示、原文写入、跨页签反馈和侧栏点数更新；验证：用户确认界面行为，无渲染进程崩溃或控制台语法错误。
- [ ] 7.3 完成一次真实 Qdrant + Embedding 的端到端写入：在星云选中测试集合，对一条用户消息和一条助手消息各点击提取，确认返回成功条数、集合中 payload 含正确来源字段、同一条再次点击不增加点数；验证：Qdrant 查询结果与界面提示一致。

## Workflow follow-up

- 实现完成并验证后，按 OpenSpec 流程归档 `nebula-message-extract`，同步新能力到 `openspec/specs/message-extract/spec.md`。
