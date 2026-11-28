# dsh-qdrant

[DSH](https://github.com/deepseek-ai) bundle 插件：在 DSH 右侧栏充当 [Qdrant](https://qdrant.tech) 向量数据库的可视化客户端，目标是替代 Qdrant 自带 Web UI。

![icon](icon.svg)

## 功能

- **右侧栏入口**：Guide 卡片 + 独立页签，品牌红 Qdrant 图标
- **连接配置**：设置面板两张独立卡片，各自保存 / 测试连接
  - Qdrant：Base URL + API Token（可选）
  - Embedding 服务：Base URL + 模型名 + API Key（OpenAI 兼容 `/embeddings`）
- **集合浏览**：集合列表（含点数）、集合详情（点数/维度/状态）
- **样例数据**：紧凑列表（id + payload 摘要，悬停看全文），可切换显示点向量
- **payload 过滤**：`字段=值`，多条件 `&&` 连接，值自动识别数字/布尔/字符串
- **向量搜索**：文字 → Embedding 服务 → Qdrant `points/search`，Top-10（相似度 + payload）
- **集合管理**：新建集合（名称/维度/距离度量）、删除集合（二次确认）

未配置连接时页签内给出引导提示；所有请求带 10 秒超时。

## 安装

本插件以 DSH bundle 形式安装，通过 DSH 的插件管理器加载本目录：

```bash
# 在 DSH 中安装 / 启用后，profile 会以 link 方式引用本目录
# 日常改动源码后只需在插件管理器里禁用再启用一次即可生效
```

无构建步骤、零依赖：`client.js` 即产物，UI 全部用 `React.createElement`，直接跟随 DSH 客户端加载。

## 使用向量搜索

1. 部署任意 OpenAI 兼容 Embedding 服务（如 [Infinity](https://github.com/michaelf34/infinity) 加载 bge-m3）。
2. 在 DSH 设置 →「Qdrant 设置」→「Embedding 服务」填入 Base URL、模型名、API Key。
3. 注意：Embedding 模型维度必须与集合建集合时的向量维度一致（bge-m3 为 1024 维）。

## 说明

- 所有连接信息（含 Embedding 凭据）只保存在本机客户端 localStorage（key `dsh-qdrant.connection`），不上传、不写仓库。
- Qdrant 需允许跨域访问（Qdrant 1.18+ 默认开启 CORS；老版本需 `--cors-allow-origin`）。
- payload 过滤对已建索引字段才高效；样例与搜索固定 10 条。

## 目录结构

```
dsh-qdrant/
├── package.json        # bundle manifest（exports、dsh.bundle.patch、dsh.client）
├── cordis.patch.yml    # loader patch：仅一条 insert {id: qdrant, name: dsh-qdrant}
├── index.js            # Host 侧入口（本插件无 Host 逻辑）
├── client.js           # 全部客户端 UI
├── locale/zh|en.json   # 中英文文案
├── icon.svg            # Qdrant 标志（Simple Icons，CC0）
└── docs/DETAIL.md      # 插件详情页说明
```

## License

私有项目（package.json 标记 private），未附开源许可证。
