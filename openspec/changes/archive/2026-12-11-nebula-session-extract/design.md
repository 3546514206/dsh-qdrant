# Design

## Context

asar 源码已核实（详见 `.tmp/llm-session-probe-report.md`）：客户端拿不到 LLM 补全接口（`LlmRuntime` 的 @Remote 只有模型列表查询）；Host 侧 `dsh-session-title-llm` 有 `ctx.llm.prepareCall + call.stream` 先例；conversation.view 注册加 `inject: (sessionId) => ({...})` 即可拿 sessionId，消息文本在用户消息 `content`（`type:'text'`）与助手消息 `blocks`（`kind:'text'`）里。

## Goals / Non-Goals

**Goals:** 一键「会话 → 要点 → 选中集合」；写入幂等。

**Non-Goals:** 要点编辑、自动/定时提取、改动现有星云行为。

## Decisions

- **D1 提炼走 Host 薄 service**：`index.js` 声明 remote service，`@Remote summarize(sessionId, text)` 内部调 `ctx.llm`（路由由 Host 从该会话请求头捕获）；客户端 typert remote 调用。装配跑不通时降级为零 RPC 退路（复制给助手提炼）。
- **D1a 模型路由跟随当前会话**（用户拍板）：`prepareCall` 的 `(provider, model)` 从会话请求头捕获的路由取（session-title-llm 的 `resolveRoute` 兜底同款）——跟哪个模型聊就用哪个模型提炼；取不到路由时报错，不做额外配置项。
- **D2 会话拼装（增量 + 分段，用户拍板）**：inject 拿 sessionId → chat 目标遍历消息取文本块，`[用户]/[助手]` 按序拼装。
  - **增量提取**：localStorage 记录每会话上次提炼位置（key `dsh-qdrant.extractPos`，sessionId → 消息条数）；再点「提取」只拼装该位置之后的新消息；无记录或会话变短退回全量；位置只在写入流程走完后更新（弹窗取消 / 提炼失败不更新）。无新增消息时提示「自上次提取后没有新消息」，不触发提炼。
  - **分段提炼**：拼装文本 >48000 字符时不再截尾——按消息边界切段（每段 ≤48000），逐段 `summarize`（每段限 10 条），候选合并后再调 `@Remote mergePoints(sessionId, candidates)` 一次「合并去重，最多 20 条」；合并调用失败退回客户端归一化去重（全半角 / 空白折叠后相同才去重）。≤48000 走单次调用，行为不变。
  - 要点总上限仍为 20：分段解决的是「模型看不见开头」，不是产出更多。
- **D3 写入格式（本插件自定义）**：id = UUIDv5(`session-extract:<content>`)，同内容幂等（SHA-1 经 `crypto.subtle`，async）；payload 三项 `content` / `source:'session-extract'` / `timestamp`(ISO)；`PUT /collections/{name}/points` 逐条 `embedText` 串行写入。**Embedding 零预设**：运行时读设置页当前配置（embProto/embUrl/embModel/embKey），配置是什么就用什么——不写死任何服务商、模型或维度。
- **D4 交互**：点击 → 提炼中 → 弹窗（要点+集合名，取消不发请求）→ 写入中 n/N → 已写入 N 条 / 部分失败计数。
- **D5** 未配 Embedding 直接弹 `EmbOnboard`，中止流程。

## Risks / Trade-offs

- [typert 装配细节未实测] → tasks 第一组先跑通；卡死即降级 D1 退路。
- [长会话超上下文] → 分段提炼（每段 ≤48000 + 一次合并），每次模型调用 60s 超时。
- [模型两次提炼措辞不同，幂等失效产生相近点] → 增量提取大幅缓解（同会话不再重复喂全文）；跨会话相近重复仍是已知取舍。
- [位置记录用消息条数，条数不变的原地编辑会漏掉改动] → 已知取舍：增量提取的目标是防重复灌水，不是同步编辑。
- [会话细节进长期记忆] → 弹窗确认是闸门；prompt 定位「值得长期记住的要点」。

## Migration Plan

纯新增，无迁移。回滚 = 退回上一版本；客户端调用全部 try/catch，service 缺失只报错不崩页面。
