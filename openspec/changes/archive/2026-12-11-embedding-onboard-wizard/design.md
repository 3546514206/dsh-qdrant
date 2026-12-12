# Design

## 现状锚点（client.js 实测）

- 配置：`readConfig()`（client.js:225）返回 `{baseUrl, token, embUrl, embModel, embKey, embProto, ...}`，统一存 `STORE_KEY='dsh-qdrant.connection'`；`isConfigured(config)` 判定 Qdrant 连接（与 emb 无关）。
- Embedding 请求层：client.js:435 起的三协议封装（openai→`/embeddings`、ollama→`/api/embed`、ollama-legacy→`/api/embeddings`），`NEED_EMB_CONFIG` 错误在 client.js:1749、3122 两处被转成 `t('searchNeedsEmb')`。
- 复用组件：`NebulaOnboard`（client.js:2556，四步浮动窗口 + 进度圆点）、`NebulaCopyBlock`（命令/文本块一键复制）、`segBtn` helper（segment 切换按钮）。body 挂载点 client.js:3389：`!isConfigured(config) ? NebulaOnboard : 星云主体`。
- 设置页已有 emb 表单（embUrl/embModel/embKey/embProto + 保存/测试，client.js:1945 起）。
- 文案：`locale/en.json`、`locale/zh.json` 各自含 `emb*`、`onboard*` 键；build 号 zh/en 两处都要同步改。

## 方案

1. **新组件 `EmbOnboard({ t, onDone })`**：照 NebulaOnboard 的窗口范式（品牌红 QDRANT 标识、radial 红晕、绝对定位居中、进度圆点 n/4），四步：
   - step 1「为什么需要」：一句说明 + 指出维度需与集合一致（1024 集合配 bge-m3）。
   - step 2「选择路径」：segBtn 二选一（云服务 / 自建）；云服务展示硅基流动两段 NebulaCopyBlock（Base URL、模型名）+ Token 申请指路文字；自建展示三协议各自的 URL 示例块。选中的示例值可"一键填入"下方表单（预填按钮，不自动覆盖已有配置）。
   - step 3「填写并测试」：embUrl/embModel/embKey/embProto 四字段 + 「测试向量服务」按钮（复用设置页同一个测试函数，抽为共享 `testEmbedding(cfg)` 或直接调用既有实现）；结果行内显示。
   - step 4「完成」：保存按钮（写 config + 派发 STORE_KEY CustomEvent）+ 完成文案（回到星云即搜）。onDone 回调关窗。
2. **入口接线**：
   - client.js:1749 与 :3122 两处 `NEED_EMB_CONFIG` 错误分支：在错误文本旁加「配置向导」按钮（打开向导 overlay）。
   - 星云搜索区 `!embReady` 分支（client.js:1782）：muted 提示旁加同款入口。
   - overlay 状态放在星云 body 容器层（client.js:3389 的 flex:1 relative 容器内，与 NebulaOnboard 同级），`position:absolute` 居中，不改动 NebulaOnboard 自身的显示条件。
3. **配置同步**：向导表单初始值取 `readConfig()`；保存走与设置页相同的 writeConfig 路径（同 STORE_KEY + CustomEvent），设置页因已有 STORE_KEY 监听/重开刷新而自动一致；反向（设置页改、向导开着）不处理——向导是短生命周期浮层，保存时以向导内当前值为准。
4. **文案**：新增 `embOnboard*` 键（标题/步骤名/说明/路径 seg/示例 label/填入/完成/关闭等）zh+en 各一套；zh 的 en 字典同步加 build 号（两处）。

## 权衡与风险

- **示例写死硅基流动**：作为示例文案而非推荐绑定，字段均可自由编辑；文案里注明"示例"。第三方 URL 变更风险接受（用户可改）。
- **测试函数复用**：若设置页测试逻辑内联在 QdrantSettings 组件里，抽共享 helper 有回归面；折衷：向导内直接调用同一底层请求函数（三协议封装已是模块级），不抽组件，减少改动面。
- **不做的事**：不改 manifest/locale NS/STORE_KEY 结构；不加新依赖；不动星云聚类与 Qdrant 引导。

## 验证

- `node --check client.js`；打开星云（未配 emb）→ 搜索报错出现向导入口 → 走完向导（硅基流动示例填入）→ 测试成功 → 保存 → 搜索可用；设置页显示同值；关闭向导不保存则一切如旧。
- 发布前 `npm pack --dry-run` 解包核对（15 文件基线 + 无新增文件预期），版本号按惯例递增。
