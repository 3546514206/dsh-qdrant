# Qdrant

Qdrant 可视化客户端，替代 Qdrant Web UI 的第一步：

- **右侧栏入口**：右侧栏 Guide 页新增 Qdrant 卡片，点开进入 Qdrant 页签。
- **Qdrant 设置**：设置面板新增「Qdrant 设置」子页，可配置 Qdrant 服务器的
  Base URL 与 API Token（可选），并支持一键测试连接。

## 说明

- 连接信息保存在本机 DSH 客户端的 localStorage 中，不会上传。
- 未配置连接时，右侧栏的 Qdrant 页签会给出友好的引导提示。
- 「测试连接」在浏览器端发起：若 Qdrant 服务未开启 CORS，测试可能失败；
  这不影响后续版本改为经 Host 转发的方案。
- 未配置 Token 时按匿名访问；Qdrant Cloud 请填写 `api-key` 对应的 Token。
