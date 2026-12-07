# dsh-qdrant

[DSH](https://github.com/deepseek-ai) bundle 插件：在 DSH 右侧栏充当 [Qdrant](https://qdrant.tech) 向量数据库的可视化客户端，目标是替代 Qdrant 自带 Web UI。

![icon](icon.svg)

## 效果预览

星云会话视图——5 万个记忆点渲染成一个自转的棒旋星系：

![星云会话视图：集合的点渲染成自转的棒旋星系](docs/nebula-demo.gif)

## 功能

- **右侧栏入口**：Guide 卡片 + 独立页签，品牌红 Qdrant 图标
- **连接配置**：设置面板三张独立卡片，各自保存 / 测试连接
  - Qdrant：Base URL + API Token（可选）
  - Embedding 服务：协议 + Base URL + 模型名 + API Key
  - 星云视图：点数配额 + 星系自转速度
- **Embedding 协议**：OpenAI 兼容（`/embeddings`）、Ollama（`/api/embed`）、
  Ollama 旧版（`/api/embeddings`）三选一，各自独立拼请求与解析响应
- **集合浏览**：集合列表（含点数）、集合详情（点数/维度/状态）
- **样例数据**：紧凑列表（id + payload 摘要，悬停看全文），可切换显示点向量
- **payload 过滤**：`字段=值`，多条件 `&&` 连接，值自动识别数字/布尔/字符串
- **向量搜索**：文字 → Embedding 服务 → Qdrant `points/search`，Top-20（相似度 + payload）
- **集合管理**：新建集合（名称/维度/距离度量）、删除集合（二次确认）
- **星云会话视图**：会话页签把集合的点渲染成可交互的 3D 星系——单选一个集合、
  30 种星系形状、差速自转、流式加载（只取点 id，不传向量）、恒星光谱配色、
  点选看 payload 气泡、语义搜索命中发光——命中并集填充：未加载的命中点自动
  带回渲染（等量淘汰尾部未命中，总量不超加载数限制）（详见 docs/DETAIL.md）
- **会话提炼**（v0.4.8）：点「提取会话」交给模型把当前对话提炼成要点，
  确认后逐条向量化写进选中的集合；增量提取、要点内容幂等（UUIDv5）、
  部分失败可单条重试（详见 docs/DETAIL.md）
- **无 Host 依赖的降级**：提炼服务不可用时退出手动面板，给出拼好的提示词与会话正文

未配置连接时页签内给出引导提示；所有请求带 10 秒超时。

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

## 说明

- 所有连接信息（含 Embedding 凭据）只保存在本机客户端 localStorage（key `dsh-qdrant.connection`），不上传、不写仓库。
- Qdrant 需允许跨域访问（Qdrant 1.18+ 默认开启 CORS；老版本需 `--cors-allow-origin`）。
- payload 过滤对已建索引字段才高效；样例与搜索固定 10 条。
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
├── locale/zh|en.json   # 中英文文案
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

发布新版本（核对、认证、`npm publish`、打 tag、市场索引）见 [docs/PUBLISH.md](docs/PUBLISH.md)。已修复 bug 的台账在 [BUGLIST.md](BUGLIST.md)。

## License

[MIT](LICENSE) © 2026 setsunayang
