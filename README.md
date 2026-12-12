# dsh-qdrant

[DSH](https://github.com/deepseek-ai) bundle 插件：在 DSH 右侧栏充当 [Qdrant](https://qdrant.tech) 向量数据库的可视化客户端，目标是替代 Qdrant 自带 Web UI。

![icon](icon.svg)

## 效果预览

星云会话视图——5 万个记忆点渲染成一个自转的棒旋星系：

![星云会话视图：集合的点渲染成自转的棒旋星系](docs/nebula-demo.gif)

## 功能

### 右侧栏：集合管理

右侧栏 Guide 页有一张 Qdrant 卡片，点开进入独立页签，页签芯片带品牌红图标。

- **集合列表**：每个集合显示点数（按小并发批量拉取并缓存，点「刷新」重新统计）。
- **集合详情**：点数、维度、状态。
- **集合管理**：新建集合（名称 / 维度 / 距离度量）、删除集合（两次点击确认）。
- **样例数据**：紧凑列表（id + payload 摘要，摘要截断到 160 字，悬停看全文）。
- **向量查看**：「显示向量」开关，打开后随样例一起拉取点向量，超长时截断并显示维度。
- **payload 过滤**：`字段=值` 格式，多条件用 `&&` 连接，值自动识别数字 / 布尔 / 字符串；对样例与搜索同时生效。
- **向量搜索**：文字 → Embedding 服务生成向量 → Qdrant `points/search`，返回 Top-20（id + 相似度 + payload）。

### 设置页：三张独立卡片

三张卡片各自保存、各自测试，状态互不干扰。

- **Qdrant 设置**：Base URL + API Token（留空按匿名访问）。
- **Embedding 服务**：协议 + Base URL + 模型名 + API Token。协议三选一：OpenAI 兼容（`/embeddings`）、Ollama（`/api/embed`）、Ollama 旧版（`/api/embeddings`），三种协议各自独立拼请求体与解析响应。
- **星云视图**：点数配额 + 星系自转速度。

未配置连接时，页签内给出友好的引导提示；所有请求带 10 秒超时。

### 星云会话视图

会话页签新增「星云」（排在对话、轨迹之后），把集合里的点渲染成可交互的 3D 星系。

- **选择集合**：工具栏下拉单选一个集合，点选即切换星云数据。
- **星系形状**：内置 30 种典型星系形态（棒旋、旋涡、椭圆、透镜、环、不规则、团块、丝状、双核等），随时切换，默认经典棒旋星系。
- **加载量**：实际加载量 = 设置页「点数配额」与工具栏「本次加载数」取小。两者都跨会话保存，下次打开直接复用；首次使用默认 0（空星云），设好点数再点「加载」。
- **流式加载**：边拉边渲染，第一帧就是最终形状，不会中途变形。拉取只取点的 id，**不传输向量**——星星坐标来自星系形状采样器，因此不受服务端读向量速度拖累；聚类是增量的，上万点也能流畅逐批成形。
- **星系自转**：绕中心轴缓慢旋转，按半径差速（核快缘慢），设置页可调速（0 停止 / 1 默认 / 更大更快，支持 0.1、0.25 这类小数）。
- **星星画法**：每颗星是填充的星芒多边形（主芒 + 副芒 + 随机斜芒），叠星核与辉光，亮度随时间轻微闪烁；颜色取恒星光谱连续渐变，浅色主题下自动调柔但保留光晕与星芒。
- **交互**：拖拽旋转、滚轮缩放、悬停高亮、点选查看详情（浮动气泡，payload 按段落排版而非裸 JSON，时间戳格式化，可拖动、可缩放）。
- **语义搜索**：输入文字生成向量，命中的星星发光、其余调暗。未加载的命中点会自动带回——按原始 id 检索回点与 payload，等量淘汰尾部未命中点，总量始终不超加载数限制；检索失败时星云原样保留并提示，不出现半填充的中间态。
- **会话内持久**：切到其他页签再回来，星云不丢失、加载进度不中断，正在增长的星星和搜索结果也跟着回来。
- **边缘过渡**：四周有一圈渐变过渡带，与宿主页面底色自然衔接。

### 会话提炼（v0.4.8）

星云工具栏的「提取会话」按钮把当前对话交给模型提炼成要点，逐条向量化后写进当前选中的集合。

- **提炼什么**：当前会话里用户消息与助手回复的正文（工具调用、思考过程不计入）。第一次点提炼全部历史，之后只提炼上次之后的新消息。
- **条数不设上限**：内容里有多少独立要点就提炼多少，不再限制每段 10 条、合计 20 条。长会话按消息分段提炼，再把各段要点合并去重，条数不因合并被截断。
- **模型从哪来**：跟随当前会话正在用的模型，不另配一套；取不到模型路由时直接报错，并提示先去对话里发一条消息。
- **写之前先确认**：弹窗里列出目标集合、提炼范围（全量 / 增量几条）与全部要点原文，点「确认写入」才开始逐条向量化，点「取消」什么都不写。
- **幂等**：点的 id 由要点正文算出（UUIDv5），同样的要点写第二遍还是同一个点，重复提取不会产生重复数据。
- **失败可重试**：写入时每条单独向量化，部分失败会列出来并给「重试失败的 N 条」按钮，只重试失败的，不重跑模型。
- **切页签不丢**：提炼中、确认弹窗、结果面板都跟着会话走。
- **没有提炼服务时**：退出手动兜底面板，给出拼好的提示词与会话正文，复制到对话里让助手直接写进集合。

## 安装

已发布 npm：[`@setsunayang/dsh-qdrant`](https://www.npmjs.com/package/@setsunayang/dsh-qdrant)。市场索引 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 与 [DSH Plugin Market](https://www.dsh-plugin.shop/) 都在收录本插件，或直接一条命令安装：

```bash
dsh plugin --profile web add @setsunayang/dsh-qdrant
```

本地开发时以 DSH bundle 形式安装，通过 DSH 的插件管理器加载本目录：

```bash
# 在 DSH 中安装 / 启用后，profile 会以 link 方式引用本目录
# 日常改动源码后只需在插件管理器里禁用再启用一次即可生效
```

无构建步骤、零依赖：`client.js` 即产物，UI 全部用 `React.createElement`，直接跟随 DSH 客户端加载。

## 部署 Qdrant 服务

还没有 Qdrant 服务？看 [docs/DEPLOY.md](docs/DEPLOY.md)，两种方式任选：

- **手动部署**：国内镜像拉取 v1.18.3 → `docker run` 一条命令启动（含数据持久化、可选 API Key、验证与常见问题排查）。
- **让 AI 帮你部署**：文档里备好了一段完整的提示词，整段复制给能操作服务器的 AI 助手即可，它会完成拉镜像、起容器、设置密钥、逐项验证，并把访问地址和 Key 整理好给你填进插件设置页。

## 使用向量搜索

1. 部署一个 Embedding 服务，三选一：**硅基流动**云服务（托管开源模型 BAAI/bge-m3，截至 2026-12-01 免费，[注册并创建 API Token](https://cloud.siliconflow.cn/account/ak)）、**Ollama**（本地离线，`ollama pull bge-m3`，[教程](https://www.runoob.com/ollama/ollama-tutorial.html)），或任意 OpenAI 兼容服务（如 [Infinity](https://github.com/michaelf34/infinity) 加载 bge-m3）。
2. 最省事的路：在星云或集合详情页点「搜索」，没配置时会**直接弹出四步配置向导**，选服务方式后表单自动预填，填个 Token 就能测试保存。也可以手动去 DSH 设置 →「Qdrant 设置」→「Embedding 服务」填。
3. 注意：Embedding 模型维度必须与集合建集合时的向量维度一致（bge-m3 为 1024 维）。

> Qdrant 服务端（OSS）本身不会跑 embedding 模型，服务端稠密推理是 Cloud 专属能力；本地部署走的是独立的 OpenAI 兼容推理服务（容器化 Infinity + onnx 引擎）。

## 已知限制

- **Qdrant 需允许跨域访问**：Qdrant 1.18+ 默认开启 CORS；老版本才需要 `--cors-allow-origin`（1.18 CLI 已无此参数，加了会启动失败）。云服务器外网不通时先查云厂商安全组，不是系统防火墙。
- **凭据存放位置**：所有连接信息（含 Embedding 凭据）只保存在本机客户端 localStorage（key `dsh-qdrant.connection`），不上传、不写仓库；它是同源网页可读的 web 存储，敏感场景请自行评估。
- **样例与搜索的条数**：样例列表固定 10 条、向量搜索固定 Top-20，**都没有翻页**。
- **payload 过滤只对已建索引字段高效**，未建索引的字段过滤会退化成全量扫描。
- **embedding 服务资源**：模型容器用 onnx 引擎 + `--permissive-cors` 部署，模型加载约占 1.5G 内存；换更大的模型前先看服务器余量（4 核 / 4G 的机器比较吃紧）。
- **星云位置不固定**：每次加载会重掷随机种子，同一批点在两次加载里位置不同——星云是「形态示意」而非语义布局，不做按语义排序或向量聚类排布。
- **自转速度设 0 是「回到未旋转姿态」**，不是停在当前角度（旋转每帧从原始坐标重算，星星闪烁动画仍在跑）。
- **星云默认俯视角较低**，自转看起来偏「横向摆动」，把视角往上拖一点更明显。
- **幂等的前提是逐字相同**：模型两次把同一件事说得不同，就会写成两个点；插件不做语义去重。
- **多窗口无同步**：提炼进度存在 localStorage，没有版本号也没有锁，两个 DSH 窗口同时提炼同一会话可能重复写入。
- **提炼的失败列表只在内存里**：刷新页面会丢；此时反复点「提取会话」会提示「没有新消息」，因为进度已经推进，要重来需清掉该会话的进度记录。
- **会话提炼依赖本机 Host 半**：手工裁剪过安装包、缺 `index.js` 时会退到手动兜底面板。
- **暂未支持**：搜索结果展开详情、多向量名（named vectors）、集合配置修改。

## 说明

- 所有连接信息（含 Embedding 服务凭据）只保存在本机 DSH 客户端的 localStorage 中，不会上传、不写仓库。
- 未配置连接时，右侧栏的 Qdrant 页签会给出友好的引导提示。
- 向量搜索需要先配置 Embedding 服务：未配置时点「搜索」会直接弹出四步配置向导（云服务 / 自建二选一，表单自动预填），也可以去设置页的「Embedding 服务」手动填。
- 所有请求带 10 秒超时（大集合批量拉取等长请求单独放宽）；「测试连接」与搜索都在浏览器端发起。
- 未配置 Token 时按匿名访问；Qdrant Cloud 请填写 `api-key` 对应的 Token。
- 星云视图不读取向量：星星坐标来自星系形状采样器，向量不参与渲染也不传输。

## 目录结构

```
dsh-qdrant/
├── package.json        # bundle manifest（exports、dsh.bundle.patch、dsh.client）
├── cordis.patch.yml    # loader patch：仅一条 insert {id: qdrant, name: '@setsunayang/dsh-qdrant'}
├── index.js            # Host 半：会话提炼远程服务（QdrantExtractService）
├── client.js           # 全部客户端 UI（含星云视图）
├── galaxy-samplers.js  # 星系形状 3D 采样器源文件（client.js 内联同一份代码）
├── test-galaxy-samplers.js  # 采样器自测：node test-galaxy-samplers.js
├── AGENTS.md           # 给 AI 的项目宪法：硬性约束、实现契约、已知坑
├── BUGLIST.md          # 已修复 bug 台账（现象 / 根因 / 修复 / 启发）
├── README.md           # 本文件
├── LICENSE             # MIT
├── locale/zh|en.json   # 仅 meta.title / meta.description / meta.detail
├── openspec/           # OpenSpec 规范与变更提案
├── icon.svg            # Qdrant 标志（Simple Icons，CC0）
└── docs/
    ├── DETAIL.md                    # 插件详情页说明
    ├── DEPLOY.md                    # Qdrant 服务部署教程（手动 / AI 提示词）
    ├── PUBLISH.md                   # 发布到 npm 与插件市场的流程
    ├── nebula-demo.gif              # README 效果预览动图
    ├── galaxy-shapes.json           # 30 种星系形态元数据
    └── galaxy-samplers-selftest.txt # 采样器自测输出留档
```

## 维护

发布新版本（核对、认证、`npm publish`、打 tag、市场索引）见 [docs/PUBLISH.md](docs/PUBLISH.md)。已修复 bug 的台账在 [BUGLIST.md](BUGLIST.md)；给 AI 协作用的实现约定在 [AGENTS.md](AGENTS.md)。

## License

[MIT](LICENSE) © 2026 setsunayang
