# embedding-onboarding Specification

## Purpose
在星云视图内提供向量化服务的分步配置向导，让用户不离开星云就能把向量搜索从"报错"带到"可用"。

## Requirements

### Requirement: 向量服务缺失时提供向导入口
当 Qdrant 连接已配置但 Embedding 配置不完整（embUrl 或 embModel 为空）时，星云视图 SHALL 在搜索区域展示指向配置向导的入口；向量搜索因配置缺失失败（`NEED_EMB_CONFIG`）时，错误提示 SHALL 同时给出打开向导的入口。Qdrant 未配置时 SHALL 只显示现有 NebulaOnboard（Qdrant 引导），不叠加本向导。

#### Scenario: 搜索报错带向导入口
- **WHEN** 用户在未配置 Embedding 时发起向量搜索
- **THEN** 错误信息为"向量搜索需要先配置 Embedding 服务"，且附有「配置向导」按钮，点击打开向导浮动窗口

#### Scenario: Qdrant 未配置时不显示本向导
- **WHEN** Qdrant 连接未配置
- **THEN** 星云视图只显示现有 Qdrant 四步引导

### Requirement: 分步引导内容
向导 SHALL 以浮动窗口分步呈现，且至少覆盖：①向量服务的作用说明；②服务路径选择（云服务示例：硅基流动，含可复制的 Base URL `https://api.siliconflow.cn/v1` 与模型名 `BAAI/bge-m3`，以及申请 Token 的指路；自建服务示例：OpenAI 兼容端点与 Ollama 两种协议的地址示例）；③配置填写与测试；④完成并返回。步骤推进 SHALL 有进度指示，最后一步的动作 SHALL 可回星云继续搜索。

#### Scenario: 云服务路径展示可复制示例
- **WHEN** 用户选择"云服务"路径
- **THEN** 向导展示硅基流动的 Base URL 与模型名示例块，均可一键复制，字段值可直接填入表单

### Requirement: 向导内测试与保存
向导内的配置表单 SHALL 与设置页共享同一配置契约（`dsh-qdrant.connection` 的 embUrl/embModel/embKey/embProto 字段）；「测试向量服务」SHALL 在向导内直接调用当前填写的配置做真实请求并显示成功/失败结果；保存 SHALL 写入同一 localStorage 键并即时生效——无需重启或重新打开星云，搜索入口状态随配置刷新。

#### Scenario: 向导内测试成功后保存生效
- **WHEN** 用户在向导内填入有效配置、测试成功并保存
- **THEN** 向导关闭或进入完成步骤后，星云搜索立即可用，无需其他操作；设置页重新打开时显示相同配置

#### Scenario: 测试失败不阻塞修正
- **WHEN** 向导内测试失败（如 HTTP 404、401）
- **THEN** 向导显示错误信息，用户可修改字段后重试，已填内容不丢失

### Requirement: 未配置时的兜底能力不变
本向导 SHALL NOT 改变向量搜索的降级行为：未配置 Embedding 时粘贴向量搜索、Qdrant 连接设置、星云聚类渲染等既有能力 SHALL 保持原样。向导文案 SHALL 保留与设置页一致的 Token 存储风险提示（localStorage 明文风险）。

#### Scenario: 兜底与既有功能不回退
- **WHEN** 用户关闭向导且不保存任何配置
- **THEN** 星云视图回到向导前状态，既有功能（粘贴向量搜索、设置页配置）均可用且行为不变
