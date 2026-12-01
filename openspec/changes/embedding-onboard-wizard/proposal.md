# Proposal

## Why

星云视图已为"未配置 Qdrant 服务"提供了四步引导（NebulaOnboard），但配置好 Qdrant 后想用向量搜索，还必须去设置页手动填 Embedding 的 Base URL / 协议 / 模型名 / Token——用户不知道去哪填、填什么、模型名怎么写，搜索报错只给一句 `searchNeedsEmb` 提示。需要一个与 NebulaOnboard 同风格的向量化服务配置向导，把"搜索为什么不能用"和"怎么配"串起来。

## What Changes

- 星云视图在 Qdrant 已配置但 Embedding 未配置（或搜索因 `NEED_EMB_CONFIG` 失败）时，提供入口进入向量化服务配置向导。
- 向导为星云风格的居中浮动窗口（复用 NebulaOnboard 的视觉范式：品牌红标识、radial 红晕、进度圆点、上一步/下一步），分步引导：
  1. 为什么需要向量服务（一句话：文本→向量，才能语义搜索）；
  2. 选择服务路径：云服务（以硅基流动 SiliconFlow 为例，展示 Base URL `https://api.siliconflow.cn/v1`、模型 `BAAI/bge-m3`、去哪申请 Token）/ 自建服务（OpenAI 兼容端点、Ollama 两种协议的示例）；
  3. 填写配置（表单字段与设置页同源：embUrl / embModel / embKey / embProto），带「测试向量服务」按钮，直接在向导内验证；
  4. 完成（保存即生效，回到星云可用搜索）。
- 向导内填写的配置写入与设置页相同的 localStorage 契约（`dsh-qdrant.connection` 的 emb* 字段），两处配置互通、互相同步显示。
- 兼容性红线：不改动 DSH 插件契约（tab/guide/settings.section 注册、模块 inject 列表、三处同名规则）；不改动 Qdrant 连接配置字段；星云聚类与渲染逻辑不动。

## Capabilities

### New Capabilities

- `embedding-onboarding`：向量服务配置向导——星云视图内的分步引导、示例模板、向导内测试与保存、与设置页的配置共享。

## Impact

- 改动集中在 `client.js`（新增向导组件 + 搜索报错处入口）与 `locale/en.json`、`locale/zh.json`（新增向导文案键）；build 号 zh/en 两处同步递增。
- 无新依赖、无 Host 侧改动、无 manifest 变化；npm 发布需按惯例升版本号（同版本不可重发）。
- 风险：云服务示例文案（硅基流动 URL/模型名）属于第三方信息，写死为示例但字段可自由编辑；Token 仍存 localStorage，向导内需保留与设置页一致的风险提示。
