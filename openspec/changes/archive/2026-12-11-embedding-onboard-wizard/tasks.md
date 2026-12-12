# Tasks

## 1. 文案

- [x] 1.1 在 `locale/zh.json`、`locale/en.json` 新增 `embOnboard*` 键：窗口标题、四个步骤名、step1 说明、路径 seg（云服务/自建）、硅基流动示例 label 与指路、三协议 URL 示例 label、「填入下方表单」、测试成功/失败沿用既有 embTest 结果键（不足再补）、保存、完成、关闭、配置向导入口按钮。
- [x] 1.2 zh/en 的 build 号同步递增（两处都要改）。

## 2. 向导组件（client.js）

- [x] 2.1 实现 `EmbOnboard({ t, onDone })`：沿用 NebulaOnboard 的浮动窗口样式（品牌红标识、radial 红晕、进度圆点 n/4、上一步/下一步），四步内容按 design.md。
- [x] 2.2 表单四字段（embUrl/embModel/embKey/embProto 下拉）初始值取 `readConfig()`；「填入示例」按钮仅预填空字段，不覆盖用户已填值。
- [x] 2.3 「测试向量服务」调用既有三协议请求封装做真实请求，行内显示结果；失败不清空表单。
- [x] 2.4 保存：写入 STORE_KEY 并派发 CustomEvent，调用 onDone 关窗；关闭（×/完成）不保存时状态原样回退。

## 3. 入口接线

- [x] 3.1 client.js:1749 与 :3122 的 `NEED_EMB_CONFIG` 错误分支加「配置向导」按钮（打开 overlay）。
- [x] 3.2 星云搜索区 `!embReady` 分支（client.js:1782）加同款入口。
- [x] 3.3 overlay 挂在星云 body 容器（client.js:3389）内，`position:absolute` 居中；不改 NebulaOnboard 的显示条件（Qdrant 未配置时仍只显示 Qdrant 引导）。
- [x] 3.4 配置保存后星云与搜索入口状态即时刷新（CustomEvent 已有监听路径，验证即可）。

## 4. 验证与收尾

- [x] 4.1 `node --check client.js` 通过。
- [ ] 4.2 手工走查：未配 emb → 搜索报错带入口 → 向导四步（示例填入 → 测试成功 → 保存）→ 星云搜索可用 → 设置页显示同值；关闭不保存一切如旧；Qdrant 未配置时只见旧引导。
- [x] 4.3 `npm pack --dry-run` 解包核对文件清单（无新增文件）；`package.json` 版本号递增（0.4.3 → 0.4.4）。
- [ ] 4.4 BUGLIST/AGENTS.md 视需要补充；git 提交推送。
