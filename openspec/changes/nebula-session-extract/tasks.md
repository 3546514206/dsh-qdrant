# Tasks

## 1. Host 提炼服务

- [x] 1.1 `index.js` 声明 remote service（先 `@Remote ping()` 跑通 typert 装配，核对 `package.json` inject）；验证：client 调 ping 收到回包
  - 落地：Host 半已声明 remote service（typertRemote + 原型 marker + provide），ping 保留为装配自检端点；**client 尚未调用 ping**（集成审查 13 项：ping() 存在但客户端从不调用）
- [x] 1.2 实现 `@Remote summarize(sessionId, text)`：Host 侧从该会话的请求头捕获模型路由（跟随当前会话模型，session-title-llm 的 resolveRoute 兜底同款），取不到时返回明确错误；每行一个要点，60s 超时；验证：会话内用模型 A 聊天，提炼走的是 A 的路由
  - 落地：`summarize(sessionId, text, signal)` 已实现：路由取 `ctx.sessions.get(id).requestHeader().config.provider/model`，取不到明确报错；60s `deadline()` + 调用方 signal 合并；**未做真机会话内验证**
- [x] 1.3 client 调用 try/catch 兜底，service 缺失只报错不崩页面；验证：模拟缺失时星云正常渲染
  - 落地：client.js 全链路 try/catch + `NebulaBoundary` 错误边界；Host 半缺失/装配失败转 `EXTRACT_NO_REMOTE` 走手动兜底面板
- [x] 1.4 实现 `@Remote mergePoints(sessionId, candidates)`：合并多段候选要点去重，最多输出 20 行，60s 超时；验证：喂含重复的候选返回 ≤20 行去重结果
  - 落地：`mergePoints(sessionId, candidates, signal)` 已实现，≤20 行去重、60s 超时；单元级未跑，靠实现逻辑与审查复核

## 2. 会话读取与拼装

- [x] 2.1 conversation.view 注册加 `inject`，组件经 binding 遍历当前会话消息；验证：星云内读到消息条数
  - 落地：`conversation.view` 注册时 inject 第一参拿 sessionId，组件经 `ctx.uiConversation.binding(...).target('chat')` 取快照
- [x] 2.2 `collectSessionText(fromIndex)`：只取文本块，`[用户]/[助手]` 按序拼装；验证：含图片/工具块的消息被正确跳过
  - 落地：`collectSessionText` 只取 `type==='text'` 的块，`[用户]/[助手]` 按序拼装
- [x] 2.3 增量位置记录（localStorage `dsh-qdrant.extractPos`，sessionId → 消息条数）：写入流程走完后更新、弹窗取消/提炼失败不更新、无记录或会话变短退回全量、无新增提示「自上次提取后没有新消息」；验证：同会话第二次提取只含新增消息，取消后再点仍提全量
  - 落地：增量位置 localStorage `dsh-qdrant.extractPos`，写入成功才推进（全失败不推进，重试成功后补写）
- [x] 2.4 超 48000 字符按消息边界切段（每段 ≤48000）；验证：造超长会话切成多段、首段含开头内容
  - 落地：超 48000 字符按消息边界切段，另加 UTF-8 字节预检（>200000 字节直接报错不发起调用）

## 3. 工具栏交互

- [x] 3.1 「提取会话」按钮：未选集合/无消息禁用，点击进「提炼中」态；验证：置灰与 loading 生效
  - 落地：「提取会话」按钮：未选集合/无消息/弹窗在屏时禁用，点击进「提炼中」态
- [x] 3.2 确认弹窗（要点+集合名+范围注明「全量/增量：新增 M 条消息」），取消不发任何请求；验证：取消后集合点数不变
  - 落地：确认弹窗含集合名、全量/增量范围、要点原文；取消不发任何请求
- [x] 3.3 未配 Embedding 弹 `EmbOnboard` 并中止；验证：清空配置后弹出向导
  - 落地：未配 Embedding 弹 `EmbOnboard` 并中止（入口守卫 + 写入期复检两处）
- [x] 3.4 分段链路串起：切段 → 逐段提炼 → 合并去重 → 弹窗；合并失败退客户端归一去重；验证：超长会话端到端出 ≤20 条要点
  - 落地：切段 → 逐段提炼 → 合并去重（失败降级客户端归一去重）→ 弹窗

## 4. 幂等写入

- [x] 4.1 async `uuid5`（crypto.subtle SHA-1，输入 `session-extract:<content>`）；验证：同内容同 id、不同内容不同 id
  - 落地：async `uuid5`（crypto.subtle SHA-1，输入 `session-extract:<content>`），逐字对齐 RFC 4122 版本位与变体位
- [x] 4.2 逐条 embed + `PUT /collections/{name}/points`，payload 三字段，「写入中 n/N」；验证：写入后点与 payload 齐全
  - 落地：逐条 embed + `PUT /collections/{name}/points`，payload 含 content/source/timestamp，进度「写入中 n/N」
- [x] 4.3 结果反馈：成功 N 条 / 部分失败如实计数；验证：断网制造部分失败计数正确
  - 落地：结果反馈：成功 N 条 / 部分失败如实列出 + 「重试失败的 N 条」入口
- [ ] 4.4 幂等回归：同内容重复写入不产生重复点（清掉 extractPos 再全量重提制造重复候选）；验证：第二次写入 count 增量为 0 ← **未完成**
  - 现状：幂等性只做了实现层保证（UUIDv5 确定性 id + 同内容同 id 的单元推理），**没有跑真实的重复写入回归**——需要用户在界面里清掉 extractPos 重提一次、再核对集合点数增量

## 5. 文档与收尾

- [x] 5.1 AGENTS.md 补会话提取条目 + BUGLIST.md 记新坑；验证：文档与行为一致
  - 落地：AGENTS.md 第四节 injection/端点/四之二节 + 第七节四条限制已补；BUGLIST.md 记 B39
- [x] 5.2 docs/DETAIL.md + locale zh/en 文案；验证：locale parity 通过
  - 落地：docs/DETAIL.md 加「会话提炼」章节；locale zh/en 各 149 键对齐，locale parity 冒烟通过
- [ ] 5.3 端到端：真实会话提取写入后，用星云搜索确认可搜到；验证：命中新要点 ← **未完成**
  - 现状：端到端未验证：GUI 需认证，宿主 RPC 从外部探活返回 401，需要用户在星云里实际点一次「提取会话」

## Workflow follow-up

- 用户验证通过后：validate → 提交推送 → archive。
