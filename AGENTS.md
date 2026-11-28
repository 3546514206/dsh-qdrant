# AGENTS.md — dsh-qdrant

> ⚠️ **本文件严禁任何形式的修改、删除或覆盖（除非用户明确要求）！**

## 一、项目定位

`dsh-qdrant` 是一个 **DSH bundle 插件**：在 DSH 里充当 Qdrant 向量数据库的可视化客户端，目标是替代 Qdrant 自带 web ui。

当前进度（v0.1.0 基础版已完成并安装验证）：

- ✅ 右侧栏入口（Guide 卡片 + 独立 tab，芯片带品牌红图标）
- ✅ 设置页「Qdrant 设置」子页（Base URL + 可选 API Token，保存 / 测试连接）
- ✅ 未配置时右侧栏显示友好提示
- ✅ 基础可视化：集合列表（含点数）、集合详情（点数/维度/状态）、样例数据（前 10 条 payload）
- ⬜ 待做：向量查看、向量搜索、payload 过滤、集合管理等深度可视化

## 二、硬性约束（必须遵守）

1. **严禁破坏 DSH 环境**。任何安装/卸载/更新只走 DSH 官方插件管理器（`plugin_manager` 工具或用户在设置界面操作），绝不手写 profile 目录（`~/.dsh/profiles/desktop/`）下的 `package.json` / `cordis.patch.yml` / `cordis.yml`，绝不在 profile 目录里跑 `pnpm`。
2. **兼容性优先**。任何 API 用法必须先核对 app 内安装的真实源码（读法见下），不得凭记忆猜签名。
3. 本工程是 bundle 源码目录，`dsh.bundle.patch` 只 insert 一条配置（`id: qdrant, name: dsh-qdrant`），不 override 任何现有插件，不 shadow 任何 builtin UI。
4. 连接信息（baseUrl/token）存客户端 localStorage（key `dsh-qdrant.connection`），**不写进工程文件、不写进插件包、不做任何持久化到仓库的动作**。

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

- 模块加载：`window.__ModuleLoader__.load({ id: 'dsh-qdrant', factory(require) {...} })`；React 从模块表 `require('react')`，UI 全部用 `React.createElement`（别名 `h`），**无 JSX、无构建步骤、零依赖**。
- 常量：`NS='qdrant'`（locale namespace）、`TAB_ID='dsh-qdrant'`、`KIND='qdrant'`、`STORE_KEY='dsh-qdrant.connection'`、`BRAND='#DC244C'`。
- `apply(ctx)` 里每个注册都包在 `ctx.effect(fn, '描述')` 中，共 5 个：
  1. `ctx.locale.register(NS, {zh, en})`
  2. `ctx.sidebarRightTabs.register({id: TAB_ID, kind: KIND, title, guide:[{id:'open', order:80, title, description, icon}]})`——`icon` 是组件，Guide 卡片用品牌红
  3. `ctx.slots.inject('sidebar.right.pane.tab', {name, key: TAB_ID, locale: NS}, QdrantBody)`——**key 必须等于 tab 定义的 id**
  4. `ctx.slots.inject('sidebar.right.pane.tab.title', {name, key: TAB_ID, locale: NS}, QdrantTitle)`——tab 芯片图标+文字（`useTabInfo()` 取 `tab.title`）
  5. `ctx.slots.inject('settings.section', {name, id:'qdrant', order:90, label, locale: NS}, QdrantSettings)`
- `inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs']`；`package.json` 的 `dsh.client.inject` 需含 `@deepseek-ai/dsh-client-locale`、`@deepseek-ai/dsh-client-ui-sidebar-right`、`@deepseek-ai/dsh-client-ui-settings`（激活排序用，不 import 为模块）。
- Qdrant REST 封装：`apiGet` / `apiPost`（自动带 `api-key` header，错误拼 HTTP 状态 + Qdrant `status.error`）；已用端点：`GET /collections`、`GET /collections/{name}`、`POST /collections/{name}/points/scroll`（limit 10, with_vector:false）。
- 设置保存后 `writeConfig` 会派发 `CustomEvent(STORE_KEY)`，`QdrantBody` 监听它即时刷新连接状态。
- 样式全部 inline + DSH 主题 token（`--dsw-alias-label-primary/secondary/tertiary`、`--dsw-alias-bg-layer-1`、`--dsw-alias-border-l3`、`--dsw-alias-interactive-bg-hover`、`--dsw-radius-xl`），新增 UI 必须继续用 token，不写死颜色（品牌红图标除外）。

## 五、核对 API 契约的方法（改动前必做）

app 是 Electron asar 包，读源码用：

```bash
export ELECTRON_RUN_AS_NODE=1
"/Applications/DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness" -e '<node 脚本>'
```

相关包路径（asar 内）：`dsh/node_modules/@deepseek-ai/dsh-client-ui-sidebar-right/src/client/`（`tab-registry.ts`、`contract/slots.ts`）、`dsh-client-ui-settings/src/client/contract/slots.ts`、参考实现 `dsh-client-ui-sidebar-terminal/src/client/index.ts`。

已知坑：

- `cordis_inspect_query` 的 `input` 参数传不进去（一直报 "input" must be an object），只能省略 input，所以无法按 name 过滤 Config 列表或带 root 查 Slots。
- 浏览器访问 GUI（`http://127.0.0.1:60341`）需要认证，agent 无法直接目视验证界面；UI 验证靠用户确认。

## 六、安装 / 重载 / 验证流程

1. 改完代码先 `node --check client.js && node --check index.js`（本项目无构建步骤，源码即产物）。
2. 安装：`plugin_manager` 的 `install_bundle`，spec 为本目录（已装过，日常改动**不需要重装**——profile 里是 link 依赖，指向本工程目录）。
3. 重载：`plugin_manager` `set_plugin`，`target: 'include:qdrant'`，先 `false` 再 `true`，看到 `application: "applied"` 无 warning 即成功；然后让用户刷新 DSH 窗口。
4. 验证挂载：`plugin_manager` `list_plugins` 翻到 `include:qdrant`（moduleName `dsh-qdrant`，fiberPhase `active`）；profile `package.json` 里有 `"dsh-qdrant": "link:..."`。

## 七、已知限制

- Qdrant 默认不开 CORS，浏览器层直连会被拦；用户侧解决方式是 Qdrant 加 `--cors-allow-origin` 或挂反代。
- 列表页每个集合各发一个详情请求拿点数，集合数量大时应改为懒加载/缓存。
- token 在 web 存储层（同 origin 代码可见）；若用户要求更严，可迁移到 Host 侧 bundle config。
