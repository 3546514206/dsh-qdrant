# Proposal

## Why

星云视图坐在会话里，但「把刚聊完的东西存进选中集合」还得手动整理。差一个按钮。

## What Changes

- 星云工具栏加「提取会话」按钮：读当前会话 → 模型提炼要点 → 弹窗确认 → 按设置页**当前 Embedding 配置**（是什么用什么，零预设）向量化后 upsert 进选中集合；同会话重复提取走增量（只提新增消息），超长会话分段提炼不截断。
- 会话读取：conversation.view 注册加 `inject` 拿 sessionId，遍历消息取文本块。
- 要点提炼：`index.js` 从空壳变成薄 Host service（`@Remote summarize`，内部 `ctx.llm.prepareCall + call.stream`），客户端经 typert remote 调用（客户端直调 LLM 不可行，见 design.md）。**模型跟随当前会话**：用会话正在用的 provider/model 提炼，不加配置项。
- 写入幂等：点 id 由内容确定性派生，payload 带 `content` / `source: 'session-extract'` / `timestamp`。
- 未配 Embedding 时弹既有 `EmbOnboard` 向导。

## Capabilities

### New Capabilities

- `session-extract`: 会话要点提取写入——消息拼装、提炼通道、确认弹窗、幂等写入与反馈。

## Impact

- `index.js`：新增 Host service（此前为空壳）。
- `client.js`：inject、按钮、确认弹窗、进度反馈、upsert 封装、幂等 id。
- `package.json`：`dsh.client.inject` 可能补 `@deepseek-ai/dsh-api-remotes`。
- locale zh/en 新文案。不改变现有星云行为。
