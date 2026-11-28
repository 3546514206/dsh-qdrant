# AGENTS.md — dsh-qdrant

> ⚠️ **本文件严禁任何形式的修改、删除或覆盖（除非用户明确要求）！**

## 一、项目定位

`dsh-qdrant` 是一个 **DSH bundle 插件**：在 DSH 里充当 Qdrant 向量数据库的可视化客户端，目标是替代 Qdrant 自带 web ui。

当前进度（v0.1.0，build 20261128-5 已安装验证）：

- ✅ 右侧栏入口（Guide 卡片 + 独立 tab，芯片带品牌红图标）
- ✅ 设置页：两张独立卡片——「Qdrant 设置」（Base URL + Token）与「Embedding 服务」（URL + 模型名 + Token），各自独立的保存 / 测试按钮，状态互不干扰
- ✅ 未配置时右侧栏显示友好提示
- ✅ 集合列表（含点数）+ 新建集合（名称/维度/距离度量）
- ✅ 集合详情（点数/维度/状态）+ 删除集合（两次点击确认）
- ✅ 样例数据：紧凑列表（id + payload 摘要，截断 160 字，悬停看全文）
- ✅ 向量查看：「显示向量」开关，scroll 带 `with_vector`（超长截断显示维度）
- ✅ payload 过滤：`字段=值` 格式，多条件 `&&` 连接，值自动识别数字/布尔/字符串；对样例与搜索同时生效
- ✅ 向量搜索：文字 → Embedding 服务（OpenAI 兼容 `/embeddings`）→ Qdrant `points/search`，Top-10（id + 相似度 + payload）；未配置 Embedding 服务时显示提示而非报错
- ⬜ 待做：搜索结果展开详情、多向量名（named vectors）支持、集合配置修改

## 二、硬性约束（必须遵守）

0. **绝对原则**：① 严禁对 dsh 宿主环境造成影响，尽一切力量保证本插件的兼容性；② 严禁敏感信息泄露——任何密钥、API token、服务器 IP / SSH 凭据 / 端口、模型路径、用户数据内容等敏感信息，严禁写入本工程任何文件（client.js、locale、docs、package.json 等）、严禁提交进 git、严禁在日志或文档里以明文出现；连接凭据只存客户端 localStorage（key `dsh-qdrant.connection`）；文档与代码注释中的示例一律用占位符（如 `http://host:9997`、`<your-api-key>`）。任何设计与改动先过这两条，冲突时以它们为最高裁决。

1. **严禁破坏 DSH 环境**。任何安装/卸载/更新只走 DSH 官方插件管理器（`plugin_manager` 工具或用户在设置界面操作），绝不手写 profile 目录（`~/.dsh/profiles/desktop/`）下的 `package.json` / `cordis.patch.yml` / `cordis.yml`，绝不在 profile 目录里跑 `pnpm`。
2. **兼容性优先**。任何 API 用法必须先核对 app 内安装的真实源码（读法见下），不得凭记忆猜签名。
3. 本工程是 bundle 源码目录，`dsh.bundle.patch` 只 insert 一条配置（`id: qdrant, name: dsh-qdrant`），不 override 任何现有插件，不 shadow 任何 builtin UI。
4. 连接信息（baseUrl/token、embedding 三元组）存客户端 localStorage（key `dsh-qdrant.connection`），**不写进工程文件、不写进插件包、不做任何持久化到仓库的动作**。

## 三、工程结构

```
dsh-qdrant/
├── package.json        # bundle manifest：exports、dsh.bundle.patch、dsh.client
├── cordis.patch.yml    # loader patch：仅一条 insert {id: qdrant, name: dsh-qdrant}
├── index.js            # Host 侧入口，空 apply()（本插件无 Host 逻辑）
├── client.js           # 全部客户端 UI（见下）
├── locale/en.json      # 英文文案 + meta.title/description/detail
├── locale/zh.json      # 中文文案 + meta.title/description/detail
├── icon.svg            # Qdrant 官方标志（Simple Icons，CC0；品牌红 #DC244C）
└── docs/DETAIL.md      # 插件详情页展示的说明文档
```

`files` 数组必须包含以上全部文件，新增文件后要同步加进去。

## 四、client.js 关键契约（勿改结构，只按此模式扩展）

- 模块加载：`window.__ModuleLoader__.load({ id: 'dsh-qdrant', factory(require) {...} })`；React 从模块表 `require('react')`，UI 全部用 `React.createElement`（别名 `h`），**无 JSX、无构建步骤、零依赖**。factory 顶部有 build 标记 console.log，「加载中」文案也带 build 号——浏览器端代码版本靠 UI 上的版本号分辨（用户打不开 devtools）。
- 常量：`NS='qdrant'`（locale namespace）、`TAB_ID='dsh-qdrant'`、`KIND='qdrant'`、`STORE_KEY='dsh-qdrant.connection'`、`BRAND='#DC244C'`。
- 配置对象共 5 字段：`baseUrl` / `token`（Qdrant）+ `embUrl` / `embModel` / `embKey`（Embedding），`readConfig`/`writeConfig` 整体读写 localStorage；`writeConfig` 派发 `CustomEvent(STORE_KEY)`，`QdrantBody` 监听即时刷新。设置页两区块各自 `writeConfig(Object.assign(readConfig(), { 本区块字段 }))`，避免覆盖另一区块。
- `apply(ctx)` 里每个注册都包在 `ctx.effect(fn, '描述')` 中，共 5 个：
  1. `ctx.locale.register(NS, {zh, en})`
  2. `ctx.sidebarRightTabs.register({id: TAB_ID, kind: KIND, title, guide:[{id:'open', order:80, title, description, icon}]})`——`icon` 是组件，Guide 卡片用品牌红
  3. `ctx.slots.inject('sidebar.right.pane.tab', {name, key: TAB_ID, locale: NS}, QdrantBody)`——**key 必须等于 tab 定义的 id**
  4. `ctx.slots.inject('sidebar.right.pane.tab.title', {name, key: TAB_ID, locale: NS}, QdrantTitle)`——tab 芯片图标+文字（`useTabInfo()` 取 `tab.title`）
  5. `ctx.slots.inject('settings.section', {name, id:'qdrant', order:90, label, locale: NS}, QdrantSettings)`
- `inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs']`；`package.json` 的 `dsh.client.inject` 需含 `@deepseek-ai/dsh-client-locale`、`@deepseek-ai/dsh-client-ui-sidebar-right`、`@deepseek-ai/dsh-client-ui-settings`（激活排序用，不 import 为模块）。
- Qdrant REST 封装：统一入口 `apiRequest(method, config, path, payload)`（10 秒 Promise.race 超时，见下），`apiGet` / `apiPost` / `apiPut` / `apiDelete` 都是薄封装；自动带 `api-key` header，错误拼 HTTP 状态 + Qdrant `status.error`。
- 已用端点：`GET /collections`、`GET /collections/{name}`、`POST /collections/{name}/points/scroll`（limit 10）、`POST /collections/{name}/points/search`（向量搜索）、`PUT /collections/{name}`（建集合）、`DELETE /collections/{name}`（删集合）。
- 超时：`REQUEST_TIMEOUT_MS=10000`；`withTimeout(promise)` 用 Promise.race 强制裁决（setTimeout reject + 成功后清 timer）。**教训：AbortSignal.timeout 在该 webview 中创建了但从不触发，不可依赖**；fetchTimeout() 保留 signal 仅作尽力清理。
- 网络错误文案定稿（用户拍板，极简一句）：`wrapNetError`——TypeError → 「请检查连接配置」；超时 → 「请求超时（10 秒）：服务器未响应，地址或端口可能有误」。**教训：no-cors 探测对任何 HTTP 应答都算可达，不能区分 CORS 拦截与连不上，已回退；用户偏好一句可行动的话，不解释机制。**
- Embedding：`embedText(config, text)` 调 `{embUrl}/embeddings`（OpenAI 兼容，`Authorization: Bearer embKey`，body `{model, input:[text]}`），未配置时抛 `NEED_EMB_CONFIG` 由 UI 转提示。**服务端 Qdrant OSS 不能加载本地 embedding 模型**（server-side dense 推理是 Cloud 专属；本地部署用的是独立 OpenAI 兼容推理服务，容器化 Infinity + onnx 引擎，bge-m3 / 1024 维，凭据同样只存 localStorage）。
- payload 过滤：`parseFilter(text)`（`字段=值 && …`，true/false → boolean、纯数字 → number，其余 string），非法格式抛中文错误直接显示。
- 集合点数：`fetchCounts` 用 3 并发 worker 池批量拉详情，结果缓存在模块级 `countCache`（key `baseUrl|name`），`CollectionList` 刷新时 `countCache.clear()`；新增列表类 UI 沿用这套缓存，不要每行各发一个请求。
- 样式全部 inline + DSH 主题 token（`--dsw-alias-label-primary/secondary/tertiary`、`--dsw-alias-bg-layer-1`、`--dsw-alias-border-l3`、`--dsw-alias-interactive-bg-hover`、`--dsw-radius-xl`），新增 UI 必须继续用 token，不写死颜色（品牌红图标与语义色例外：成功绿 #2e8b46、错误红 #d0453c）。

## 五、核对 API 契约的方法（改动前必做）

app 是 Electron asar 包，读源码用：

```bash
export ELECTRON_RUN_AS_NODE=1
"/Applications/DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness" -e '<node 脚本>'
```

相关包路径（asar 内）：`dsh/node_modules/@deepseek-ai/dsh-client-ui-sidebar-right/src/client/`（`tab-registry.ts`、`contract/slots.ts`）、`dsh-client-ui-settings/src/client/contract/slots.ts`、参考实现 `dsh-client-ui-sidebar-terminal/src/client/index.ts`。

已知坑：

- `cordis_inspect_query` 的 `input` 参数传不进去（一直报 "input" must be an object），只能省略 input，所以无法按 name 过滤 Config 列表或带 root 查 Slots。
- 浏览器访问 GUI 需要认证，agent 无法直接目视验证界面；UI 验证靠用户确认（loading 文案里的 build 号是主要手段）。
- Windows 下 ssh 远程命令含引号/管道会被吞：复杂远程脚本先 base64 编码，远端 `echo <b64> | base64 -d | bash`。

## 六、安装 / 重载 / 验证流程

1. 改完代码先 `node --check client.js && node --check index.js`（本项目无构建步骤，源码即产物）。
2. 安装：`plugin_manager` 的 `install_bundle`，spec 为本目录（已装过，日常改动**不需要重装**——profile 里是 link 依赖，指向本工程目录）。
3. 重载：`plugin_manager` `set_plugin`，`target: 'include:qdrant'`，先 `false` 再 `true`，看到 `application: "applied"` 无 warning 即成功；然后让用户刷新 DSH 窗口。
4. 验证挂载：`plugin_manager` `list_plugins` 翻到 `include:qdrant`（moduleName `dsh-qdrant`，fiberPhase `active`）；profile `package.json` 里有 `"dsh-qdrant": "link:..."`。

## 七、已知限制

- **Qdrant 1.18+ 默认开 CORS**（`service.enable_cors` 默认 true），老版本才需要 `--cors-allow-origin`（1.18 CLI 已无此参数，加了会启动失败）。云服务器若外网不通，先查云厂商安全组，不是系统防火墙。
- embedding 模型维度必须与目标集合建集合时维度一致（bge-m3 为 1024 维），对不上 Qdrant 报维度错误，插件原样显示。
- token 在 web 存储层（同 origin 代码可见）；若用户要求更严，可迁移到 Host 侧 bundle config。环境变量兜底不可行（web 客户端读不到宿主 `process.env`，除非做 RPC 桥接），已删除。
- 服务器资源有限（4 核 / 4G 内存）：embedding 容器用 onnx 引擎 + `--permissive-cors` 部署，模型加载约占 1.5G；更换更大模型前先看内存余量。
- payload 过滤只对已建索引字段高效；样例列表固定 10 条，无分页。
