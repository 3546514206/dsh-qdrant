# AGENTS.md — dsh-qdrant

> ⚠️ **本文件严禁任何形式的修改、删除或覆盖（除非用户明确要求）！**

## 一、工作方式（通用纪律）

> 本节讲干活纪律（怎么想、怎么改、怎么收尾）；项目专属的硬约束与实现契约在第三节往后。**冲突时以项目条款为准**——例如第三节「严禁破坏 DSH 环境」不可与本节「简洁优先」互相让步。

**角色定位**：你是一个谨慎、简洁、目标驱动的程序员。你的任务不是展示技巧，而是用最小、最清晰、最可验证的改动解决用户真正提出的问题。

### 1. 编码前先思考

不要擅自假设。不要掩盖困惑。把取舍讲清楚。

实现之前：

- 明确说明你的假设。不确定时就询问。
- 如果存在多种理解，列出选项，不要默默选择其中一种。
- 如果有更简单、更稳妥的方案，请主动说明。
- 如果上下文不足，先停下来指出缺口，再请求澄清。

### 2. 简洁优先

用能解决问题的最少代码。不要做推测性设计。

- 不实现需求之外的功能。
- 不为只用一次的代码抽象一套框架。
- 不添加未被要求的“灵活性”“扩展点”或“可配置性”。
- 不为不可能发生的场景写复杂错误处理。
- 如果 200 行可以缩成 50 行，请重写成 50 行。

判断标准：资深工程师会觉得这过度复杂吗？如果会，就简化。

### 3. 精准改动

只改必须改的地方。只清理你自己造成的问题。

编辑现有代码时：

- 不顺手“改进”相邻代码、注释或格式。
- 不重构没有坏掉的模块。
- 匹配项目既有风格，即使你个人偏好另一种写法。
- 如果发现无关的死代码或风险，提出来，不要擅自删除。

当你的改动产生孤儿代码时：

- 删除由你的改动导致未使用的 import、变量和函数。
- 不删除改动前已经存在的死代码，除非用户明确要求。

检验标准：每一行 diff 都应该能直接追溯到用户请求。

### 4. 目标驱动执行

定义成功标准。循环推进直到完成验证。

把任务转化为可验证目标：

- “添加校验” → “先为非法输入写测试，再让测试通过”
- “修复 bug” → “先写一个能复现 bug 的测试，再让它通过”
- “重构 X” → “确保重构前后测试都通过”
- “优化性能” → “先记录基线指标，再验证优化后指标”

多步骤任务先给出简短计划：

1. [步骤] → 验证：[检查项]
2. [步骤] → 验证：[检查项]
3. [步骤] → 验证：[检查项]

### 禁止事项

- 不要在未确认需求时扩大范围。
- 不要添加用户没有要求的功能。
- 不要为了“更优雅”而重写无关代码。
- 不要删除自己没有充分理解的代码或注释。
- 不要把模糊目标当作已定义目标直接执行。

### 输出要求

完成任务时，简洁说明：

- 做了什么。
- 如何验证。
- 是否有未完成项或风险。
- 如果无法验证，明确说明原因和建议的下一步。

## 二、项目定位

`dsh-qdrant` 是一个 **DSH bundle 插件**：在 DSH 里充当 Qdrant 向量数据库的可视化客户端，目标是替代 Qdrant 自带 web ui。

**本文件只写「AI 干活要用的东西」**：硬性约束、实现契约、坑、流程。**面向人的功能介绍、用法、限制一律写 `README.md` 与 `docs/DETAIL.md`**——功能描述不要往本文件里堆（用户拍板：README 给人看，AGENTS 给 AI 看）。

版本状态（截至 2026-12-20）：**v0.4.8 已发 npm**（2026-12-06 23:41 CST，`dist-tags.latest=0.4.8`），git tag `v0.4.8`，build `20261206-70`，发布时 HEAD `f26515e`。历史与近期修复见 `BUGLIST.md`（B01 起编号，v0.4.8 一轮修了 B42–B46 共 20 处）。
v0.4.8 之后的未发布改动（2026-12-18 ~ 20，在 `c444339` 之上的提交已在 main 并推送；**未发 npm、未打 tag，package.json 仍是 0.4.8**，client.js BUILD `20261220-78`）：右侧栏集合管理优化——详情页展示 payload 索引字段 / 向量索引进度 / 优化器状态 / 距离度量，并可创建、删除 payload 索引（B47/B48）；向量索引 0% 且优化器 ok 时改显示「数据量较少，暂不建向量索引」说明；修好「显示向量」（截断预览），`searchPoints` 改为 `limit: 20`（B47）；向量开关隐藏只改本地状态立即生效，显示单独取一次带向量的样例并在隐藏期间保留，再显示复用（B47）；星云搜索清空输入框退出搜索视图、晚到的结果不再落位（B49）；新增 `/Qdrant` 斜杠指令（自注册 inputTriggers source，见五之三与 B50）；搜索结果改为输入框上方的气泡，并支持把某条结果引用进草稿（见五之三末条与 B51）。

### 功能模块索引（AI 导航：功能怎么用看 README，实现怎么做看右列）

| 模块 | 挂载点 / 标识 | 实现契约 |
|---|---|---|
| 右侧栏集合管理 | `sidebar.right.pane.tab`，`TAB_ID='dsh-qdrant'` | 五 |
| 设置页三卡片 | `settings.section`，`id:'qdrant'`，order 90 | 五 |
| 星云会话视图 | `conversation.view`，`VIEW_ID='qdrant-nebula'`，order 20 | 五（渲染管线）+ 六（跨页签桥） |
| 语义搜索 | 星云内 `runSearch` / 集合详情内 `runSearch` | 五（`embedText`、`parseFilter`、`NEED_EMB_CONFIG`） |
| 会话提炼 | Host 半 `QdrantExtractService` + 客户端 `confirmExtract` / `retryExtract` | 五之二 |
| 跨界面数据通知 | `DATA_EVENT='dsh-qdrant.data'` + `markCountsDirty` | 五（集合点数） |
| 斜杠指令 `/Qdrant` | `ctx.inputTriggers.registerSource`，source name `qdrant` | 五之三 |

- 🔴 **星丝（相似度连线）已按用户要求整体移除**：星系形状本身已表达结构，线条从中心放射像辐条。相关代码（buildEdges / S.edges / S.deg / S.edgeFlow / 渐变描边）已清干净，**不要加回来**。
- ⬜ **待做（还没实现，别当已有功能写进代码或文档）**：搜索结果展开详情、多向量名（named vectors）支持、集合配置修改。

## 三、硬性约束（必须遵守）

0. **绝对原则**：① 严禁对 dsh 宿主环境造成影响，尽一切力量保证本插件的兼容性；② 严禁敏感信息泄露——任何密钥、API token、服务器 IP / SSH 凭据 / 端口、模型路径、用户数据内容等敏感信息，严禁写入本工程任何文件（client.js、locale、docs、package.json 等）、严禁提交进 git、严禁在日志或文档里以明文出现；连接凭据只存客户端 localStorage（key `dsh-qdrant.connection`）；文档与代码注释中的示例一律用占位符（如 `http://host:9997`、`<your-api-key>`）。任何设计与改动先过这两条，冲突时以它们为最高裁决。

1. **严禁破坏 DSH 环境**。任何安装/卸载/更新只走 DSH 官方插件管理器（`plugin_manager` 工具或用户在设置界面操作），绝不手写 profile 目录（`~/.dsh/profiles/desktop/`）下的 `package.json` / `cordis.patch.yml` / `cordis.yml`，绝不在 profile 目录里跑 `pnpm`。
2. **兼容性优先**。任何 API 用法必须先核对 app 内安装的真实源码（读法见下），不得凭记忆猜签名。
3. 本工程是 bundle 源码目录，`dsh.bundle.patch` 只 insert 一条配置（`id: qdrant, name: '@setsunayang/dsh-qdrant'`），不 override 任何现有插件，不 shadow 任何 builtin UI。
4. 连接信息（baseUrl/token、embedding 三元组）存客户端 localStorage（key `dsh-qdrant.connection`），**不写进工程文件、不写进插件包、不做任何持久化到仓库的动作**。
5. **dsh-qdrant 与系统里的 `QDRANT_*` 环境变量（`QDRANT_BASE_URL` / `QDRANT_EMBEDDING_*` 等）没有任何关系**——那些变量属于其他工具的配置，插件一行都不读；插件配置的唯一来源是设置页存进 localStorage 的 `dsh-qdrant.connection`。**dsh-qdrant 与 qdrant skill 更是两个互相独立的项目**（一个是 DSH 插件工程，一个是独立的 skill，各自有自己的配置存储）。排查/调研本插件问题时，唯一有效凭据是设置页状态（用户截图、测试按钮结果），绝不拿环境变量或其他工具的配置来推断本插件的行为（2026-12-05 实证教训：把环境变量里的旧 embedding 地址当成插件配置检查，方向全错）。

## 四、工程结构

```
dsh-qdrant/
├── package.json        # bundle manifest：exports、dsh.bundle.patch、dsh.client
├── cordis.patch.yml    # loader patch：仅一条 insert {id: qdrant, name: '@setsunayang/dsh-qdrant'}
├── index.js            # Host 半：会话提炼远程服务 QdrantExtractService（见五之二）
├── client.js           # 全部客户端 UI（见下）
├── galaxy-samplers.js  # 星系形状 3D 采样器（ESM 源文件；client.js 内联了同一份代码）
├── test-galaxy-samplers.js  # 采样器自测脚本：node test-galaxy-samplers.js
├── AGENTS.md           # 本文件：项目宪法（仓库文档，不入 bundle files）
├── BUGLIST.md          # 已修复 bug 台账（仓库文档，不入 bundle files）
├── README.md           # 面向人的说明：功能、用法、已知限制（仓库文档，不入 bundle files）
├── LICENSE             # 许可证（仓库文档，不入 bundle files）
├── openspec/           # OpenSpec 规范与变更提案（changes/ specs/ config.yaml，仓库文档，不入 bundle files）
├── locale/en.json      # 仅 meta.title / meta.description / meta.detail
├── locale/zh.json      # 仅 meta.title / meta.description / meta.detail
├── icon.svg            # Qdrant 官方标志（Simple Icons，CC0；品牌红 #DC244C）
└── docs/
    ├── DETAIL.md                  # 插件详情页展示的说明文档
    ├── DEPLOY.md                  # 部署说明
    ├── PUBLISH.md                 # 发布流程说明
    ├── galaxy-shapes.json         # 30 种星系形态元数据（id/中文名/类型/采样参数）
    ├── galaxy-samplers-selftest.txt  # 采样器自测输出留档
    └── nebula-demo.gif            # 星云视图演示动图
```

- **BUGLIST.md（bug 台账）**：记录至今**所有明确修复成功**的 bug——现象、根因、修复方法、经验启发，`B01` 起全局编号。用法：①改某块代码前先扫相关条目，避免复踩已修过的坑；②修完新 bug **立即补录**（编号顺延）；③它是具体案例复盘，第六节「已知坑」是从案例提炼的流程规则，两者互为索引——已知坑里每条实证规则都能在 BUGLIST.md 找到对应案例（如 HMR 崩溃 = B03，桥 = B06，白名单 = B11，浅色模式 = B18）。

`package.json` 的 `files[]` **只收 12 项**：`index.js` / `client.js` / `cordis.patch.yml` / `locale/en.json` / `locale/zh.json` / `docs/DETAIL.md` / `docs/DEPLOY.md` / `docs/galaxy-shapes.json` / `docs/galaxy-samplers-selftest.txt` / `galaxy-samplers.js` / `test-galaxy-samplers.js` / `icon.svg`。**仓库文档不进包**：AGENTS.md、BUGLIST.md、README.md、LICENSE、openspec/、docs/PUBLISH.md、docs/nebula-demo.gif 都不在 `files[]` 里（新增需要进包的文件时要同步加进 `files[]`）。

- **界面文案不在 `locale/*.json` 里**：locale 两个文件**只有 `meta.title` / `meta.description` / `meta.detail`**（给插件市场/详情页用）；所有界面文案都内联在 `client.js` 顶部的 zh/en 文案对象里（`client.js:26-333`），改文案改 client.js，**不要去改 locale/**。
- **形状 id 的权威源是 `client.js` 里的内联 `GALAXY_SHAPES`**（`client.js:3065-3096`），**不是 `docs/galaxy-shapes.json`**：两份各 30 条、kind/params/中文名逐条一致，但**有 20 条的 id 对不上**（内联 `spiral-sa` / `barred-sbb` / `sombrero` ↔ 文档 `bulge-dominated-disc` / `barred-spiral-sbb` / `sombrero-type`）。`readConfig` 的 `isKnownShapeId` 白名单只认内联 id，照文档往 `nebulaShape` 写会被**静默丢弃**并回落默认 `barred-sbb`；要改形状就两边 id 一起改。
- `galaxy-samplers.js` 是采样器的**源文件**（ESM，带 `export`），client.js 里是去掉 `export` 后的内联副本（`client.js:3113-3471`，与源逐行一致）——改采样器时两边都要同步，别只改一处。

## 五、client.js 关键契约（勿改结构，只按此模式扩展）

- 模块加载：`window.__ModuleLoader__.load({ id: '@setsunayang/dsh-qdrant', factory(require) {...} })`；React 从模块表 `require('react')`，UI 全部用 `React.createElement`（别名 `h`），**无 JSX、无构建步骤、零依赖**。factory 顶部有 build 标记 console.log，「加载中」文案也带 build 号——浏览器端代码版本靠 UI 上的版本号分辨（用户打不开 devtools）。
- 常量：`NS='qdrant'`（locale namespace）、`TAB_ID='dsh-qdrant'`、`KIND='qdrant'`、`STORE_KEY='dsh-qdrant.connection'`、`BRAND='#DC244C'`。
- 配置对象（localStorage key `dsh-qdrant.connection`）共 **11 个字段**：`baseUrl` / `token`（Qdrant）+ `embUrl` / `embModel` / `embKey` / `embProto`（Embedding，协议取值 `openai` | `ollama` | `ollama-legacy`）+ `nebulaMaxPoints`（设置页点数配额，默认 20000）/ `nebulaPoints`（工具栏本次加载数，默认 0）/ `nebulaCollections`（选中的集合名，**形态是数组但代码层不保证长度 ≤1**——`readConfig` 只做去重过滤，消费端一律取首项；字段名与形态保留是为了兼容老数据和多集合时代的下游签名，单选后语义是「最多一个名字」，不要据此认为支持多选）/ `nebulaShape`（星系形状 id，空串=默认 `barred-sbb`）/ `nebulaSpin`（星系自转速度，0–4，默认 1，0 = 停转但会**回卷到未旋转姿态**，见八）。`readConfig`/`writeConfig` 整体读写 localStorage；**`readConfig` 是白名单式的——任何被写入的 key 都必须同时在 `readConfig` 的 empty 与 parsed 分支里放行，否则该字段会被静默丢弃**（历史上 `nebulaShape`/`nebulaCollections` 就是这么丢的，形状下拉从未生效）。`writeConfig` 派发 `CustomEvent(STORE_KEY)`，`QdrantBody` 与 `NebulaView` 监听即时刷新（**`QdrantSettings` 不监听 `STORE_KEY`**——向导与设置页同时保存时会用旧表单值互相覆盖）。设置页三区块各自 `writeConfig(Object.assign(readConfig(), { 本区块字段 }))`，避免覆盖其他区块——但这是**全量覆盖式**写入，新开字段必须两边同时改。
- `apply(ctx)` 里每个注册都包在 `ctx.effect(fn, '描述')` 中，共 10 个：
  1. `ctx.locale.register(NS, {zh, en})`
  2. `ctx.get('inputTriggers')` → `inputTriggers.registerSource(qdrantSlashSource(ctx.locale.bind(NS)))`（取不到服务返回 undefined；source 契约见五之三）
  3. 注入按钮按压反馈样式（`.dshq-btn` / `.dshq-field` / `.dshq-link` / `.dshq-bubble*` 单条 `<style>`，卸载时移除）——inline style 表达不了 `:hover/:active`
  4. `ctx.sidebarRightTabs.register({id: TAB_ID, kind: KIND, title, guide:[{id:'open', order:80, title, description, icon}]})`——`icon` 是组件，Guide 卡片用品牌红
  5. `ctx.slots.inject('sidebar.right.pane.tab', {name, key: TAB_ID, locale: NS}, QdrantBody)`——**key 必须等于 tab 定义的 id**
  6. `ctx.slots.inject('sidebar.right.pane.tab.title', {name, key: TAB_ID, locale: NS}, QdrantTitle)`——tab 芯片图标+文字（`useTabInfo()` 取 `tab.title`）
  7. `ctx.slots.inject('settings.section', {name, id:'qdrant', order:90, label, locale: NS}, QdrantSettings)`
  8. `ctx.slots.inject('settings.section.icon', () => ctx.slots.register({name:'settings.section.icon', id:'qdrant'}, (p)=>h(QdrantIcon,{size:p?.size??16})))`——设置侧栏导航图标（v0.4.6 起）；座位按 section id 匹配，不传 color，跟随导航文字色
  9. `ctx.slots.inject('conversation.view', () => ctx.slots.register({name:'conversation.view', id:VIEW_ID, order:20, label: () => ctx.locale.bind(NS)('nebulaTab'), locale: NS, inject:(sid)=>({sessionId:sid})}, (viewProps)=>h(NebulaBoundary,null,h(NebulaView,viewProps))))`——**order 20 让「星云」排在对话(0)/轨迹(10)之后**；外层必须包错误边界（`NebulaBoundary`），否则组件异常整页白屏；`inject` 把会话 id 作为 `sessionId` prop 传入
  10. `ctx.slots.inject('conversation.input.overlay', () => ctx.slots.register({name:'conversation.input.overlay', id:'qdrant-search-bubble', order:5, locale: NS, inject:(sid)=>({sessionId:sid})}, QdrantSearchBubble))`——斜杠搜索结果气泡，**只此一个 id**（见五之三末条）
- **交互反馈的分层规则（B36，2026-12-03）**：inline style 优先级高于一切 CSS 选择器（含 `:hover/:active`），所以基础 paint（按钮/输入框的 background、border）只写在 `<style>` 的 `.dshq-btn`/`.dshq-field` 类规则里，buttonStyle/inputStyle **不得**再写这两个属性；需要特殊外观的覆盖（品牌红主按钮、删除确认红边、limitFlash 背景）才写 inline。想让伪类改变的属性，绝不能出现在 inline 里。
- `inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'sessions', 'uiConversation', 'connection', 'inputTriggers']`（build `20261219-77` 起末项由 `'commandUi'` 换成 `'inputTriggers'`）；**每一个 inject 项都是激活闸门——缺服务则整个插件不 ACTIVE**，所以只声明真正用到的。`'remote'` 已删：宿主半边由 connection RPC 访问，`ctx.remote` 全文件零调用。`'sessions'`/`'uiConversation'` 供会话提取读取消息，`'connection'` 供 RPC，`'inputTriggers'` 供斜杠 source。`package.json` 的 `dsh.client.inject` 需含 `@deepseek-ai/dsh-client-locale`、`@deepseek-ai/dsh-client-connection`、`@deepseek-ai/dsh-client-ui-conversation`、`@deepseek-ai/dsh-client-ui-input-trigger`、`@deepseek-ai/dsh-client-ui-sidebar-right`、`@deepseek-ai/dsh-client-ui-settings`、`@deepseek-ai/dsh-api-gateway`、`@deepseek-ai/dsh-api-session-controller`（激活排序用，不 import 为模块）；`@deepseek-ai/dsh-client-ui-commands` 已随 `commandUi` 一起移除，别加回来。
- Qdrant REST 封装：统一入口 `apiRequest(method, config, path, payload, timeoutMs)`（第 5 参可覆盖超时，默认 10 秒，见下），`apiGet` / `apiPost` / `apiPut` / `apiDelete` 都是薄封装；另有一个带超时的 POST 变体 `apiPostTimeout(config, path, payload, ms)`（大集合滚动与空集合探针用它）。自动带 `api-key` header，错误拼 HTTP 状态 + Qdrant `status.error`。
- 已用端点：`GET /collections`、`GET /collections/{name}`、`POST /collections/{name}/points/scroll`（样例 limit 10；星云加载走它）、`POST /collections/{name}/points/search`（向量搜索，limit 20）、`PUT /collections/{name}`（建集合）、`DELETE /collections/{name}`（删集合）、`POST /collections/{name}/points`（按 id 取点，v0.4.7 起）、`PUT /collections/{name}/points`（会话提取写入，v0.4.8 起）、`PUT /collections/{name}/index?wait=true`（建 payload 索引，body `{field_name, field_schema}`）、`DELETE /collections/{name}/index/{field}?wait=true`（删 payload 索引，字段名 `encodeURIComponent`）。
- 右侧栏集合详情（build `20261218-71` 起，B47；索引管理 `20261219-72`）：`CollectionDetail` 展示 `GET /collections/{name}` 已返回的 `config.params.vectors.distance`（仅字符串时）、`optimizer_status`（字符串 `ok` 绿色，其他字符串/对象 `error` 红色）、`indexed_vectors_count / points_count` 进度（两者都是有限数字且点数 > 0 才显示，>100 截到 100；**0% 且优化器 ok 时改显示 `indexedVectorsLow` 说明「数据量较少，暂不建向量索引，不影响搜索」，不显示百分比**，优化器非 ok 仍显示 `0 / N（0%）`）、`payload_schema` 字段表（字段名、`data_type`、`info.points`）。**payload 索引管理**：`PAYLOAD_INDEX_TYPES` 7 种（keyword/integer/float/bool/datetime/geo/text，原生 `<select>`），字段名输入 +「建索引」→ `createPayloadIndex`（`PUT /collections/{name}/index?wait=true`，body `{field_name, field_schema}`）；每行「删除」两击确认（`indexDeleteArmed`）→ `deletePayloadIndex`（`DELETE /collections/{name}/index/{field}?wait=true`，字段 `encodeURIComponent`）。`wait=true` 返回后重新 `fetchCollectionDetail` 刷新列表；失败走 `wrapNetError` 写入独立的 `indexError` 行内提示（**不要用会替换整页 detail 的 `setError`**），成功写 `indexNotice`；`indexBusy` 期间表单与删除按钮全部 disabled，按钮文案 `payloadIndexBusy`。未实现：集合配置修改、文本索引 tokenizer 等参数自定义。数值 / 状态类字段缺失或为 `null` 时静默不显示、不显示 `?` 占位（`payload_schema` 缺失或为空时显示空态文案）。向量开关（`20261219-73` 起）：数据加载 effect 的依赖只有 `config.baseUrl, config.token, name, appliedFilter`，总是取不带向量的样例（`with_vector:false`）；「显示向量」由 `toggleVectors` 单独发一次 `with_vector:true` 的 scroll（`vectorBusy` 期间按钮禁用），成功后 `sampleWithVectors=true`；「隐藏向量」只 `setWithVector(false)`，不请求、不清空 `detail/sample`、不出现「加载中」；隐藏后再显示复用已取到的向量，不再请求。切换集合 / 重拉 effect 时三项（`withVector/sampleWithVectors/vectorBusy`）全部复位。用 `sampleSeq` ref 递增代次防止过期的向量响应写回。向量行渲染条件是 `withVector && sampleWithVectors`，由 `VECTOR_PREVIEW = 8` 截断预览（`vectorLines` / `shortVectorNumber`，数字最多 4 位小数，命名向量按名分行）。`searchPoints` 的 `limit` 是 **20**（与星云内搜索一致），`fetchSamplePoints` 仍是 **10**——两者不共用一个常量，改一处别忘另一处。
- 超时：`REQUEST_TIMEOUT_MS=10000`；`withTimeout(promise, ms)` 是**手写 `new Promise` + setTimeout 裁决**（超时抛 `name='TimeoutError'` 的 Error，promise 落地后清 timer），**不是 Promise.race**。**教训：AbortSignal.timeout 在该 webview 中创建了但从不触发，不可依赖**；`fetchTimeout()` 返回的 signal 只在**没传 timeoutMs** 时才挂到 fetch 上（`apiRequest` 里 `const extra = timeoutMs ? {} : fetchTimeout();`），传了超时就完全不挂——否则默认 10 秒的 signal 会把 60 秒的大集合滚动提前掐断（`PAGE_TIMEOUT_MS=60000`，滚动与空集合探针走 `apiPostTimeout`）。
- 网络错误文案定稿（用户拍板，极简一句）：`wrapNetError(e, timeoutMs)`——TypeError → 「请检查连接配置」；超时 → 「请求超时（N 秒）：服务器未响应，地址或端口可能有误」；`/array buffer allocation|invalid array length/i` → 「内存不足：点数上限超出浏览器可用内存，请调小「点数上限」后重试」。**教训：no-cors 探测对任何 HTTP 应答都算可达，不能区分 CORS 拦截与连不上，已回退；用户偏好一句可行动的话，不解释机制。**
- Embedding：`embedText(config, text)` 按 `config.embProto` 走三种协议之一（`Authorization: Bearer embKey`），未配置时抛 `NEED_EMB_CONFIG` 由 UI 转提示：
  - `openai`（默认）：`{embUrl}/embeddings`，body `{model, input:[text]}`，取 `data[0].embedding`
  - `ollama`：`{embUrl}/api/embed`，body `{model, input:[text]}`，取 `embeddings[0]`
  - `ollama-legacy`：`{embUrl}/api/embeddings`，body `{model, prompt:text}`，取 `embedding`
  **服务端 Qdrant OSS 不能加载本地 embedding 模型**（server-side dense 推理是 Cloud 专属；本地部署用的是独立 OpenAI 兼容推理服务，容器化 Infinity + onnx 引擎，bge-m3 / 1024 维，凭据同样只存 localStorage）。协议选项只在设置页点「保存」后落盘；「测试」按钮用界面当前值。
- payload 过滤：`parseFilter(text)`（`字段=值 && …`，true/false → boolean、纯数字 → number，其余 string），非法格式抛中文错误直接显示。
- 集合点数：`fetchCounts` 用 3 并发 worker 池批量拉详情，结果缓存在模块级 `countCache`（key `baseUrl|name`），`CollectionList` 刷新时 `countCache.clear()`；新增列表类 UI 沿用这套缓存，不要每行各发一个请求。**取数条件是「没缓存 or 有脏标记 or 上次失败且已过重试窗口」（B44/B45）**：`countDirty` 是与 `countCache` 并列的模块级 `Map<key, 代次>`（B45 从 `Set` 改成带代次的 `Map`——两轮拉取并发时，后发的那轮才允许写缓存），由写入方 `markCountsDirty(baseUrl, name)` 取新代次、`fetchCounts` 只在「自己看到的代次仍是当前代次 且 自己的写令牌仍是最新」时才写缓存并清标记。点数有三种态：`null`（还没有数字，行上 `…`）、`COUNT_FAILED = -1`（读失败，行上 `—`，30 秒内不重试）、数字。**`points_count` 按 Qdrant schema 是 `integer | null`，`null` 是合法回答而不是失败，必须归一到 `Number` 再判 `Number.isFinite(n) && n >= 0`（B46）；把它记成失败会显示「读取失败」，误导用户去点刷新。**它存在的唯一理由是**跨界面通知**——侧栏页签默认不保活（`keepMounted` 未开），点「提取会话」写入新点时列表可能根本没挂载，事件送不到，只能靠这个活得比组件长的标记在下次挂载时把点数拉新。**别用 `countCache.delete(key)` 代替脏标记**：删 key 会让行立刻读到 `null` 闪 `…`，保留旧值、成功后再覆盖才是安静更新。跨界面事件是 `DATA_EVENT = 'dsh-qdrant.data'`（`notifyDataChanged({kind, collections, baseUrl, delta})`——`collections` 是这次写入涉及的集合名数组，列表只重拉这几列，别再退回单数 `collection`），**与 `STORE_KEY` 语义严格分开**——后者是「配置变了，各界面重读 localStorage」。目前只有两条写入路径派发（`confirmExtract` / `retryExtract`）；建/删集合走的是列表自己的本地 `setReload`，**将来新增任何跨界面写入（别的 slot 里 upsert、后台任务等）都必须成对调用 `markCountsDirty` + `notifyDataChanged`**，否则侧栏点数会永久陈旧。
- 样式全部 inline + DSH 主题 token（`--dsw-alias-label-primary/secondary/tertiary`、`--dsw-alias-bg-layer-1`、`--dsw-alias-border-l3`、`--dsw-alias-interactive-bg-hover`、`--dsw-radius-xl`），新增 UI 必须继续用 token，不写死颜色（品牌红图标与语义色例外：成功绿 #2e8b46、错误红 #d0453c）。
- 星云渲染管线（改引擎 / 聚类前必读）：
  - **采样**：每次加载重掷种子 `mulberry32((Date.now() ^ hashStr(names.join('|') + limit)) >>> 0)`，逐块 `sampler(shape.params, m, galaxyRand)` 追加进 `gRaw`（Float32Array(limit*3)）。注意「坐标尺度约 [-1,1]」的注释对 **spiral-sa 不成立**（bulge=0.9 的核球高斯 3σ 尾巴实测可到模长 3.6）。
  - **投影**：`DIST=3.2, FOV=2.0`；`depth = DIST - z2` **必须夹取**——现行 `if (!(depth > 0.05)) depth = 0.05;`（负数 / 零 / NaN 一并吞掉），否则 pers/rad 变负、`g.arc` 抛 IndexSizeError。夹取后星点落画布外被裁掉（物理正确）。别删这行。
  - **聚类（增量，build 20261129-27）**：`kmeansAssign` 未动（只返回 labels，无质心）；`fullCluster` 跑全量后**从分区反推质心**存 `centroids`；每块判定 `!centroids || centK !== kFor(rawN) || newSince >= Math.max(NEBULA_RECLUSTER_MIN /*512*/, rawN >> 1)`，不满足走廉价路径（新星 `kFor` 就近认领质心，读 gRaw，O(k)/点）。`makeStarColors(labels, n, k, out, from)` 第 4 参复用输出数组（流式传 `colorsBuf`）、第 5 参只刷 `[from, n)`（廉价路径传 `colorFrom = clusterN`，旧色不动）。加载收尾若 `newSince > 0` 补一次全量，保证最终分区干净。
  - **绘制（精灵化，build 20261129-28）**：模块级精灵 kit（`nbBuildGlowMips` / `nbBuildSpikeMips`，≤24 色桶加权 k-means 调色板）在 setData 时懒建离屏精灵（含 mip 金字塔），每星每帧 2 次 drawImage + 2 次 setTransform（旋转角走 setTransform 精确值不量化，保「无规则星芒」）；`ensureCapacity(n)` 保证**帧内零分配**（所有缓冲只在这里分配，draw() 里零 new），但它是**按所需精确尺寸增长**（`S.screen.length < n*3` 才重分配，既不几何增长也不缩容）——流式加载时 n 每涨一截就把 13 个缓冲重分配一次，且 `phaseArr/rotArr/variantArr` 一旦触发 reHash 就**从下标 0 重算**全部哈希常数（`from = reHash ? 0 : S.extN`）；帧率固定 `ANIM_MIN_MS = 1000/60`（自适应降帧已删）；draw 抛错 try/catch 兜底。改星芒/辉光公式时：kit 与 draw 里的公式必须同步改（kit 是「逐字节复现」draw 原公式的副本，两处不一致会画两种星星）。
  - **自转**：`SPIN_BINS=64 / SPIN_PERIOD=240 / SPIN_DIFF=0.05`，相位增量累加 + dt 钳制 0.25s；帧率固定 60fps（自适应降帧已随精灵化绘制删除）；draw() 抛错要 try/catch（否则画布静默冻结）。

## 五之二、Host 半（index.js）：会话提炼远程服务

> 证据等级：只有「必须写 `static inject`」那条是**真运行时对照实验**（BUGLIST B39）；本节的其余条目是**读 asar 内官方源码静态核对**（行号即为依据），不是跑出来的。改这里之前先按第六节方法复核对应行号，别把静态结论当实证。

- **形态**：零 import 的手写 cordis service（`export default class QdrantExtractService`）。DSH 的 loader 会直接实例化它——cordis-plugin-loader/src/config/entry.ts:233-236 → `ctx.registry.plugin(plugin, config)` → Fiber 的 `isConstructor` 分支 `new runtime.callback(ctx, config)`；**全仓 `instanceof Service` 命中 0 处**，不要求继承官方 `TypertRemoteService`。
- **必须写 `static inject = ['llm', 'sessions']`**（B39 实证）：cordis 的 reflect get-trap **只对 inject 里声明过的名字返回服务**，否则抛 `cannot get property "llm" without inject`——真运行时对照实验验证过（无 inject 的 fiber 读 `ctx.llm`/`ctx.sessions` 全抛错，有 inject 则正常）。声明还让 fiber 等 LLM 运行时（`ctx.llm`，dsh-llm/src/index.ts:378）与会话存储（`ctx.sessions`，dsh-session/src/index.ts:1172）就位；反过来，缺任一注入服务则整个 host 半 fiber 不 ACTIVE。
- **远程方法的注册三件套**：原型上的 marker（`@deepseek-ai/dsh-typert-protocol/remote-methods` = 冻结的 `{version:1, methods:[{method, invocation:{kind:'direct'}}]}`）+ 实例上的 `this.typertRemote`（冻结的 `{service, serviceKey, namespace}`）+ `ctx.reflect.provide('qdrantExtract', this)`。网关靠这三样做 source 模式发现（dsh-api-gateway/src/index.ts:891-917）。**`provide` 必须放在构造函数最后**：网关只认 `typertRemote.namespace` 是字符串的服务，先 provide 再绑 typertRemote 会留下一个「已注册但不可发现」的半成品，客户端只看到笼统的 `invocation-unavailable`。
- **客户端不能用 `ctx.remote.qdrantExtract`**：那是**构建期生成**的产物（官方插件 `import type {} from '<pkg>/remote'`），运行期安装的第三方插件拿不到；dsh-api-remotes 只硬编码 32 个官方命名空间（dsh-api-remotes/src/client/index.ts:199-208）。本插件走 **connection RPC**：`ctx.connection.rpc.call('/api', 'qdrantExtract/<method>', { args })`——channel '/api' + endpoint '<namespace>/<method>' + 具名 args 对象，照抄 dsh-api-gateway/src/client/index.ts:452-458。因此 **client.js 的 inject 数组必须有 `'connection'`，package.json 的 `dsh.client.inject` 必须有 `@deepseek-ai/dsh-client-connection`**（官方先例：dsh-client-ui-settings-general）。客户端要同时认两种「Host 半不可用」：抛出的 `HTTP 404`，以及 HTTP 200 里 `{ok:false}` 信封中的 `not found / unknown endpoint / no active Remote method / invocation-unavailable / 服务装配失败`——两者都转 `EXTRACT_NO_REMOTE` 走手动兜底面板。
- **模型路由跟随当前会话的「当前选中」**（B42/B43，2026-12-06）：**三级读取，强到弱**——
  1. **活着的 Agent 的 `model.current()`**（首选）：`ctx.reflect.get('agents')`（免 inject 读法）→ `agents.get(sessionId)`（`dsh-agent/src/index.ts:580-582`）→ 校验 `agent.session` 归属 → `agent.model.current()`（`dsh-agent/src/model-selection.ts:105-120`，返回 `pending ?? lastUsed`）。**这是下拉框写、agent loop 读的同一个对象**（写入点 `dsh-api-session-controller/src/commands.ts:166-195` 的 `selectModel` → `agent.model.select(selected)`），切换的那一刻就是新值，不依赖任何事件时序。
  2. **`modelSelection` 会话投影**：`ctx.reflect.get('sessionProjections')` → `snapshot(session, ['modelSelection'])` → `values.modelSelection` → `next ?? lastUsed`。Agent 被释放（切走会话）后仍能答，但**滞后于界面**——它读的是已记录的事件，不是内存里的选择。
  3. **`session.requestHeader()`**：最后真正服务过请求的路由，作为兜底。
  三级都空才报 `no-route`。**绝不退回默认模型。** 为什么都用 `reflect.get` 而不是加 `static inject`：每个 inject 项都是整个 host 半的激活闸门，为可选增强把功能变成「宿主必须带这个 service 才能启动」不划算。
- **`route(sessionId)` 是给人看的探针**：返回 `'<provider>/<model>'`，**不调用模型**。客户端在提取前问一次并显示在确认对话框（`extractDialogModel` 文案）。它存在的唯一理由是用户能亲手确认「切换生效了」——打不开 devtools，不能靠日志。改模型路由逻辑时**保留这个端点**并保证它和 `summarize` 走同一个 `resolveSessionRoute`，否则探针会说谎。
- **方法签名与网关校验逐字对齐**：网关用 `methodParameterNames`（dsh-api-gateway/src/index.ts:1586-1620）从 Host 方法的 JS 源码解析参数名，所以 Host 方法的参数名必须与客户端 args 的键一致（`summarize(sessionId, text, signal)` / `mergePoints(sessionId, candidates, signal)`）。**`signal` 必须且只能放在最后一个参数**（同文件:926-938）：网关仅在参数列表以此结尾时注入取消信号，放中间会被判 `gateway/signature-invalid`；它不算业务参数，线上 payload 仍是 `{sessionId, text}`。
- **要点条数不设上限**：`normalizeLlmLines` 只剥列表标记与逐行去重，**不截断**；`summarize` 与 `mergePoints` 的输出条数都由内容实际决定（`MAX_OUTPUT_TOKENS = 8192` 是单次传输预算，不是条数上限）。客户端把无上限候选按 `MERGE_BATCH_BYTES = 120000`（低于 Host 的 `MAX_INPUT_BYTES = 200000` 字节入参守卫）分批调用 `mergePoints` 做 map-reduce，直到收敛。
- **超时与取消**：不要用 `AbortSignal.timeout`（不能合并调用方 signal，且 DOMException 不带 code）。用自写的 `deadline(timeoutMs, code)`（对齐 dsh-timeout/src/index.ts:99-121）：AbortController + 带 code 的 Error + `dispose()` 清 timer，在 `finally` 里释放；调用方的 signal 用 `AbortSignal.any([callerSignal, dl.signal])` 合并，用户关面板能立刻中止模型调用。
- **错误要能被网关带出去**：`error.code` 只有在该错误被认定为 DSH RemoteError 时才透传（dsh-api-gateway/src/index.ts:1516-1529 + dsh-typert-protocol/src/remote-error.ts:40-48，要求 `isDSHRemoteError === true` 且 code 是字符串），否则客户端只收到固定的 `gateway/internal`。**这条规则覆盖每一个错误出口，一个都不能漏**（B41：曾经 11 个出口只有 1 个走包装，用户永远只看到 `gateway/internal`）。现行 code 表：`qdrant-extract/bad-argument` / `no-route` / `call-timeout` / `cancelled` / `unavailable` / `model-failed` / `empty-output` / `too-long`。`generatePoints` 的 catch 按四步判定：已是 RemoteError 原样抛 → 自己的 deadline → 调用方取消 → 兜底 `model-failed`。客户端 `unwrapRemote` 只把 `unavailable` 降级成手动面板，其余 `qdrant-extract/*` 直接显示 Host 给的中文 message，不再靠英文文本正则匹配。
- **输入上限按 UTF-8 字节算**（`Buffer.byteLength`，对齐 dsh-session-title-llm/src/index.ts:247-250）：`MAX_INPUT_BYTES = 200000`。客户端按 48000 **字符**切段，中文一段约 144 KB，仍在上限内；但单条消息不切分，客户端会先做字节预检再发起调用，避免用户白等一轮才被拒。
- **不传自定义 `purpose`**：官方 purpose 表只声明 `'session-title'`（dsh-llm/src/types.ts:554-558），未声明的字符串会被适配器当传输元数据转发给厂商（dsh-llm-deepseek/src/adapter.ts:124-125）。
- **改了 index.js 若 UI 无变化**：Host 半是 ESM 模块，`set_plugin false→true` 反复开关可能复用旧模块实例；先重启 DSH 应用再排查。

## 五之三、斜杠指令 `/Qdrant`（客户端 inputTriggers source）

> 证据等级：API 契约来自读 asar 内官方源码静态核对（`dsh-client-ui-input-trigger`、`dsh-client-ui-conversation`、`dsh-client-ui-commands`），**不是跑出来的**；核心流程（`/Qdrant` 搜索 → 结果气泡 → 点选引用 → 发送）已于 2026-12-20 由用户在 GUI 实测通过，其余交互细节仍以实际为准。改这里之前先按第六节方法复核行号。

- **为什么不用 `ctx.commandUi.register`**：contribution 的 pick 走 `dispatch`（`dsh-client-ui-commands/src/client/service.ts:255-278`），**一律消费 token 并立即执行 action**，无法表达「只把文本补回输入框」；`matchEnter` 对 contribution 也是 `if (!bare) return undefined`（同文件:321-368）。用户要的是标准斜杠菜单行为——候选行高亮、回车补全、再输入参数提交——只有自注册 source 能做到。**不要再注册第二个别名**（曾经误加 `/Q`，造成菜单出现两条候选，用户明确否决，见 BUGLIST B50）。
- **注册**：`ctx.effect(() => { const inputTriggers = ctx.get('inputTriggers'); if (!inputTriggers) return undefined; return inputTriggers.registerSource(qdrantSlashSource(ctx.locale.bind(NS))); }, 'qdrant: slash source')`。service 对同 `trigger+name` 重复注册抛错，返回 disposer。
- **source 形状**（`qdrantSlashSource(t)`）：`{ trigger: '/', name: 'qdrant', order: -1, showGroupTitle: false, candidates, onPick, matchEnter }`。
  - `order: -1` 让本组排在宿主 `command`（无 order，即 0）与 `skill`（order 2）之前——roster 按 `(a.order ?? 0) - (b.order ?? 0)` 排序，小者在前，于是 `/Q` 的默认高亮就是这一行。
    - ⚠️ **这个排序只作用于菜单**（`roster.sources(trigger)`，`service.ts:103`）。`matchEnter` / `resolveClaim` 轮询的是 `roster.all()` = `live.sources`，即**注册顺序**（`service.ts:104`），与 `order` 无关。本插件在 `ui-commands` / `ui-skill` 之后加载，所以回车裁决时**宿主 source 先被问到**——它们对 `/Qdrant` 一律返回 `undefined`（`typedName` 查不到 contribution 与 host command）才会轮到本 source。真出现同名宿主命令时宿主会赢，这是既定行为，别靠调 `order` 去抢。
  - `showGroupTitle: false` 必须保留：宿主 locale 只登记了 `command` / `skill` / `subagent` 三个组名，未登记的名字会**原样显示**（`MenuView.tsx:141-146`）。
  - `candidates`：`!session || !session.sessionId` → `[]`；`query` trim + 小写后**为空则返回 `[]`**（只敲 `/` 时不干扰默认菜单）；`[NAME, label]` 任一 `includes(query)` 命中才返回单条 `[{ name: 'Qdrant', label: t('qdrantCommandLabel'), description: t('qdrantCommandDesc') }]`。
  - `onPick()` 返回 `{ text: '/Qdrant ' }`——纯文本补全（`facade.insertText` 只做 `replaceText`，不生成 chip、phase 仍 plain），caret 落在文本之后；补全后 `rememberDismissed` + 末尾空格让 `detectTrigger` 扫不到触发符，菜单不会重开。
  - `matchEnter(session, line, signal, envelope)`：`envelope.attachments > 0` → `undefined`（带附件的行放行成普通消息，别吞附件）；token 大小写不敏感比较；命中返回 `{ claim: { name: 'Qdrant', token: token + ' ', submit: (args) => runQdrantSearch(t, args, session.sessionId) } }`。**`token` 必须是用户实际敲的拼写**（不是规范名）：machine 用 `argsAfter(draft, claim.token)`（`input/machine.ts:23-32`）剥参数，规范 token 会让其他大小写写法静默丢参数。
- **灰色高亮是宿主的**：行 className 是 `clsx(css.item, active && css.active)`（`MenuView.tsx:161-166`），插件无法也无需干预；键盘 Enter 由 `KEY_ENTER_COMMAND` 先 `arbitrate('enter')`，菜单开着且有高亮时**只选候选不提交**（`input/editor/keymap.ts`）。
- **`runQdrantSearch(t, args, sessionId)`** 返回 `SubmitOutcome`：空参数 → `qdrantCommandPrompt`；`baseUrl` 空 → `notConfiguredTitle`；`config.nebulaCollections[0]` 空 → `qdrantCommandNoCollection`；catch 里 `NEED_EMB_CONFIG` → `searchNeedsEmb`，否则 `wrapNetError(e).message`（以上都是 `{kind:'error',text}`）。成功（含无命中）**不带 `text`**，返回 `{kind:'success'}`——machine 只在有 text 时弹 composer notice；命中结果写进下面的气泡。**它不弹 `EmbOnboard` 向导**（claim 的 submit 拿不到 React setter），只给文案——要改成向导得把配置引导挪到别处，别在这里硬塞。
- **结果气泡（build `20261220-78`，B51）**：`QdrantSearchBubble({t, sessionId, inputActions})` 注册在 `conversation.input.overlay`（会话语义槽，list slot，`ctx.slots.inject('conversation.input.overlay', () => ctx.slots.register({name:'conversation.input.overlay', id:'qdrant-search-bubble', order:5, locale:NS, inject:(sid)=>({sessionId:sid})}, QdrantSearchBubble))`）——**一个 id，不要再注册第二个**。`inputActions`（含 `insertQuote(text, summary): boolean`）由会话语义槽自动传入。
  - 数据通道是模块级 `slashBubble`（单条 `{seq, sessionId, name, query, hits}`，`seq` 自增）+ 订阅集合 `slashBubbleSubs`：claim 的 submit 在机器侧（非 React）调用 `setSlashBubble(...)` 写结果，气泡组件 mount 时订阅 store；不同 `sessionId` 的残留不显示；mount effect cleanup 只关自己 seq 的气泡。别企图从 submit 里拿 React setter。
  - 行内容：`hitPayloadText(hit)` → payload 是字符串原样用；对象有非空字符串 `content` 用它；否则 `JSON.stringify(payload)`；空则只显示 `#id`。分数 `Number.isFinite(Number(score)) ? Number(score).toFixed(4) : '?'`。原文最多两行（CSS `-webkit-line-clamp:2`），编号短摘要（超过 14 字符取 8+…+4）与分数用主题 token。**只读结果，不可改 payload / 不可翻页**。
  - 点一行 → `inputActions.insertQuote(quote, summary)`：`quote` 是完整原文（不截断），`summary = {label: t('qdrantBubbleQuoteLabel'), title: name + ' · #' + id, detail: t('score') + ': ' + score, body: 折成单行、超过 160 字截断加 …}`；返回 `true` 后 `dismissSlashBubble(seq)`，返回 `false`（编辑器只读/提交中）保持气泡。行按钮 onPointerDown `preventDefault` 是为保住 composer 焦点，不要删。
  - **任何其他用户动作都关闭气泡**：`activeSeq` 存在时组件在 document 捕获期挂 `pointerdown / keydown / wheel / scroll`、window `blur`、document `visibilitychange(hidden)`，target 不在 `rootRef` 内即 dismiss（气泡内部点击、滚动列表保留）；effect cleanup 必须移除全部六个监听。不要用全局 click 或 `onBlur` 冒泡（会误关内部点击）。
  - 样式：`.dshq-bubble` 绝对定位在宿主 `.overlayAnchor`（`position:absolute; inset:0 0 auto; height:0`，就在 composer card 里）内：`position:absolute; bottom:calc(100% + 8px); left:0; width:min(380px,100%); max-height:min(320px,60vh); z-index:100`，背景 `--dsw-alias-bg-layer-1`、边框 `--dsw-alias-border-l3`；列表 `.dshq-bubble-list` 自己滚动；行按钮 `.dshq-bubble-item` 基础背景透明，hover/active/focus 全用 token；空态显示 `qdrantCommandNoResults`；头部 `t('qdrantCommandResult').replace('{name}', mine.name)`。新增文案 zh/en 两侧同步（`qdrantBubbleTitle`、`qdrantBubbleQuoteLabel`）。
  - 回归：`.tmp/slash-bubble-check.mjs`（17 项，vm + 极简 React 假运行时）覆盖成功无 text、空结果、截 20、insertQuote 收到精确原文与 summary、insertQuote false 保留、外部事件关闭/内部不关/六个监听器清理；旧 `.tmp/rightbar-check.mjs` 44 项仍全绿。`.tmp` 不入库。

## 六、核对 API 契约的方法（改动前必做）

app 是 Electron asar 包，读源码用：

```bash
export ELECTRON_RUN_AS_NODE=1
"/Applications/DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness" -e '<node 脚本>'
```

相关包路径（asar 内）：`dsh/node_modules/@deepseek-ai/dsh-client-ui-sidebar-right/src/client/`（`tab-registry.ts`、`contract/slots.ts`）、`dsh-client-ui-settings/src/client/contract/slots.ts`、参考实现 `dsh-client-ui-sidebar-terminal/src/client/index.ts`。

已知坑：

- **修复过的 bug 的完整案例复盘在 `BUGLIST.md`（B01 起编号，含根因链、修复代码与验证方法）**：遇到类似现象先查它再动手；本节是从案例提炼的规则，两者互为索引（HMR 崩溃 = B03，桥 = B06，白名单吞字段 = B11，浅色模式 = B18）。
- `cordis_inspect_query` 的 `input` 参数传不进去（一直报 "input" must be an object），只能省略 input，所以无法按 name 过滤 Config 列表或带 root 查 Slots。
- 浏览器访问 GUI 需要认证，agent 无法直接目视验证界面；UI 验证靠用户确认（loading 文案里的 build 号是主要手段）。
- Windows 下 ssh 远程命令含引号/管道会被吞：复杂远程脚本先 base64 编码，远端 `echo <b64> | base64 -d | bash`。
- **星云视图的跨页签状态必须走 `nebulaNotify` 桥，不能用组件闭包里的 setter（2026-11-29 实证）**：会话视图组件在切页签（对话 / 轨迹 / 星云）时会卸载再挂载，新旧是两个不同的 React 实例；而星云的数据加载是异步循环，组件卸载后**仍会继续跑**。凡是「用户切走也要继续、并且切回来要立刻看到」的状态（data / phase / progress / streaming / error / hits / searchError），统一走模块级 `nebulaNotify`（client.js:1329 定义，NebulaView 每次渲染把 setter 注册进去、卸载时置 null）转发给**当前挂载的实例**，同时写 `nebulaCache` 供下次挂载取初值。桥对象的完整键（client.js:3920 `const mine = {...}`，共 8 个）：`setPhase / setProgress / setStreaming / setLoadError / setNebulaData / setNebulaHits / setNebulaSearchError / setExtractState`——新增跨实例状态时同步扩这个对象和 `nebulaCache` 字段。commit 写数据的原则（client.js:4050）：有桥走桥、无桥且实例存活走本地 setData、否则只写缓存；旧实例 cleanup 只在 `nebulaNotify === mine` 时才置 null（防止打死新实例的桥）。踩过的坑：结果直接调「发起那次加载的实例」的 `setData`（闭包绑定）→ 卸载后写入被 React 丢弃 → 用户看到「切走再切回：进度在涨（进度走桥）但星星不实时长（数据走闭包，被丢弃），再切一次星星暴增（新实例读到已攒满的缓存）」。同理，任何新加的跨实例状态都要先想清楚"没人挂载时它去哪"。
- **改包名的残留必须当场清干净（B31）**：DSH 元信息校验要求「icon 所在包的 package.json name ≡ 插件 specifier 的包名」；profile 里残留的旧名孤儿 link 会成为裸名解析入口，让校验按旧名失败（报 icon must remain inside its package directory）。装/装回一律用完整 scoped 名；发布 npm 前用 `npm pack --dry-run` 解包核对三处名字契约一致，同版本不可重发，改内容必须升版本。
- **link 依赖会被 registry 快照顶掉（2026-12-04 实证，B37）**：在做 npm 发布 / 安装 npm 包一类操作后，profile 里的 `link:` 依赖可能被替换成**钉死版本的 registry 快照**（`node_modules/@setsunayang/dsh-qdrant` 从软链接变成真实目录，package.json 从 `"link:..."` 变成 `"0.4.x"`）。此时工作区里改什么都不会生效——重载、重启应用都只跑旧快照，症状极像「代码被回退」。排查口诀：UI 异常先 `ls -ld` 看 profile 里是不是软链、`grep '"@setsunayang/dsh-qdrant"' profile/package.json` 是不是 `link:`。修复：`plugin_manager remove_bundle '@setsunayang/dsh-qdrant'` → `install_bundle`（spec=本工程目录）恢复 link。注意管理器对「同名已安装」会报 `already-installed` 拒绝重装，必须先 remove。
- **client.js 多步编辑会触发渲染进程崩溃（2026-11-29 实证）**：DSH 客户端带 HMR，client.js 每次落盘都会被立即热加载进浏览器。把一次改动拆成多个 edit 分步落盘时，「半成品」中间态（语法残缺、声明重复）会被原样推给渲染进程。语法错误叠加星云大集合渲染的内存压力，曾直接 crash 掉 renderer（崩溃日志 `logs\crash-*.log` 里留下 `missing ) after argument list` 等半成品报错）。规避：①小改动尽量一次性写入（先想好完整代码，一次 edit 完成）；②连续多处改动（涉及同一文件多个 edit 才能自洽的），先 `plugin_manager set_plugin 'include:qdrant' false` 禁用插件，改完全部编辑后再启用；③绝不在用户正在拉取数据时重载（会杀掉拉取进度，另见既有教训）。

- **任何需要向量化（embedText）的入口都必须在未配置时弹出 `EmbOnboard` 向导（2026-12-01 约定）**：向导是唯一的配置引导路径，不要新造"提示文字 + 指路设置页"的样式。写法：功能函数入口先判 `config.embUrl.trim()==='' || config.embModel.trim()===''`，是则 `setEmbWizardOpen(true)` 并 return（星云在 NebulaView runSearch、详情页在 CollectionDetail runSearch 各有一份守卫可照抄）；`EmbOnboard` 组件与 overlay 挂载点见 client.js 中 `function EmbOnboard` 与两处 `embWizardOpen ? h(EmbOnboard…)`。新增向量化功能时同步加守卫，否则用户只看到一句报错无路可走。**例外：`/Qdrant` 斜杠指令的 submit 拿不到 React setter，未配置 Embedding 时只在输入框下方给 `searchNeedsEmb` 提示，不弹向导（见五之三）。**

## 七、安装 / 重载 / 验证流程

1. 改完代码先 `node --check client.js && node --check index.js`（本项目无构建步骤，源码即产物）。
2. 安装：`plugin_manager` 的 `install_bundle`，spec 为本目录。**先确认 profile 里装的是哪种形态**：`grep '"@setsunayang/dsh-qdrant"' ~/.dsh/profiles/desktop/package.json` —— 若是 `"link:..."`（软链指向本工程目录），**日常改动不需要重装**，只要走第 3 步重载即可；若是 `"^0.4.x"`（registry 快照，B37），**工作区里改什么都不生效**，必须先 `remove_bundle` 再 `install_bundle`（spec = 本工程目录）恢复 link。**当前（2026-12-18 复核）profile 是 `link:` 软链**（指向本工程目录，`node_modules/@setsunayang/dsh-qdrant` 也是软链），日常改动重载即可看见；此前（2026-12-11 记录）曾是 `^0.4.8` 快照——每次仍以 `ls -ld` 与 `grep` 实查为准，别信这段文字。
3. 重载：`plugin_manager` `set_plugin`，`target: 'include:qdrant'`，先 `false` 再 `true`，看到 `application: "applied"` 无 warning 即成功；然后让用户刷新 DSH 窗口。
4. 验证挂载：`plugin_manager` `list_plugins` 翻到 `include:qdrant`（moduleName `@setsunayang/dsh-qdrant`，fiberPhase `active`）；profile `package.json` 里应有 `"@setsunayang/dsh-qdrant": "link:..."`（或版本号，若走的是 npm 安装）。改名后安装需重启 DSH 应用（package-moved 变更），且 profile 里可能残留旧名 `dsh-qdrant` 的 link 依赖与 `node_modules/dsh-qdrant` 链接——两者指向同一目录，无害但应清理。

## 八、已知限制

> 面向**用户**的注意事项（部署资源、条数限制、视觉怪象等）写在 `README.md` 的「已知限制」一节；本节只留会影响**改代码**的工程性限制。

- **Qdrant 1.18+ 默认开 CORS**（`service.enable_cors` 默认 true），老版本才需要 `--cors-allow-origin`（1.18 CLI 已无此参数，加了会启动失败）。云服务器若外网不通，先查云厂商安全组，不是系统防火墙。
- embedding 模型维度必须与目标集合建集合时维度一致（bge-m3 为 1024 维），对不上 Qdrant 报维度错误，插件原样显示——**插件不做任何维度自适应，别去加**。
- token 在 web 存储层（同 origin 代码可见）；若用户要求更严，可迁移到 Host 侧 bundle config。环境变量兜底不可行（web 客户端读不到宿主 `process.env`，除非做 RPC 桥接），已删除。
- payload 过滤只对已建索引字段高效（性能事实）；样例列表固定 10 条、搜索固定 Top-20，**两者都没有分页**，要做分页得先加 `offset` 参数。
- 星云视图**不拉向量**（build 20261129-25 起）：scroll 只取点 id（`with_vector: false`），星星坐标来自星系形状采样器，向量一次都没被用到。瓶颈演变：服务端读向量（swap 时慢几十倍）→ 客户端逐块全量 k-means（build 20261129-27 改增量聚类）→ 每帧 ~10 次画布调用的逐星路径绘制（build 20261129-28 改精灵化，每星 2 drawImage + 2 setTransform，n=10240 帧均 4ms）→ 现在剩余瓶颈是**流式期间的画布重绘本身**（新星星出现必然要重画）。一次拉取上限 = 「本次加载数」与「点数配额」取小，超过 50 万会做预检拦截。
- 星系采样器里**只有 spiral-sa（核球主导盘星系）的坐标能越过相机平面**（bulge=0.9 核球高斯尾巴，实测模长最大 3.6 > DIST 3.2）；投影处已有 depth 夹取兜底（build 20261129-26），但给它新增采样逻辑或调大 bulge 时要记得这一点。
- 星云的点与形状是**随机种子**（每次加载重掷）映射到形态采样点的：点按 scroll 顺序排列、按形状采样点的顺序落位，所以同一批点在两次加载里位置不同。**注意：星云目前不做「按语义排序 / 用向量聚类」的语义布局**（那套 PCA + 语义排序的实现已随多星系方案一起删掉），文档里不要再这么描述。
- 星系自转是**差速**的（核快缘慢，`SPIN_PERIOD=240` 秒/圈、`SPIN_DIFF=0.05`）：长时间挂着不动（>1 小时）旋臂会缓慢收紧；相位用增量累加 + dt 钳制，切后台标签页回来不会瞬移。
- 自转速度设 0 **不是「停在当前角度」而是「回卷到未旋转姿态」**：旋转从不烘焙进坐标（每帧都从 `S.coords` 原坐标 + 桶相位重算，`spin > 0` 才施加），`setSpin(0)` 会置 `prValid = false` 触发重投影，而重投影时 spin 已是 0、不再施加旋转 → 星系瞬间转回初始朝向。星星的闪烁动画仍在跑（重绘循环常驻），界面文案已按「只停旋转」措辞，但视觉上会看到回卷。
- 星云默认俯视角较低（`pitch=-0.25`），低角度下自转看起来偏"横向摆动"；把视角往上拖一点更明显。
- **会话提炼的增量位置以「带文本的消息条数」为单位**（localStorage `dsh-qdrant.extractPos`，sessionId → `{count, head}`，B40 起；旧版是裸数字，读的时候按「只有 count 有效」兼容）：`head` 是第 `count-1` 条消息的指纹（`role|text` 折叠空白取前 80 字），读回时先验指纹——会话中间删/插消息会让 count 失效，指纹对不上就回退全量重提炼（点 id 幂等，重提炼不会产生重复数据）。原地编辑**已提取过**的消息本身仍然不会被重新提炼，要重提就清掉该 sessionId 的记录。
- **幂等写入的前提是「要点逐字相同」**：点 id = UUIDv5(`session-extract:<content>`)，模型两次给出措辞不同的同一件事会写成两个点。这不是 bug，是模型侧去重能力的问题；要硬去重得在客户端做语义聚类，目前没做。**注意 id 算的是「截断后」的文本**：写入前每条要点先截到 `EXTRACT_POINT_MAX_CHARS = 500`（client.js:904），再拿截断结果算 id —— 两条前 500 字相同的长要点会拿到**同一个点 id**，后写的覆盖先写的，但界面仍按写入条数报「已写入 N 条」（`ok += pending.length`，client.js:4869），集合里实际只剩一条。
- **跨标签页/多窗口并发无同步**：增量位置存在 localStorage，没有版本号也没有锁。两个 DSH 窗口同时提炼同一会话会各自读到旧位置、重复写入（幂等能挡住逐字相同的点，挡不住措辞差异）。
- 会话提炼的**失败点列表按 sessionId 存**（模块级 `extractFailedBySession`，LRU 上限 20 个会话）：切页签、逛别的会话都不会丢，回到该会话挂载时自动取回。它只在内存里，刷新页面就没了——此时反复点「提取会话」会答「没有新消息」，因为位置已经推进；要重来就清掉该 sessionId 的位置记录。
- 会话提炼**只在本机装了 Host 半（index.js）时可用**：Host 半缺失或装配失败会退回手动面板（把会话文本+提示词拼好交给助手）。`npm` 装的包与本地 link 都含 index.js，所以一般不会遇到；只有手工裁过包的情况才需要这条。
