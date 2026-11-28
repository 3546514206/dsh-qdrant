# Qdrant

Qdrant 可视化客户端，替代 Qdrant Web UI：

- **右侧栏入口**：右侧栏 Guide 页新增 Qdrant 卡片，点开进入 Qdrant 页签。
- **Qdrant 设置**：设置面板两张独立卡片——「Qdrant 设置」（Base URL +
  API Token）与「Embedding 服务」（Base URL + 模型名 + API Token），
  各自支持保存与一键测试连接。
- **集合浏览**：集合列表（含点数）、集合详情（点数/维度/状态）、
  样例数据紧凑列表。
- **向量查看**：样例数据可切换显示点向量。
- **payload 过滤**：`字段=值` 格式，多条件用 `&&` 连接。
- **向量搜索**：输入文字，经 OpenAI 兼容的 Embedding 服务生成向量后
  在集合内做语义搜索，返回 Top-10（相似度 + payload）。
- **集合管理**：新建集合（名称/维度/距离度量）、删除集合（二次确认）。

## 说明

- 所有连接信息（含 Embedding 服务凭据）只保存在本机 DSH 客户端的
  localStorage 中，不会上传。
- 未配置连接时，右侧栏的 Qdrant 页签会给出友好的引导提示。
- 向量搜索需要先在设置页配置 Embedding 服务；Embedding 模型的维度
  必须与目标集合建集合时的向量维度一致（如 bge-m3 为 1024 维）。
- 所有请求带 10 秒超时；「测试连接」与搜索都在浏览器端发起，
  Qdrant 服务需允许跨域访问（Qdrant 1.18+ 默认开启）。
- 未配置 Token 时按匿名访问；Qdrant Cloud 请填写 `api-key` 对应的 Token。
- 集合列表的点数按小并发批量拉取并按连接缓存，点「刷新」重新统计。
