# Proposal

## Why

星云视图里的「提取会话」是批量动作：它要把整段会话交给模型提炼成要点，再弹窗确认。用户常常只想留下某一条具体的提问或回答，而且希望保留原话。这条路径太重，也会改写措辞。消息底部操作行本来就贴着单条消息，适合直接承载「把这条消息存进当前集合」的动作。

## What Changes

- 在用户消息与助手消息的底部操作行各注册一个图标按钮，只对含可提取正文的已定稿消息显示。
- 点击后读取该消息的纯文本原文，不调用模型、不弹确认框；文本超过上限时按自然边界切块，逐块做 embedding 后写入星云当前选中的集合。
- 目标集合在点击时从共享配置 `nebulaCollections[0]` 解析；未配置 Qdrant 或没有选中集合时按钮禁用并说明原因。
- 写入使用稳定的内容寻址点 id，payload 记录来源、角色、消息 id 与分块信息；同一内容（含与其他按内容寻址入口写入的相同内容）落在同一点，后写覆盖前写。
- 写入过程与结果通过全局浮层提示；成功后沿用跨界面写入通知刷新侧栏点数，星云下次挂载时重新加载该集合。
- 未配置 Embedding 时打开现有配置向导，并中止本次写入，由用户配置完成后重新点击。
- 现有「提取会话」流程、星云渲染与搜索行为保持不变。

## Capabilities

### New Capabilities

- `message-extract`: 单条消息的原文提取入口、可用性、目标集合解析、文本切块、幂等写入与结果反馈。

### Modified Capabilities

（无）

## Impact

- `client.js`：新增两处消息操作行注册、一个全局浮层/状态源，以及取文、切块、embedding 与 upsert 的编排；复用现有 `readConfig`、`embedText`、`extractPointId`、`markCountsDirty` 与 `notifyDataChanged`。
- 不修改 `index.js` 与宿主行为；不新增运行时依赖或打包文件。
- 新增 `openspec/specs/message-extract/spec.md`；`README.md` 与 `docs/DETAIL.md` 在实现时补充功能说明。
