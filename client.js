window.__ModuleLoader__.load({
  id: '@setsunayang/dsh-qdrant',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'qdrant';
    const TAB_ID = 'dsh-qdrant';
    const VIEW_ID = 'qdrant-nebula';
    const KIND = 'qdrant';
    const STORE_KEY = 'dsh-qdrant.connection';
    // Cross-surface "collection data changed" signal. Deliberately separate from
    // STORE_KEY, which means "the connection config changed" and makes every
    // surface re-read localStorage. This one means "points were written / a
    // collection appeared or vanished"; the right-bar list listens and refreshes
    // its counts in place. Not persisted -- see countDirty for the unmounted case.
    const DATA_EVENT = 'dsh-qdrant.data';
    const BRAND = '#DC244C';
    // Shown in the settings footer so the running code version is checkable
    // without devtools. Bump on every client.js change that ships.
    const BUILD = '20261221-93';
    const VERSION = '0.4.9';
    console.log('[dsh-qdrant] client build ' + BUILD + ' (version stamp)');

    // ---------------------------------------------------------------- locale
    const zh = {
      tabTitle: 'Qdrant',
      guideTitle: 'Qdrant',
      guideDesc: '浏览 Qdrant 向量数据库的集合与数据',
      settingsTitle: 'Qdrant 设置',
      notConfiguredTitle: '尚未配置 Qdrant 连接',
      notConfiguredBody: '请打开「设置 → Qdrant 设置」，填写 Qdrant 服务器的 Base URL（及可选的 API Token）后再回来。',
      onboardHaveTitle: '已有一台 Qdrant 服务？',
      onboardHaveBody: '打开「设置 → Qdrant 设置」，Base URL 填服务地址（本机默认 http://127.0.0.1:6333），有 API Key 就一并填上，保存后回到这里即可。',
      onboardDockerTitle: '方式一 · Docker（推荐）',
      onboardDockerPull: 'docker pull swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/qdrant/qdrant:v1.18.3\ndocker tag  swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/qdrant/qdrant:v1.18.3 qdrant/qdrant:v1.18.3',
      onboardDockerRun: 'docker run -d \\\n  --name qdrant \\\n  --restart unless-stopped \\\n  -p 6333:6333 \\\n  -v qdrant_storage:/qdrant/storage \\\n  qdrant/qdrant:v1.18.3',
      onboardDockerNote: '海外机器直接 docker pull qdrant/qdrant:v1.18.3 可跳过镜像源两行；公网部署建议在 run 里加 -e QDRANT__SERVICE__API_KEY=<your-api-key>（与插件设置页的 Token 填同一值）；云服务器部署与 AI 代部署提示词见插件文档 docs/DEPLOY.md。',
      onboardHostTitle: '方式二 · 宿主机直接安装',
      onboardHost: '从 GitHub Releases 下载对应平台的二进制：https://github.com/qdrant/qdrant/releases，解压后运行 ./qdrant 即可（默认监听 6333）。',
      onboardVerifyTitle: '验证服务已就绪',
      onboardVerify: '浏览器打开 http://<服务器地址>:6333/dashboard（会自动跳到 #/welcome），能看到 Qdrant 管理界面即部署成功；本机部署地址就是 http://127.0.0.1:6333/dashboard。',
      onboardPrev: '上一步',
      onboardNext: '下一步',
      onboardFinish: '完成，去配置',
      onboardCopy: '复制',
      onboardCopied: '已复制 ✓',
      onboardStepPull: '① 拉取镜像（国内镜像源，海外可跳过）',
      onboardStepRun: '② 启动服务',
      onboardRegionCN: '国内服务器（镜像源）',
      onboardRegionOverseas: '海外服务器（官方源）',
      onboardNeedToken: '同时设置访问 Token（公网部署推荐；把 <your-api-key> 换成你的密钥，并填到插件设置页的 Token）',
      baseUrlLabel: 'Base URL',
      baseUrlPlaceholder: 'http://localhost:6333',
      tokenLabel: 'API Token（可选）',
      tokenPlaceholder: '留空表示匿名访问',
      save: '保存',
      saved: '已保存',
      test: '测试连接',
      testing: '测试中…',
      testOk: '连接成功',
      testFail: '连接失败',
      enterUrl: '请先填写 Base URL',
      storageNote: '连接信息仅保存在本机的 DSH 客户端存储中。注意：本机其他程序或同源页面代码理论上可读取该存储，请勿在共享或不受信任的环境使用。',
      collections: '集合',
      refresh: '刷新',
      loading: '加载中…（build ' + BUILD + '）',
      empty: '服务器上还没有集合。',
      countUnavailable: '点数读取失败，点刷新重试',
      fetchFail: '加载失败',
      backToList: '返回集合列表',
      pointsCount: '点数',
      vectorDim: '向量维度',
      status: '状态',
      sample: '样例数据（前 10 条）',
      noSample: '该集合暂无数据。',
      sampleNoText: '（无文本字段）',
      sampleMoreFields: '另 {n} 个字段',
      payload: 'payload',
      openDetail: '查看详情',
      embTitle: 'Embedding 服务（向量搜索用，可选）',
      embUrlLabel: 'Embedding Base URL',
      embUrlPlaceholder: 'http://host:9997',
      embModelLabel: 'Embedding 模型名',
      embModelPlaceholder: 'bge-m3',
      embKeyLabel: 'Embedding API Token（可选）',
      embKeyPlaceholder: '留空表示匿名访问',
      embProtoLabel: '服务协议',
      embProtoOpenAI: 'OpenAI 兼容（/embeddings）',
      embProtoOllama: 'Ollama（/api/embed）',
      embProtoOllamaLegacy: 'Ollama 旧版（/api/embeddings）',
      embTest: '测试向量服务',
      searchPlaceholder: '输入文字进行语义搜索…',
      searchGo: '搜索',
      searching: '搜索中…',
      noResults: '没有匹配结果。',
      fillFail: '命中点带回失败：',
      skyEmpty: '星云还没有加载数据，先在工具栏加载集合，再进行搜索。',
      searchNeedsEmb: '向量搜索需要先在设置页配置 Embedding 服务（Base URL + 模型名）。',
      filterLabel: 'payload 过滤（格式：字段=值，多个条件用 && 连接，留空不过滤）',
      showVectors: '显示向量',
      hideVectors: '隐藏向量',
      vectorPrefix: '向量',
      vectorNameSep: '：',
      vectorOmitted: '向量已省略',
      vectorDims: '（{n} 维）',
      distanceLabel: '距离度量',
      indexedVectorsLabel: '已建索引',
      indexedVectorsValue: '{indexed} / {total}（{pct}%）',
      indexedVectorsLow: '{indexed} / {total} · 数据量较少，暂不建向量索引，不影响搜索',
      optimizerStatus: '优化器',
      payloadSchema: 'payload 索引字段',
      payloadSchemaEmpty: '该集合还没有为 payload 字段建索引。',
      payloadSchemaPoints: '{n} 个点',
      payloadIndexType: '索引类型',
      payloadIndexCreate: '建索引',
      payloadIndexBusy: '处理中…',
      payloadIndexFieldPlaceholder: 'payload 字段名',
      payloadIndexDelete: '删除',
      payloadIndexConfirmDelete: '确认删除？',
      payloadIndexCreated: '已为 {field} 创建索引',
      payloadIndexDeleted: '已删除 {field} 的索引',
      createTitle: '新建集合',
      newNameLabel: '集合名',
      newDimLabel: '向量维度',
      newDistanceLabel: '距离度量',
      create: '创建',
      deleteBtn: '删除集合',
      confirmDelete: '确认删除？再点一次执行，不可恢复',
      created: '集合已创建',
      score: '相似度',
      nebulaTab: '星云',
      nebulaTitle: 'Qdrant 星云',
      nebulaLoad: '加载',
      nebulaPick: '选择集合',
      nebulaLoadingPoints: '拉取向量中…',
      nebulaComputing: '计算投影中…',
      nebulaEmpty: '该集合没有数据。',
      nebulaZeroCount: '本次加载数为 0：在上方设置要拉取的点数，再点「加载」开始。', // kept for parity; UI no longer shows it
      nebulaLimitLabel: '本次加载数',
      nebulaShapeLabel: '星系形状',
      settingsNebulaTitle: '星云视图',
      settingsNebulaPoints: '点数配额',
      settingsNebulaPointsHint: '允许加载的最大点数，正整数，默认 20000',
      settingsNebulaSpin: '星系自转',
      settingsNebulaSpinHint: '0 = 停止自转（星星仍会闪烁），1 = 默认速度，0.1 / 0.25 / 0.5 这类小数更慢；范围 0–4',
      settingsNebulaSpinError: '自转速度需在 0 到 4 之间（不能留空）',
      settingsNebulaRangeError: '请输入有效数值（点数为正整数）',
      nebulaClose: '关闭',
      nebulaNoData: '这个集合没能读到数据（服务端 scroll 返回 0 条），星云需要可 scroll 的点数据。',
      payloadEmpty: '该点没有 payload',
      embOnboardTitle: '向量搜索还没有配置 Embedding 服务',
      embOnboardWhyTitle: '为什么需要向量服务',
      embOnboardWhyBody: '语义搜索要把你的查询文字变成向量再去 Qdrant 匹配，所以需要一个「文字 → 向量」的 Embedding 服务。向量维度需与集合一致（如 1024 维集合配 bge-m3）。',
      embOnboardPathTitle: '选择一条路径',
      embOnboardPathCloud: '云服务（最简单）',
      embOnboardPathSelf: '自建服务',
      embOnboardCloudStep: '以硅基流动（托管开源模型 bge-m3）为例，注册后在网站创建 API Token，把下面两项连同 Token 填进表单：',
      embOnboardCloudUrlLabel: '① Embedding Base URL',
      embOnboardCloudModelLabel: '② 模型名',
      embOnboardCloudNote: '注意：查询文字会发送到该云服务。示例仅作演示，可换成任何兼容服务。',
      embOnboardCloudFree: '免费说明：截至 2026-12-01，硅基流动的 BAAI/bge-m3 模型免费。若日后收费或下线，可切到「自建服务」页用 Ollama 离线跑同款模型（免费、数据不出本机）。',
      embOnboardCloudSite: '打开硅基流动官网注册并创建 API Token ↗',
      embOnboardSelfNote: '自建 = 把向量化服务跑在自己的电脑或服务器上，数据不出本机。不熟悉的话推荐用 Ollama（上面有教程）：① 安装 Ollama → ② 复制下面命令拉模型 → ③ 到下一步填表单。',
      embOnboardSelfOllamaLabel: 'Ollama 服务地址（装好 Ollama 后就是这个，不用改）',
      embOnboardSelfOpenAILabel: '其他向量化服务的地址（进阶：任何兼容 OpenAI 接口的向量化服务都可以，例如 Infinity 容器；不确定就用上面的 Ollama）',
      embOnboardSelfPullLabel: '离线方案：先用 Ollama 拉取同款模型（免费、数据不出本机；教程见 runoob.com/ollama）',
      embOnboardSelfTutorial: 'Ollama 安装与使用教程 ↗',
      embOnboardFill: '填入下一步表单',
      embOnboardFormTitle: '填写并测试',
      embOnboardFormHint: '填好 Base URL 与模型名后点「测试向量服务」，通过后到下一步保存。',
      embOnboardDoneTitle: '完成',
      embOnboardDoneBody: '配置已保存，回到星云或集合详情即可语义搜索；之后可随时在设置页修改。',
      embOnboardClose: '关闭',
      extractButton: '提取会话',
      extractSummarizing: '提炼中…',
      extractNoMessages: '当前会话还没有可提取的消息。',
      extractNoNew: '自上次提取后没有新消息。',
      extractSessionUnreadable: '读不到当前会话内容，请切回对话页签再试一次。',
      extractEmpty: '提炼服务没有给出要点，请重试。',
      extractDialogTitle: '把要点写入集合',
      extractDialogTarget: '目标集合：{name}',
      extractDialogRangeFull: '范围：全量（共 {n} 条消息）',
      extractDialogRangeInc: '范围：增量（新增 {m} 条消息，共 {n} 条）',
      extractDialogPoints: '共 {n} 条要点，确认后逐条向量化写入：',
      extractDialogModel: '使用模型：{name}',
      extractDialogWarning: '内容相同的要点会写成同一个点，重复提取不会产生重复数据。',
      extractDialogBusy: '写入中 {n}/{total}',
      extractDialogConfirm: '确认写入',
      extractDialogClose: '取消',
      extractResultOk: '已写入 {ok} 条到 {name}。',
      extractResultPartial: '写入 {ok} 条成功、{fail} 条失败（{name}）：',
      extractRetry: '重试失败的 {n} 条',
      extractNeedsEmb: 'Embedding 服务未配置，已打开配置向导；配置好后再点重试。',
      extractTooLong: '有一条消息太长（{n} 字节），超过提炼服务上限，请先在对话里精简这条消息再提取。',
      refreshAfterWriteFailed: '已写入成功，但星云刷新失败：{error}',
      extractFallbackTitle: '这台 DSH 没有会话提炼服务',
      extractFallbackBody: '下面是本次要提炼的会话内容和提示词。把它们复制到对话里，让助手按提示词给出要点；要点拿到后可以直接让助手写进这个集合。',
      extractFallbackPromptLabel: '提示词',
      extractFallbackTextLabel: '会话内容',
      qdrantCommandDesc: '用当前集合和 Embedding 配置搜索 Qdrant',
      qdrantCommandPrompt: '输入要搜索的内容',
      qdrantCommandNoCollection: '请先在星云视图选择一个集合。',
      qdrantCommandNoResults: '没有找到匹配结果。',
      qdrantCommandResult: 'Qdrant 搜索（{name}）',
      qdrantBubbleTitle: 'Qdrant 搜索结果',
      qdrantBubbleQuoteLabel: 'Qdrant 检索结果',
      qdrantBubbleClose: '关闭检索结果',
      msgExtractLabel: '提取到 Qdrant',
      msgExtractNoConnection: '请先在设置中配置 Qdrant 连接',
      msgExtractNoCollection: '请先在星云视图选择一个集合',
      msgExtractRunning: '已有提取任务进行中',
      msgExtractProgressTitle: '正在提取到 {collection}…',
      msgExtractSuccess: '已写入 {collection}：{count} 条',
      msgExtractFailure: '写入失败：{message}',
      msgExtractPartial: '已写入 {count} / {total} 条',
      msgExtractDismiss: '关闭',
      msgExtractAriaDisabled: '提取到 Qdrant：{reason}',
    };
    const en = {
      tabTitle: 'Qdrant',
      guideTitle: 'Qdrant',
      guideDesc: 'Browse collections and data of your Qdrant server',
      settingsTitle: 'Qdrant Settings',
      notConfiguredTitle: 'Qdrant connection is not configured yet',
      notConfiguredBody: 'Open "Settings → Qdrant Settings" and fill in the Base URL (and an optional API token) of your Qdrant server first.',
      onboardHaveTitle: 'Already have a Qdrant server?',
      onboardHaveBody: 'Open "Settings → Qdrant Settings", enter the server address as Base URL (http://127.0.0.1:6333 for localhost), add the API key if there is one, save, then come back here.',
      onboardDockerTitle: 'Option 1 · Docker (recommended)',
      onboardDockerPull: 'docker pull swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/qdrant/qdrant:v1.18.3\ndocker tag  swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/qdrant/qdrant:v1.18.3 qdrant/qdrant:v1.18.3',
      onboardDockerRun: 'docker run -d \\\n  --name qdrant \\\n  --restart unless-stopped \\\n  -p 6333:6333 \\\n  -v qdrant_storage:/qdrant/storage \\\n  qdrant/qdrant:v1.18.3',
      onboardDockerNote: 'Overseas machines can skip the mirror lines and docker pull qdrant/qdrant:v1.18.3 directly; for public deployments add -e QDRANT__SERVICE__API_KEY=<your-api-key> to the run command (same value as the Token in the plugin settings); see docs/DEPLOY.md for cloud deployment and an AI-assist prompt.',
      onboardHostTitle: 'Option 2 · Install on the host',
      onboardHost: 'Grab a binary for your platform from https://github.com/qdrant/qdrant/releases, unzip it and run ./qdrant (listens on 6333 by default).',
      onboardVerifyTitle: 'Verify the service is ready',
      onboardVerify: 'Open http://<server>:6333/dashboard in a browser (it redirects to #/welcome) — seeing the Qdrant dashboard means success; on localhost the address is http://127.0.0.1:6333/dashboard.',
      onboardPrev: 'Back',
      onboardNext: 'Next',
      onboardFinish: 'Done — go configure',
      onboardCopy: 'Copy',
      onboardCopied: 'Copied ✓',
      onboardStepPull: '① Pull the image (CN mirror; overseas can skip)',
      onboardStepRun: '② Start the service',
      onboardRegionCN: 'CN server (mirror)',
      onboardRegionOverseas: 'Overseas server (official)',
      onboardNeedToken: 'Also set an access token (recommended for public deployment; replace <your-api-key> with your secret and put the same value in the plugin Token field)',
      baseUrlLabel: 'Base URL',
      baseUrlPlaceholder: 'http://localhost:6333',
      tokenLabel: 'API Token (optional)',
      tokenPlaceholder: 'Leave empty for anonymous access',
      save: 'Save',
      saved: 'Saved',
      test: 'Test connection',
      testing: 'Testing…',
      testOk: 'Connection OK',
      testFail: 'Connection failed',
      enterUrl: 'Enter a Base URL first',
      storageNote: 'Connection info is stored locally in this DSH client only. Note: other local programs or same-origin page code can in theory read it — avoid shared or untrusted environments.',
      collections: 'Collections',
      refresh: 'Refresh',
      loading: 'Loading… (build ' + BUILD + ')',
      empty: 'No collections on this server yet.',
      countUnavailable: 'Point count unavailable; refresh to retry',
      fetchFail: 'Failed to load',
      backToList: 'Back to collections',
      pointsCount: 'Points',
      vectorDim: 'Vector dim',
      status: 'Status',
      sample: 'Sample (first 10 points)',
      noSample: 'This collection has no points yet.',
      sampleNoText: '(no text field)',
      sampleMoreFields: '{n} more fields',
      payload: 'payload',
      openDetail: 'Open',
      embTitle: 'Embedding service (for vector search, optional)',
      embUrlLabel: 'Embedding Base URL',
      embUrlPlaceholder: 'http://host:9997',
      embModelLabel: 'Embedding model name',
      embModelPlaceholder: 'bge-m3',
      embKeyLabel: 'Embedding API token (optional)',
      embKeyPlaceholder: 'Leave empty for anonymous access',
      embProtoLabel: 'Protocol',
      embProtoOpenAI: 'OpenAI compatible (/embeddings)',
      embProtoOllama: 'Ollama (/api/embed)',
      embProtoOllamaLegacy: 'Ollama legacy (/api/embeddings)',
      embTest: 'Test embedding service',
      searchPlaceholder: 'Type text for semantic search…',
      searchGo: 'Search',
      searching: 'Searching…',
      noResults: 'No matching results.',
      fillFail: 'Failed to bring hit points on-sky: ',
      skyEmpty: 'The nebula has no loaded points — load a collection from the toolbar first.',
      searchNeedsEmb: 'Vector search needs an embedding service configured in Settings (Base URL + model name).',
      filterLabel: 'Payload filter (key=value, join multiple with &&, empty = no filter)',
      showVectors: 'Show vectors',
      hideVectors: 'Hide vectors',
      vectorPrefix: 'vector',
      vectorNameSep: ': ',
      vectorOmitted: 'Vector omitted',
      vectorDims: ' ({n} dims)',
      distanceLabel: 'Distance',
      indexedVectorsLabel: 'Indexed vectors',
      indexedVectorsValue: '{indexed} / {total} ({pct}%)',
      indexedVectorsLow: '{indexed} / {total} · Not enough data for a vector index yet; search is unaffected',
      optimizerStatus: 'Optimizer',
      payloadSchema: 'Indexed payload fields',
      payloadSchemaEmpty: 'No payload fields are indexed in this collection yet.',
      payloadSchemaPoints: '{n} points',
      payloadIndexType: 'Index type',
      payloadIndexCreate: 'Create index',
      payloadIndexBusy: 'Working…',
      payloadIndexFieldPlaceholder: 'Payload field name',
      payloadIndexDelete: 'Delete',
      payloadIndexConfirmDelete: 'Confirm delete?',
      payloadIndexCreated: 'Index created for {field}',
      payloadIndexDeleted: 'Index removed for {field}',
      createTitle: 'Create collection',
      newNameLabel: 'Collection name',
      newDimLabel: 'Vector dimension',
      newDistanceLabel: 'Distance',
      create: 'Create',
      deleteBtn: 'Delete collection',
      confirmDelete: 'Confirm delete? Click again — this cannot be undone',
      created: 'Collection created',
      score: 'Score',
      nebulaTab: 'Nebula',
      nebulaTitle: 'Qdrant Nebula',
      nebulaLoad: 'Load',
      nebulaPick: 'Select collection',
      nebulaLoadingPoints: 'Fetching vectors…',
      nebulaComputing: 'Projecting…',
      nebulaEmpty: 'This collection has no points.',
      nebulaZeroCount: 'Load count is 0: set a count above, then press Load to fill the sky.', // kept for parity; UI no longer shows it
      nebulaLimitLabel: 'Points this load',
      nebulaShapeLabel: 'Galaxy shape',
      settingsNebulaTitle: 'Nebula View',
      settingsNebulaPoints: 'Point quota',
      settingsNebulaPointsHint: 'max points allowed to load, positive integer, default 20000',
      settingsNebulaSpin: 'Galaxy spin',
      settingsNebulaSpinHint: '0 = no rotation (stars still twinkle), 1 = default speed, fractions like 0.1 / 0.25 / 0.5 are slower; range 0–4',
      settingsNebulaSpinError: 'Spin speed must be between 0 and 4 (not empty)',
      settingsNebulaRangeError: 'Enter a valid number (points: positive integer)',
      nebulaClose: 'Close',
      nebulaNoData: 'No data could be read from this collection (the server returned 0 points for scroll); the nebula needs scrollable points.',
      payloadEmpty: 'No payload on this point',
      embOnboardTitle: 'No embedding service configured for vector search yet',
      embOnboardWhyTitle: 'Why an embedding service',
      embOnboardWhyBody: 'Semantic search turns your query text into vectors before matching in Qdrant, so it needs a "text → vector" embedding service. Vector dimension must match the collection (e.g. a 1024-dim collection pairs with bge-m3).',
      embOnboardPathTitle: 'Pick a path',
      embOnboardPathCloud: 'Cloud service (easiest)',
      embOnboardPathSelf: 'Self-hosted',
      embOnboardCloudStep: 'Taking SiliconFlow (hosts the open-source bge-m3) as an example: register, create an API token on the site, then fill the two values below plus the token into the form:',
      embOnboardCloudUrlLabel: '① Embedding Base URL',
      embOnboardCloudModelLabel: '② Model name',
      embOnboardCloudNote: 'Note: query text is sent to that cloud service. The example is a demo only — any compatible service works.',
      embOnboardCloudFree: 'Free-tier note: as of 2026-12-01, BAAI/bge-m3 on SiliconFlow is free. If it is ever paid or discontinued, switch to the "Self-hosted" tab and run the same model offline with Ollama (free, nothing leaves your machine).',
      embOnboardCloudSite: 'Open the SiliconFlow site to register and create an API token ↗',
      embOnboardSelfNote: 'Self-hosted = running the embedding service on your own computer or server, so data never leaves it. If you are new to this, use Ollama (tutorial above): ① install Ollama → ② copy the command below to pull the model → ③ fill the form on the next step.',
      embOnboardSelfOllamaLabel: 'Ollama service address (this is it once Ollama is installed — no change needed)',
      embOnboardSelfOpenAILabel: 'Other embedding services (advanced: anything with an OpenAI-compatible API works, e.g. an Infinity container; when unsure, stick with Ollama above)',
      embOnboardSelfPullLabel: 'Offline path: pull the same model with Ollama first (free, nothing leaves your machine; tutorial at runoob.com/ollama)',
      embOnboardSelfTutorial: 'Ollama setup & usage tutorial ↗',
      embOnboardFill: 'Fill into the form on the next step',
      embOnboardFormTitle: 'Fill in and test',
      embOnboardFormHint: 'After entering the Base URL and model name, click "Test embedding service"; once it passes, save on the next step.',
      embOnboardDoneTitle: 'Done',
      embOnboardDoneBody: 'Configuration saved. Go back to the nebula view or collection detail to search semantically; you can change it anytime in Settings.',
      embOnboardClose: 'Close',
      extractButton: 'Extract chat',
      extractSummarizing: 'Summarizing…',
      extractNoMessages: 'This session has no messages to extract yet.',
      extractNoNew: 'No new messages since the last extraction.',
      extractSessionUnreadable: 'Cannot read this session right now — switch back to the chat tab and retry.',
      extractEmpty: 'The summarizer returned no points. Please retry.',
      extractDialogTitle: 'Write points into a collection',
      extractDialogTarget: 'Target collection: {name}',
      extractDialogRangeFull: 'Scope: full session ({n} messages)',
      extractDialogRangeInc: 'Scope: incremental ({m} new messages of {n})',
      extractDialogPoints: '{n} points. Each one is embedded and written on confirm:',
      extractDialogModel: 'Model: {name}',
      extractDialogWarning: 'Identical points map to the same record, so re-extracting does not duplicate data.',
      extractDialogBusy: 'Writing {n}/{total}',
      extractDialogConfirm: 'Write',
      extractDialogClose: 'Cancel',
      extractResultOk: 'Wrote {ok} points to {name}.',
      extractResultPartial: 'Wrote {ok} points, {fail} failed ({name}):',
      extractRetry: 'Retry the {n} failed',
      extractNeedsEmb: 'The embedding service is not configured; the setup wizard is open. Configure it, then retry.',
      extractTooLong: 'One message is too long ({n} bytes) for the summarizer. Shorten that message in the chat, then extract again.',
      refreshAfterWriteFailed: 'Points were written, but refreshing the nebula failed: {error}',
      extractFallbackTitle: 'No session summarizer on this DSH',
      extractFallbackBody: 'Below is the session text and the prompt for this extraction. Paste both into the chat and let the assistant produce the points; you can then ask the assistant to write them into this collection.',
      extractFallbackPromptLabel: 'Prompt',
      extractFallbackTextLabel: 'Session text',
      qdrantCommandDesc: 'Search Qdrant with the current collection and embedding settings',
      qdrantCommandPrompt: 'Enter text to search',
      qdrantCommandNoCollection: 'Select a collection in the nebula view first.',
      qdrantCommandNoResults: 'No matching results.',
      qdrantCommandResult: 'Qdrant search ({name})',
      qdrantBubbleTitle: 'Qdrant search results',
      qdrantBubbleQuoteLabel: 'Qdrant result',
      qdrantBubbleClose: 'Close search results',
      msgExtractLabel: 'Extract to Qdrant',
      msgExtractNoConnection: 'Configure the Qdrant connection in settings first',
      msgExtractNoCollection: 'Select a collection in the nebula view first',
      msgExtractRunning: 'An extraction is already running',
      msgExtractProgressTitle: 'Extracting to {collection}…',
      msgExtractSuccess: 'Wrote to {collection}: {count} points',
      msgExtractFailure: 'Write failed: {message}',
      msgExtractPartial: 'Wrote {count} / {total} points',
      msgExtractDismiss: 'Dismiss',
      msgExtractAriaDisabled: 'Extract to Qdrant: {reason}',
    };

    // ---------------------------------------------------------------- config
    // Connection info lives only in client localStorage. The web client has
    // no access to host process environment variables, so there is no env
    // fallback: the user fills in Base URL / token on the settings page.
    function readConfig() {
      // A fresh object per call: the collection list is an array, and a shared
      // instance would let one caller mutate everybody else's config.
      const emptyConfig = () => ({
        baseUrl: '', token: '', embUrl: '', embModel: '', embKey: '', embProto: 'openai',
        nebulaMaxPoints: NEBULA_POINTS_QUOTA_DEFAULT,
        nebulaPoints: NEBULA_POINTS_DEFAULT,
        nebulaCollections: [], nebulaShape: '', nebulaSpin: NEBULA_SPIN_DEFAULT,
      });
      try {
        const raw = window.localStorage.getItem(STORE_KEY);
        if (!raw) return emptyConfig();
        const parsed = JSON.parse(raw);
        return {
          baseUrl: String(parsed.baseUrl ?? ''),
          token: String(parsed.token ?? ''),
          embUrl: String(parsed.embUrl ?? ''),
          embModel: String(parsed.embModel ?? ''),
          embKey: String(parsed.embKey ?? ''),
          embProto: parsed.embProto === 'ollama' || parsed.embProto === 'ollama-legacy' ? parsed.embProto : 'openai',
          nebulaMaxPoints: clampQuota(parsed.nebulaMaxPoints),
          // nebulaPoints persists across sessions (user decision): the nebula
          // cache itself is module-level and survives session switches, so a
          // per-session reset only produced the mismatch "count is 0 but the
          // sky still shows last session's stars". The toolbar count and the
          // nebula now share one lifecycle.
          nebulaPoints: clampLoadPoints(parsed.nebulaPoints),
          // Chosen collection, galaxy shape and spin must survive a reload:
          // readConfig used to drop them, so the shape picker and the
          // remembered collection silently fell back to defaults. The field
          // stays an array for backward compatibility, but holds at most one
          // name now that the picker is single-select.
          nebulaCollections: Array.isArray(parsed.nebulaCollections)
            ? Array.from(new Set(parsed.nebulaCollections.filter((x) => typeof x === 'string' && x.trim() !== '')))
            : [],
          // An unknown shape id would leave the picker showing one shape while
          // the canvas draws another: treat it as "not set" on both sides.
          nebulaShape: isKnownShapeId(parsed.nebulaShape) ? parsed.nebulaShape : '',
          nebulaSpin: clampSpin(parsed.nebulaSpin),
        };
      } catch {
        return emptyConfig();
      }
    }
    function isKnownShapeId(id) {
      return typeof id === 'string' && GALAXY_SHAPES.some((s) => s.id === id);
    }
    // Per-load amount semantics (user decision): `nebulaPoints` IS a stored
    // config field — the nebula rendering is cross-session (module-level cache
    // survives session switches), so the toolbar count follows the same
    // lifecycle instead of resetting to 0 each session. First-open default is
    // still 0 (empty sky); clampLoadPoints validates freshly typed input.
    const NEBULA_POINTS_QUOTA_DEFAULT = 20000;
    // First-open default for the per-load amount: 0 means the nebula starts
    // with an empty sky and loads nothing until the user sets a count and
    // presses Load. After the first explicit load the value is remembered.
    const NEBULA_POINTS_DEFAULT = 0;
    // Incremental clustering: a full k-means re-run is O(k^2 * n), so doing it
    // on every streamed chunk made big loads quadratic. Between full runs new
    // stars just join the nearest surviving centroid; a full re-cluster only
    // happens once this many new stars piled up (or half the current count,
    // whichever is larger — keeps total work near-linear in n).
    const NEBULA_RECLUSTER_MIN = 512;
    // Galaxy spin: 0 = no rotation, 1 = the default gentle drift, >1 faster.
    const NEBULA_SPIN_DEFAULT = 1;
    function clampSpin(value) {
      // '' / null / undefined mean "not set" -> default speed, not "frozen".
      if (value === null || value === undefined || String(value).trim() === '') return NEBULA_SPIN_DEFAULT;
      const n = Number(value);
      if (!Number.isFinite(n)) return NEBULA_SPIN_DEFAULT;
      if (n < 0) return 0; // a negative speed means "stop", not "default"
      return Math.min(4, Math.round(n * 100) / 100);
    }
    // Quota (settings page "点数配额"): invalid input falls back to the
    // default quota, never below 1.
    function clampQuota(value) {
      const n = Number(value);
      if (!Number.isFinite(n) || n < 1) return NEBULA_POINTS_QUOTA_DEFAULT;
      return Math.round(n); // no upper cap: what the user sets is the limit
    }
    // Per-load amount (toolbar "本次加载数"): 0 is a legal value (first-open
    // default — load nothing until the user picks a count); invalid or
    // negative input also lands on 0.
    function clampLoadPoints(value) {
      const n = Number(value);
      if (!Number.isFinite(n) || n < 0) return NEBULA_POINTS_DEFAULT;
      return Math.round(n);
    }
    function writeConfig(config) {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(config));
      window.dispatchEvent(new CustomEvent(STORE_KEY));
    }
    // Broadcast "collection data changed" to whichever surfaces are mounted.
    // Zero listeners is a no-op by construction: a CustomEvent nobody hears
    // throws nothing, and freshness for a closed sidebar rides countDirty
    // (module state) instead of the event.
    function notifyDataChanged(detail) {
      window.dispatchEvent(new CustomEvent(DATA_EVENT, { detail: detail }));
    }
    function isConfigured(config) {
      return typeof config.baseUrl === 'string' && config.baseUrl.trim().length > 0;
    }
    function urlProblem(config) {
      const url = config.baseUrl.trim();
      if (url === '') return '';
      if (!/^https?:\/\//i.test(url)) return 'Base URL 需要以 http:// 或 https:// 开头';
      try { new URL(url); return ''; } catch { return 'Base URL 不是合法的 URL'; }
    }

    // ------------------------------------------------------------- qdrant api
    // Every request gets a hard 10s timeout: a wrong host/port otherwise
    // hangs on TCP connect for minutes and the UI sits on "loading" forever.
    // AbortSignal.timeout proved ineffective in this webview (signal created
    // but never fires), so the timeout is enforced with Promise.race and the
    // signal is kept only as a best-effort socket cleanup.
    const REQUEST_TIMEOUT_MS = 10000;
    function fetchTimeout() {
      try { return { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }; }
      catch { return {}; }
    }
    function withTimeout(promise, ms) {
      const limit = ms ?? REQUEST_TIMEOUT_MS;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          const e = new Error('请求超时（' + Math.round(limit / 1000) + ' 秒）：服务器未响应，地址或端口可能有误');
          e.name = 'TimeoutError';
          reject(e);
        }, limit);
        promise.then(
          (v) => { clearTimeout(timer); resolve(v); },
          (e) => { clearTimeout(timer); reject(e); });
      });
    }
    async function apiPostTimeout(config, path, payload, ms) {
      return apiRequest('POST', config, path, payload, ms);
    }
    function isTimeout(error) {
      return error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    }
    function wrapNetError(e, timeoutMs) {
      const limit = timeoutMs ?? REQUEST_TIMEOUT_MS;
      if (isTimeout(e) || /请求超时/.test(e && e.message)) return new Error('请求超时（' + Math.round(limit / 1000) + ' 秒）：服务器未响应，地址或端口可能有误');
      if (e instanceof TypeError) return new Error('请检查连接配置');
      // Typed-array allocation failures (huge point limits) get a plain-language
      // message instead of a raw V8 error.
      if (/array buffer allocation|invalid array length/i.test((e && e.message) || '')) {
        return new Error('内存不足：点数上限超出浏览器可用内存，请调小「点数上限」后重试');
      }
      return e;
    }
    function qdrantHeaders(config) {
      const headers = { Accept: 'application/json' };
      if (config.token && config.token.trim() !== '') headers['api-key'] = config.token.trim();
      return headers;
    }
    function qdrantBase(config) {
      return config.baseUrl.trim().replace(/\/+$/, '');
    }
    async function apiGet(config, path) {
      let response;
      try {
        response = await withTimeout(fetch(qdrantBase(config) + path, Object.assign({ headers: qdrantHeaders(config) }, fetchTimeout())));
      } catch (e) {
        throw wrapNetError(e);
      }
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error('HTTP ' + response.status + (body && body.status && body.status.error ? ': ' + body.status.error : ''));
      }
      return body && body.result;
    }
    async function apiPost(config, path, payload) {
      return apiRequest('POST', config, path, payload);
    }
    async function apiPut(config, path, payload) {
      return apiRequest('PUT', config, path, payload);
    }
    async function apiDelete(config, path) {
      return apiRequest('DELETE', config, path);
    }
    async function apiRequest(method, config, path, payload, timeoutMs) {
      const options = { method, headers: qdrantHeaders(config) };
      if (payload !== undefined) {
        options.headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers);
        options.body = JSON.stringify(payload);
      }
      let response;
      try {
        // A relaxed timeout must NOT keep the default 10s AbortSignal — the
        // signal would silently abort the request early. Long requests
        // (paged scroll) rely on the Promise.race verdict alone.
        const extra = timeoutMs ? {} : fetchTimeout();
        response = await withTimeout(fetch(qdrantBase(config) + path, Object.assign(options, extra)), timeoutMs);
      } catch (e) {
        throw wrapNetError(e, timeoutMs);
      }
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error('HTTP ' + response.status + (body && body.status && body.status.error ? ': ' + body.status.error : ''));
      }
      return body && body.result;
    }
    async function fetchCollections(config) {
      const result = await apiGet(config, '/collections');
      return (result && result.collections) || [];
    }
    async function fetchCollectionDetail(config, name) {
      return apiGet(config, '/collections/' + encodeURIComponent(name));
    }
    async function fetchSamplePoints(config, name, withVector, filter) {
      const payload = { limit: 10, with_payload: true, with_vector: !!withVector };
      if (filter) payload.filter = filter;
      const result = await apiPost(config, '/collections/' + encodeURIComponent(name) + '/points/scroll', payload);
      return (result && result.points) || [];
    }
    async function testConnection(config) {
      await apiGet(config, '/collections');
    }

    // ------------------------------------------------------- embedding api
    // Embedding services, selectable protocol (config.embProto):
    // - 'openai' (default): OpenAI-compatible POST /embeddings {model, input}
    //   → {data:[{embedding}]}. Used by Infinity on the 91 server.
    // - 'ollama': POST /api/embed {model, input} → {embeddings:[…]} (current
    //   Ollama API).
    // - 'ollama-legacy': POST /api/embeddings {model, prompt} → {embedding:[…]}
    //   (legacy Ollama API, still served for compatibility).
    async function embedText(config, text) {
      if (config.embUrl.trim() === '' || config.embModel.trim() === '') throw new Error('NEED_EMB_CONFIG');
      const base = config.embUrl.trim().replace(/\/+$/, '');
      const headers = { 'Content-Type': 'application/json' };
      if (config.embKey.trim() !== '') headers['Authorization'] = 'Bearer ' + config.embKey.trim();
      const model = config.embModel.trim();
      const proto = config.embProto === 'ollama' ? 'ollama'
        : config.embProto === 'ollama-legacy' ? 'ollama-legacy' : 'openai';
      let path, payload, extract;
      if (proto === 'ollama') {
        path = '/api/embed'; payload = { model, input: [text] };
        extract = (body) => Array.isArray(body && body.embeddings) ? body.embeddings[0] : undefined;
      } else if (proto === 'ollama-legacy') {
        path = '/api/embeddings'; payload = { model, prompt: text };
        extract = (body) => (body && body.embedding);
      } else {
        path = '/embeddings'; payload = { model, input: [text] };
        extract = (body) => (body && body.data && body.data[0] && body.data[0].embedding);
      }
      let response;
      try {
        response = await withTimeout(fetch(base + path, Object.assign({
          method: 'POST', headers, body: JSON.stringify(payload),
        }, fetchTimeout())));
      } catch (e) {
        if (isTimeout(e)) throw new Error('请求超时（10 秒）：Embedding 服务器未响应，地址或端口可能有误');
        throw new Error('请检查 Embedding 服务配置');
      }
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        const detail = body && (body.detail || (body.error && body.error.message));
        throw new Error('HTTP ' + response.status + (detail ? ': ' + detail : ''));
      }
      const vector = extract(body);
      if (!Array.isArray(vector)) throw new Error('Embedding 服务返回格式异常');
      return vector;
    }

    // ------------------------------------------------- session extraction
    // Client half of openspec nebula-session-extract: read the current
    // conversation, flatten it to plain text, ask the Host service for the
    // durable points, confirm with the user, then embed + upsert them.
    //
    // The apply() closure is the only place that holds ctx, and NebulaView is a
    // plain function component that receives slot props only. Official packages
    // (dsh-client-ui-chat apply.ts:237, dsh-client-ui-plan index.ts:79) solve
    // this by pre-binding closures over ctx and passing them down through
    // inject — a route a third-party slot owner does not have, because inject is
    // exactly what feeds our own props. One module slot, written once in apply,
    // is the smallest bridge that keeps the click-time ctx read explicit.
    let moduleCtx = null;

    const EXTRACT_POS_KEY = 'dsh-qdrant.extractPos'; // sessionId -> extracted message count
    const EXTRACT_SEGMENT_MAX = 48000;               // chars per summarize call
    // Byte budget for one mergePoints call. The Host half rejects inputs above
    // EXTRACT_HOST_MAX_BYTES (200 000), so batches are packed well below that;
    // a single point is never split across batches.
    const MERGE_BATCH_BYTES = 120000;
    // Points per Qdrant upsert. Embedding is per point (unavoidable), but the
    // PUT body takes an array, so batching turns 20 round-trips into a few.
    const EXTRACT_WRITE_BATCH = 10;
    // One extracted point is one retrievable memory: a model line longer than
    // this is prose that slipped through the prompt, not a memory.
    const EXTRACT_POINT_MAX_CHARS = 500;
    const EXTRACT_TIMEOUT_MS = 75000;                // client backstop; the Host deadline is 60s
    // The Host half refuses an input larger than this (UTF-8 bytes). The client
    // chunks at 48 000 CHARACTERS, so one Chinese-heavy chunk stays far below
    // it, but a single message is never split (see segmentExtractText) and can
    // exceed the limit on its own -- checked up front so the user gets a
    // readable reason instead of a Host-side rejection after a long wait.
    const EXTRACT_HOST_MAX_BYTES = 200000;
    // How long the transient extraction toast stays on screen before it
    // dismisses itself (see extractToast / the auto-dismiss effect). 6s covers
    // one comfortable read of a single line ("Wrote N points"), long enough to
    // register and short enough that it never becomes furniture over the sky.
    // An error gets a little longer: its copy is a sentence, not a fragment.
    //
    // A run that LEFT FAILED POINTS does not auto-dismiss at all. That toast is
    // the only way back to those points: the extraction position has already
    // advanced (an ok>0 run moves it), so re-clicking Extract answers "nothing
    // new" and the failure list plus its retry link would be gone for good.
    // Todo-style information may be dismissed by the user or by any other
    // action, never by a timer.
    const EXTRACT_TOAST_MS = 6000;
    const EXTRACT_TOAST_ERROR_MS = 10000;
    const MESSAGE_EXTRACT_TOAST_MS = 5000;
    // Role labels are model-facing text, not UI copy: they ride the prompt as
    // written, so they stay out of the locale dictionaries (the reply language
    // follows the session, not the client language).
    const EXTRACT_ROLE_USER = '[用户] ';
    const EXTRACT_ROLE_ASSISTANT = '[助手] ';
    // Zero-RPC fallback prompt (design D1): the same intent the Host service
    // sends, so a user without the Host half can paste both blocks into the
    // chat and still get usable points.
    const EXTRACT_PROMPT = '请阅读下面的会话文本，提炼出值得长期记住的信息要点。'
      + '每条要点一行，脱离对话上下文也能独立理解；只输出要点，不要解释。';
    // Fixed UUIDv5 namespace for point ids. The bytes are arbitrary but must
    // NEVER change: a new namespace re-mints every id and silently breaks the
    // idempotency promise (same content -> same point).
    const EXTRACT_ID_NAMESPACE = [
      0x1d, 0x9e, 0x4b, 0x27, 0x6c, 0x11, 0x4a, 0x8f,
      0xb2, 0x0d, 0x3c, 0x51, 0x7e, 0x94, 0x2a, 0x63,
    ];

    // {name} interpolation for the extraction copy. The locale service is used
    // with bare keys everywhere else in this file; keeping that contract and
    // formatting here avoids a dependency on t()'s optional vars argument.
    function xt(t, key, vars) {
      let text = t(key);
      const names = Object.keys(vars || {});
      for (let i = 0; i < names.length; i++) {
        text = text.split('{' + names[i] + '}').join(String(vars[names[i]]));
      }
      return text;
    }

    // The record is `{ count, head }`: the message count AND the fingerprint of
    // the last extracted message. Count alone is not enough — deleting or
    // inserting a message in the middle keeps the count usable while every
    // later index shifts, so "from = count" would silently skip a message that
    // was never extracted (BUGLIST B40).
    function extractPosFingerprint(messages, index) {
      if (index < 0 || index >= messages.length) return '';
      const m = messages[index];
      // Whitespace-folded prefix: short enough to stay stable across a re-render
      // of the same text, long enough to notice a different message.
      return (m.role + '|' + m.text).replace(/\s+/g, ' ').trim().slice(0, 80);
    }

    function readExtractPos() {
      try {
        const raw = window.localStorage.getItem(EXTRACT_POS_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch (e) {
        return {}; // unreadable record == no record: full extraction, never a crash
      }
    }

    // Positions written by a previous version are plain numbers. They are
    // honoured as "count, no fingerprint": the head check then falls back to
    // the count-only behaviour instead of a full re-extraction.
    function readExtractRecord(sessionId) {
      const all = readExtractPos();
      const raw = all[sessionId];
      if (typeof raw === 'number' && Number.isFinite(raw)) return { count: Math.floor(raw), head: '' };
      if (raw && typeof raw === 'object' && typeof raw.count === 'number' && Number.isFinite(raw.count)) {
        return { count: Math.floor(raw.count), head: typeof raw.head === 'string' ? raw.head : '' };
      }
      return null;
    }

    function writeExtractPos(sessionId, count, head) {
      if (!sessionId) return;
      try {
        const all = readExtractPos();
        all[sessionId] = { count: count, head: typeof head === 'string' ? head : '' };
        window.localStorage.setItem(EXTRACT_POS_KEY, JSON.stringify(all));
      } catch (e) {
        // Storage full or disabled: the write itself succeeded, only the
        // incremental shortcut is lost — say nothing, the next run reads all.
      }
    }

    // Resolve the chat target source for one session. Two official consumers do
    // the same walk (ui-chat apply.ts:125, ui-plan index.ts:84): sessions.binding
    // may be undefined, and uiConversation.binding THROWS for an unknown or no
    // longer active session (conversation/assembly.ts:263/265). Both must
    // degrade to "unreadable session" instead of tearing the view down.
    //
    // Subscribing is also what ACTIVATES the target ("the first subscriber
    // activates the target ... for the remaining Session lifetime",
    // assembly.ts:45) — without a subscriber another mounted view can own it and
    // getSnapshot() legitimately returns undefined.
    function sessionChatSource(sessionId) {
      const ctx = moduleCtx;
      if (!ctx || !ctx.sessions || !ctx.uiConversation || !sessionId) return null;
      let binding;
      try { binding = ctx.sessions.binding(sessionId); } catch (e) { return null; }
      if (binding === undefined || binding === null) return null;
      try { return ctx.uiConversation.binding(binding).target('chat'); } catch (e) { return null; }
    }

    // User / steering messages carry ContentBlock[] (`type: 'text'`), assistant
    // messages carry AssistantBlock[] (`kind: 'text'`). One helper plus the
    // discriminator key keeps both shapes honest without duplicating the walk.
    function textOfBlocks(blocks, key) {
      if (!Array.isArray(blocks)) return '';
      const parts = [];
      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];
        if (block && block[key] === 'text' && typeof block.text === 'string') {
          const text = block.text.trim();
          if (text !== '') parts.push(text);
        }
      }
      return parts.join('\n');
    }

    function messageTextFor(node) {
      if (!node) return '';
      if (node.kind === 'user' || node.kind === 'steering') return textOfBlocks(node.content, 'type');
      if (node.kind === 'assistant') return textOfBlocks(node.blocks, 'kind');
      return '';
    }

    function sessionNodesOf(snapshot) {
      if (!snapshot || !snapshot.legacy || !Array.isArray(snapshot.legacy.nodes)) return null;
      return snapshot.legacy.nodes;
    }

    // Durable text of ONE message (openspec nebula-message-extract 1.1),
    // read through the same chat snapshot the session extraction uses — the
    // legacy timeline nodes carry `messageId` on user / steering and on
    // assistant final nodes, and `messageTextFor` already excludes
    // reasoning / tool / image blocks by construction. Returns null when the
    // message is not (or not yet) a settled text-bearing turn.
    function collectMessageText(sessionId, messageId) {
      if (!sessionId || messageId === undefined || messageId === null) return null;
      const source = sessionChatSource(sessionId);
      if (source === null) return null;
      let snapshot;
      try { snapshot = source.getSnapshot(); } catch (e) { return null; }
      const nodes = sessionNodesOf(snapshot);
      if (nodes === null) return null;
      const parts = [];
      let role = null;
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (!node || node.messageId !== messageId) continue;
        const text = messageTextFor(node);
        if (text === '') continue;
        if (role === null) role = node.kind === 'assistant' ? 'assistant' : 'user';
        parts.push(text);
      }
      if (parts.length === 0) return null;
      return { role: role, text: parts.join('\n') };
    }

    // Split one message into embedding-sized chunks (openspec
    // nebula-message-extract 1.2). Greedy window scan with a fixed preference
    // order: last blank line → last newline → last sentence end (closing
    // brackets/quotes ride along) → last comma-class break → hard cut, never
    // through a surrogate pair. Deterministic by construction — the same
    // text always yields the same chunks, which is what keeps re-extracts
    // idempotent (point ids hash the chunk text).
    const MESSAGE_CHUNK_MAX_CHARS = 2000;
    function splitMessageChunks(text) {
      const src = typeof text === 'string' ? text.trim() : '';
      if (src === '') return [];
      const limit = MESSAGE_CHUNK_MAX_CHARS;
      const out = [];
      let start = 0;
      const n = src.length;
      while (start < n) {
        const end = Math.min(start + limit, n);
        if (end >= n) {
          const tail = src.slice(start).trim();
          if (tail !== '') out.push(tail);
          break;
        }
        const win = src.slice(start, end);
        let cut = -1;
        let m;
        const paraRe = /\n[ \t]*\r?\n/g;
        while ((m = paraRe.exec(win)) !== null) {
          if (m.index > 0) cut = start + paraRe.lastIndex;
        }
        if (cut < 0) {
          const nl = win.lastIndexOf('\n');
          if (nl > 0) cut = start + nl + 1;
        }
        if (cut < 0) {
          for (let i = win.length - 1; i >= 0; i--) {
            if ('。！？!?…'.indexOf(win[i]) >= 0) {
              let e = i + 1;
              while (e < win.length && '"\'’”』」）】〉》]'.indexOf(win[e]) >= 0) e++;
              cut = start + e;
              break;
            }
          }
        }
        if (cut < 0) {
          for (let i = win.length - 1; i >= 0; i--) {
            if ('，、；,;'.indexOf(win[i]) >= 0) { cut = start + i + 1; break; }
          }
        }
        if (cut < 0 || cut <= start || cut > end) cut = end;
        if (cut < n) {
          const a = src.charCodeAt(cut - 1), b = src.charCodeAt(cut);
          if (a >= 0xD800 && a <= 0xDBFF && b >= 0xDC00 && b <= 0xDFFF) cut -= 1;
        }
        if (cut <= start) cut = Math.min(start + 1, n);
        const chunk = src.slice(start, cut).trim();
        if (chunk !== '') out.push(chunk);
        start = cut;
      }
      return out;
    }

    // Session message count as the extract flow defines it: text-bearing user /
    // assistant turns only. Using that unit (instead of raw node count) keeps the
    // stored position stable when a turn adds reasoning or tool nodes.
    //
    // Returns null (unknown) when there is no snapshot to read yet — a target
    // that has not been activated has none, and calling that "0 messages" would
    // grey out the button with no explanation. Only a readable empty session
    // reports 0.
    function countSessionMessages(snapshot) {
      const nodes = sessionNodesOf(snapshot);
      if (nodes === null) return null;
      let count = 0;
      for (let i = 0; i < nodes.length; i++) {
        if (messageTextFor(nodes[i]) !== '') count++;
      }
      return count;
    }

    // Collect from a recorded position on. A record that no longer fits (session
    // shorter than the record, or garbage) falls back to a full read: reporting
    // "nothing new" because the count moved the wrong way would silently strand
    // the user's content.
    //
    // `record` is `{count, head}` (see readExtractRecord). The head fingerprint
    // is what makes the position robust against an edit in the middle of the
    // conversation: when the message that used to sit right before the new
    // range is not the one recorded, the count is meaningless and the read
    // falls back to the full history (re-extraction is idempotent per point).
    function collectSessionText(sessionId, record) {
      const source = sessionChatSource(sessionId);
      if (source === null) return null;
      let snapshot;
      try { snapshot = source.getSnapshot(); } catch (e) { return null; }
      const nodes = sessionNodesOf(snapshot);
      if (nodes === null) return null;
      const messages = [];
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const text = messageTextFor(node);
        if (text === '') continue;
        messages.push({ role: node.kind === 'assistant' ? 'assistant' : 'user', text: text });
      }
      const total = messages.length;
      let start = 0;
      if (record !== null && record !== undefined) {
        const prev = Number.isFinite(record.count) ? Math.floor(record.count) : -1;
        if (prev >= 0 && prev <= total) {
          const head = typeof record.head === 'string' ? record.head : '';
          // No fingerprint recorded (legacy number): keep the old count-only rule.
          if (head === '' || prev === 0 || extractPosFingerprint(messages, prev - 1) === head) start = prev;
        }
      }
      return {
        total: total,
        from: start,
        messages: messages.slice(start),
        // Fingerprint of the last message this read covers — what the position
        // record has to carry so the NEXT run can verify the join point.
        head: extractPosFingerprint(messages, total - 1),
      };
    }

    function formatExtractLine(message) {
      return (message.role === 'assistant' ? EXTRACT_ROLE_ASSISTANT : EXTRACT_ROLE_USER) + message.text;
    }

    function formatExtractText(messages) {
      const lines = [];
      for (let i = 0; i < messages.length; i++) lines.push(formatExtractLine(messages[i]));
      return lines.join('\n');
    }

    // Split at message boundaries so a segment never starts mid-message: the
    // model has to see whole turns, no matter how long the session is. A single
    // message longer than the budget cannot be split without cutting text, so it
    // gets an oversized segment of its own — silently dropping the head is the
    // one thing the spec forbids.
    function segmentExtractText(messages) {
      const segments = [];
      let current = [];
      let size = 0;
      for (let i = 0; i < messages.length; i++) {
        const line = formatExtractLine(messages[i]);
        if (current.length > 0 && size + line.length + 1 > EXTRACT_SEGMENT_MAX) {
          segments.push(current.join('\n'));
          current = [];
          size = 0;
        }
        current.push(line);
        size += line.length + 1;
      }
      if (current.length > 0) segments.push(current.join('\n'));
      return segments;
    }

    // The Host returns one point per line as plain text (not JSON): keep the
    // transport dumb and strip list markers here, so a model that answers
    // "1. xxx" or "- xxx" still yields clean payload content.
    function parsePoints(text) {
      const lines = String(text == null ? '' : text).split('\n');
      const points = [];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].replace(/^\s*(?:[-*•]|\d+[.)、])\s*/, '').trim();
        if (line !== '') points.push(line);
      }
      return points;
    }

    // Full-width -> half-width and whitespace folding: the client-side dedupe
    // only fires when mergePoints is unavailable, and it must never merge two
    // genuinely different points, so it compares aggressively normalized text.
    function normalizePoint(text) {
      return String(text)
        .replace(/[\uff01-\uff5e]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
        .replace(/\u3000/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
    }

    function dedupePoints(points) {
      const seen = new Set();
      const out = [];
      for (let i = 0; i < points.length; i++) {
        const key = normalizePoint(points[i]);
        if (key === '' || seen.has(key)) continue;
        seen.add(key);
        let text = points[i];
        // A runaway line is not a "point": trim it to one sentence-sized chunk
        // so a single paragraph of model prose cannot occupy a whole slot.
        if (text.length > EXTRACT_POINT_MAX_CHARS) text = text.slice(0, EXTRACT_POINT_MAX_CHARS).trim();
        if (text === '') continue;
        out.push(text);
      }
      return out;
    }

    // Exact (trimmed) dedupe before any model call: identical lines buy nothing
    // from the merge prompt, so they are dropped before the bytes are counted.
    function exactUniquePoints(points) {
      const seen = new Set();
      const out = [];
      for (let i = 0; i < points.length; i++) {
        const text = String(points[i]).trim();
        if (text === '' || seen.has(text)) continue;
        seen.add(text);
        out.push(text);
      }
      return out;
    }

    // Pack points, in order, into groups whose '\n'-joined UTF-8 size stays
    // under MERGE_BATCH_BYTES. A point is never cut in half; a single point
    // larger than the budget keeps a group of its own.
    function packMergeBatches(points) {
      const groups = [];
      let current = [];
      let bytes = 0;
      for (let i = 0; i < points.length; i++) {
        const line = String(points[i]);
        if (line.trim() === '') continue;
        let size = utf8Bytes(line).length + (current.length > 0 ? 1 : 0);
        if (current.length > 0 && bytes + size > MERGE_BATCH_BYTES) {
          groups.push({ text: current.join('\n'), points: current });
          current = [];
          bytes = 0;
          size = utf8Bytes(line).length;
        }
        current.push(line);
        bytes += size;
      }
      if (current.length > 0) groups.push({ text: current.join('\n'), points: current });
      return groups;
    }

    // One merge call for one batch. Returns null when the Host half cannot merge
    // at all (method missing / not reachable): the caller then keeps the batch's
    // own points. A real model error is rethrown (BUGLIST B40).
    async function mergePointsBatch(remote, sessionId, batch) {
      if (typeof remote.mergePoints !== 'function') return null;
      try {
        const answer = unwrapRemote(await remoteCall(() => remote.mergePoints(sessionId, batch.text)));
        return parsePoints(answer);
      } catch (e) {
        if (!isNoRemote(e)) throw e;
        return null;
      }
    }

    // Map-reduce over the batches: merge each group on its own, pack the answers
    // again, and repeat until one group is left -- that last call is the
    // authoritative merge. An empty answer is authoritative for its own group
    // (it contributes nothing) without discarding the other groups.
    async function mergePointsByBatches(remote, sessionId, candidates) {
      if (typeof remote.mergePoints !== 'function') return dedupePoints(candidates);
      let points = exactUniquePoints(candidates);
      // A pass that does not shrink the input bytes is not converging (e.g.
      // every group fell back to the client dedupe): stop instead of looping.
      for (let pass = 0; pass < 8; pass++) {
        if (points.length === 0) return [];
        const batches = packMergeBatches(points);
        if (batches.length <= 1) {
          if (batches.length === 0) return [];
          const single = await mergePointsBatch(remote, sessionId, batches[0]);
          return dedupePoints(single !== null ? single : batches[0].points);
        }
        const beforeBytes = points.reduce((n, p) => n + utf8Bytes(p).length, 0);
        const next = [];
        for (let i = 0; i < batches.length; i++) {
          const merged = await mergePointsBatch(remote, sessionId, batches[i]);
          const list = merged !== null ? merged : dedupePoints(batches[i].points);
          for (let j = 0; j < list.length; j++) next.push(list[j]);
        }
        points = exactUniquePoints(next);
        if (points.length === 0) break;
        if (points.reduce((n, p) => n + utf8Bytes(p).length, 0) >= beforeBytes) break;
      }
      return dedupePoints(points);
    }

    function utf8Bytes(text) {
      const bytes = [];
      for (const ch of text) {
        const cp = ch.codePointAt(0);
        if (cp < 0x80) bytes.push(cp);
        else if (cp < 0x800) bytes.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
        else if (cp < 0x10000) bytes.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
        else bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
      }
      return new Uint8Array(bytes);
    }

    // Deterministic point id (design D3): UUIDv5 over "session-extract:<content>"
    // with a fixed namespace, so repeated extraction of unchanged points upserts
    // the same ids instead of appending duplicates. crypto.subtle is async and
    // already available in this webview; the id must be a UUID string because
    // Qdrant only accepts UUIDs or integers.
    async function extractPointId(content) {
      const subtle = (typeof crypto !== 'undefined' && crypto && crypto.subtle) ? crypto.subtle : null;
      if (!subtle) throw new Error('当前环境不支持 crypto.subtle，无法生成稳定点 id');
      const namespace = new Uint8Array(EXTRACT_ID_NAMESPACE);
      const body = utf8Bytes('session-extract:' + content);
      const data = new Uint8Array(namespace.length + body.length);
      data.set(namespace, 0);
      data.set(body, namespace.length);
      const digest = new Uint8Array(await subtle.digest('SHA-1', data));
      const bytes = digest.slice(0, 16);
      bytes[6] = (bytes[6] & 0x0f) | 0x50; // version 5
      bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 4122 variant
      let hex = '';
      for (let i = 0; i < bytes.length; i++) hex += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
      return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16)
        + '-' + hex.slice(16, 20) + '-' + hex.slice(20, 32);
    }

    // --------------------------------------- message extract (single message)
    // openspec nebula-message-extract: the action-row icon on a settled
    // user / assistant message embeds THAT message verbatim into the
    // collection selected in the nebula view. No Host summarizer, no model
    // round-trip: the text IS the point (chunked at MESSAGE_CHUNK_MAX_CHARS
    // when longer). State lives at module level because the button sits
    // inside the chat virtualization (it unmounts on scroll) while the
    // progress card sits in the app-level shell.overlay — and a run started
    // in one chat window must grey the buttons in all of them.
    const msgExtractSubs = new Set();
    let msgExtractState = { task: null, wizardOpen: false }; // task: one run, see runMessageExtract
    let msgExtractSeq = 0;
    let msgExtractToastTimer = null;
    function msgExtractNotify() {
      msgExtractSubs.forEach((fn) => { try { fn(); } catch (e) { /* a stale view must not break the run */ } });
    }
    function setMsgExtractState(next) {
      msgExtractState = next;
      if (msgExtractToastTimer !== null) { clearTimeout(msgExtractToastTimer); msgExtractToastTimer = null; }
      if (next.task !== null && next.task.phase === 'success') {
        // Success auto-dismisses with the same lifetime as the extract toast;
        // an error card stays until the user closes it or a new run starts.
        const seq = next.task.seq;
        msgExtractToastTimer = setTimeout(() => {
          msgExtractToastTimer = null;
          if (msgExtractState.task !== null && msgExtractState.task.seq === seq
            && msgExtractState.task.phase === 'success') {
            msgExtractState = { task: null, wizardOpen: msgExtractState.wizardOpen };
            msgExtractNotify();
          }
        }, MESSAGE_EXTRACT_TOAST_MS);
      }
      msgExtractNotify();
    }
    // Collections with a fresh message-extract write that the nebula sky has
    // not reflected yet. Consumed by NebulaView on mount / selection change —
    // the view can be unmounted (or showing another session) while the write
    // happens, so the event alone cannot reach it.
    const nebulaStale = new Set();
    function markNebulaStale(baseUrl, name) {
      if (typeof baseUrl === 'string' && typeof name === 'string' && name !== '') {
        nebulaStale.add(baseUrl + '|' + name);
      }
    }
    async function runMessageExtract(sessionId, messageId) {
      const config = readConfig();
      if (!isConfigured(config)) return;
      const names = Array.isArray(config.nebulaCollections) ? config.nebulaCollections : [];
      const collection = typeof names[0] === 'string' ? names[0] : '';
      if (collection === '') return;
      if (msgExtractState.task !== null && msgExtractState.task.phase === 'running') return;
      const snapshot = collectMessageText(sessionId, messageId);
      if (snapshot === null || snapshot.text.trim() === '') return;
      if (config.embUrl.trim() === '' || config.embModel.trim() === '') {
        // Same onboarding path as every other embedding entry point. The
        // click-time context is module level, so the wizard opens in the
        // app-level overlay — a chat row may be unmounted by the time the
        // user clicks (virtualization) and can carry no wizard anyway.
        setMsgExtractState({ task: null, wizardOpen: true });
        return;
      }
      const chunks = splitMessageChunks(snapshot.text);
      if (chunks.length === 0) return;
      const run = {
        seq: ++msgExtractSeq,
        sessionId: sessionId,
        messageId: messageId,
        baseUrl: config.baseUrl,
        collection: collection,
        role: snapshot.role,
        phase: 'running', done: 0, total: chunks.length, error: null,
      };
      setMsgExtractState({ task: run, wizardOpen: false });
      const timestamp = new Date().toISOString();
      const broadcast = (delta) => {
        // Written points reach every surface exactly like a session-extract
        // write does: sidebar counts (dirty + event) and the nebula sky
        // (stale mark, consumed after loading or on the next write event).
        if (delta <= 0) return;
        markCountsDirty(run.baseUrl, run.collection);
        markNebulaStale(run.baseUrl, run.collection);
        notifyDataChanged({
          kind: 'points-written', collections: [run.collection],
          baseUrl: run.baseUrl, delta: delta,
        });
      };
      let pending = [];
      let done = 0;
      const flush = async () => {
        if (pending.length === 0) return;
        const batch = pending;
        pending = [];
        await apiPut(config, '/collections/' + encodeURIComponent(run.collection) + '/points?wait=true', { points: batch });
        done += batch.length;
        if (msgExtractState.task !== null && msgExtractState.task.seq === run.seq) {
          setMsgExtractState({ task: Object.assign({}, run, { done: done }), wizardOpen: false });
        }
      };
      try {
        for (let i = 0; i < chunks.length; i++) {
          const chunk = chunks[i];
          const vector = await embedText(config, chunk);
          pending.push({
            id: await extractPointId(chunk),
            vector: vector,
            payload: {
              content: chunk,
              source: 'message-extract',
              role: run.role,
              sessionId: run.sessionId,
              messageId: String(run.messageId),
              chunkIndex: i + 1,
              chunkCount: chunks.length,
              timestamp: timestamp,
            },
          });
          if (pending.length >= EXTRACT_WRITE_BATCH) await flush();
        }
        await flush();
        broadcast(done);
        setMsgExtractState({ task: Object.assign({}, run, { phase: 'success', done: done }), wizardOpen: false });
      } catch (e) {
        // Deliver what already finished before reporting the failure — the
        // failure must not throw away points the earlier batches embedded.
        try { await flush(); } catch (flushError) { /* the primary error is the one reported */ }
        broadcast(done);
        const message = (e && e.message) || String(e);
        setMsgExtractState({
          task: Object.assign({}, run, { phase: 'error', done: done, error: wrapNetError(e).message || message }),
          wizardOpen: false,
        });
      }
    }

    // Action-row icon (user + assistant rows). Session-scope list slots; the
    // owner contributes { messageId }, inject contributes { sessionId }.
    // Renders nothing for rows without durable text (synthetic, empty, or
    // still streaming). The config store event keeps the disabled reasons
    // current while the row stays mounted.
    function QdrantMessageExtractAction({ sessionId, messageId, t }) {
      const [cfgTick, setCfgTick] = React.useState(0);
      React.useEffect(() => {
        const refresh = () => setCfgTick((v) => v + 1);
        window.addEventListener(STORE_KEY, refresh);
        return () => window.removeEventListener(STORE_KEY, refresh);
      }, []);
      const [, forceTaskTick] = React.useReducer((v) => v + 1, 0);
      React.useEffect(() => {
        msgExtractSubs.add(forceTaskTick);
        return () => { msgExtractSubs.delete(forceTaskTick); };
      }, []);
      if (sessionId === undefined || sessionId === null || sessionId === ''
        || messageId === undefined || messageId === null) return null;
      const config = readConfig();
      const snapshot = collectMessageText(sessionId, messageId);
      if (snapshot === null || snapshot.text.trim() === '') return null;
      const names = Array.isArray(config.nebulaCollections) ? config.nebulaCollections : [];
      const collection = typeof names[0] === 'string' ? names[0] : '';
      const running = msgExtractState.task !== null && msgExtractState.task.phase === 'running';
      const disabledReason = !isConfigured(config) ? t('msgExtractNoConnection')
        : collection === '' ? t('msgExtractNoCollection')
        : running ? t('msgExtractRunning') : null;
      const ariaLabel = disabledReason !== null
        ? t('msgExtractAriaDisabled').replace('{reason}', disabledReason)
        : t('msgExtractLabel');
      return h('button', {
        type: 'button',
        className: 'dshq-msg-extract',
        'aria-disabled': disabledReason !== null ? true : undefined,
        title: disabledReason !== null ? disabledReason : t('msgExtractLabel'),
        'aria-label': ariaLabel,
        'aria-busy': running || undefined,
        'data-action-ongoing': running || undefined,
        onClick: () => {
          if (disabledReason !== null) return;
          runMessageExtract(sessionId, messageId);
        },
      }, h(QdrantIcon, { size: 16 }));
    }

    // Progress / result card in the app-level floating layer (shell.overlay):
    // visible on every screen, unaffected by chat virtualization, click-
    // through everywhere except the card itself. The embedding wizard reuses
    // the same EmbOnboard the nebula and detail views mount.
    // The overlay layer spans the whole window (sidebar + conversation + right
    // bar), so 50% of it is not the middle of the conversation. Measure the
    // centre column against the overlay layer; the chat scroll area is a
    // fallback when the column has no rendered content yet.
    function measureMessageExtractCenter(root) {
      if (!root || typeof document === 'undefined' || typeof document.querySelector !== 'function') return null;
      const rightbar = document.querySelector('[data-rightbar-col]');
      const col = (rightbar && rightbar.previousElementSibling)
        || document.querySelector('[data-conversation-scroll]') || root;
      if (!col || typeof col.getBoundingClientRect !== 'function') return null;
      const cr = col.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      if (!(cr.width > 0) || !(cr.height > 0)) return null;
      return { col, left: cr.left - rr.left + cr.width / 2, top: cr.top - rr.top + cr.height / 2 };
    }

    function QdrantMessageExtractOverlay({ t }) {
      const [state, setState] = React.useState(() => msgExtractState);
      const rootRef = React.useRef(null);
      const [cardPos, setCardPos] = React.useState(null);
      const hasCard = state.task !== null && !state.wizardOpen;
      React.useEffect(() => {
        const onStore = () => setState(msgExtractState);
        msgExtractSubs.add(onStore);
        setState(msgExtractState);
        return () => { msgExtractSubs.delete(onStore); };
      }, []);
      React.useEffect(() => {
        if (!hasCard) { setCardPos(null); return undefined; }
        let observed = null;
        const update = () => {
          const m = measureMessageExtractCenter(rootRef.current);
          if (!m) return;
          observed = m.col;
          const next = { left: m.left, top: m.top };
          setCardPos((prev) => (prev && Math.abs(prev.left - next.left) < 0.5 && Math.abs(prev.top - next.top) < 0.5 ? prev : next));
        };
        update();
        window.addEventListener('resize', update);
        let ro = null;
        if (typeof ResizeObserver !== 'undefined') {
          ro = new ResizeObserver(update);
          if (rootRef.current) ro.observe(rootRef.current);
          if (observed) ro.observe(observed);
        }
        return () => {
          window.removeEventListener('resize', update);
          if (ro) ro.disconnect();
        };
      }, [hasCard]);
      if (state.wizardOpen) {
        return h('div', {
          style: { position: 'absolute', inset: 0, zIndex: 40 },
        }, h(EmbOnboard, { t, onDone: () => setMsgExtractState({ task: msgExtractState.task, wizardOpen: false }) }));
      }
      const task = state.task;
      if (task === null) return null;
      const color = task.phase === 'error' ? '#d0453c'
        : task.phase === 'success' ? 'var(--dsw-alias-state-success-primary)'
        : 'var(--dsw-alias-label-primary)';
      const text = task.phase === 'running'
        ? t('msgExtractProgressTitle').replace('{collection}', task.collection)
        : task.phase === 'success'
          ? t('msgExtractSuccess').replace('{collection}', task.collection).replace('{count}', String(task.done))
          : t('msgExtractFailure').replace('{message}', task.error || '');
      const sub = task.phase === 'running'
        ? task.done + ' / ' + task.total
        : task.phase === 'error'
          ? t('msgExtractPartial').replace('{count}', String(task.done)).replace('{total}', String(task.total))
          : null;
      return h('div', { ref: rootRef, style: { position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 40 } },
        h('div', {
          className: 'dshq-msg-extract-card',
          role: 'status',
          style: {
            position: 'absolute',
            left: cardPos ? cardPos.left : '50%',
            top: cardPos ? cardPos.top : '50%',
            transform: 'translate(-50%, -50%)', maxWidth: 'min(440px, calc(100vw - 48px))',
            maxHeight: 'min(60vh, 320px)', overflowY: 'auto',
            display: 'flex', alignItems: 'flex-start', gap: 12,
            padding: '14px 16px', boxSizing: 'border-box',
            background: 'var(--dsw-alias-bg-layer-1)',
            border: '1px solid var(--dsw-alias-border-l3)', borderRadius: 14,
            boxShadow: '0 12px 28px rgba(0,0,0,.18)',
            pointerEvents: 'auto',
          },
        },
          h('div', { style: { flex: '1 1 auto', minWidth: 0, color: color, fontSize: 14.5, lineHeight: '21px', fontWeight: 500, wordBreak: 'break-word', overflowWrap: 'anywhere' } },
            text,
            sub !== null
              ? h('div', { style: { color: 'var(--dsw-alias-label-tertiary)', fontSize: 12.5, lineHeight: '18px', marginTop: 2 } }, sub)
              : null),
          task.phase !== 'running'
            ? h('button', {
              type: 'button',
              className: 'dshq-link',
              style: {
                border: 'none', background: 'transparent', cursor: 'pointer',
                padding: '0 4px', fontSize: 15, lineHeight: 1.2, color: 'var(--dsw-alias-label-tertiary)',
              },
              'aria-label': t('msgExtractDismiss'),
              title: t('msgExtractDismiss'),
              onClick: () => {
                if (msgExtractState.task !== null && msgExtractState.task.seq === task.seq) {
                  setMsgExtractState({ task: null, wizardOpen: msgExtractState.wizardOpen });
                }
              },
            }, '✕')
            : null));
    }

    // The Host contribution answers through the Remote envelope
    // {ok:true,value} | {ok:false,error}. Every step of that access is optional
    // at runtime: a build without the Host half, a failed mount, or a namespace
    // that never registered all land on the same "not available" result instead
    // of a TypeError in the click handler.
    function extractRemote() {
      const ctx = moduleCtx;
      const conn = ctx ? ctx.connection : null;
      const rpc = conn ? conn.rpc : null;
      if (!rpc || typeof rpc.call !== 'function') return null;
      // The Host half answers under the namespace 'qdrantExtract'. The Gateway
      // addresses a Remote method as '<namespace>/<method>' and carries the
      // arguments as ONE named 'args' object -- exactly what the generated
      // Remote client sends (dsh-api-gateway/src/client/index.ts:452-458).
      //
      // Why not ctx.remote.qdrantExtract: that namespace is a BUILD artifact
      // (dsh-api-remotes ships one generated descriptor per official plugin),
      // and this bundle is installed at runtime, so no descriptor exists and
      // the lookup returns undefined. Connection RPC needs none of that.
      const call = async (method, args) => {
        try {
          return await rpc.call('/api', 'qdrantExtract/' + method, { args });
        } catch (error) {
          // A 404 means the Gateway does not claim the endpoint: the Host half
          // is absent or failed to assemble. That is the very situation the
          // manual fallback exists for, so it wears the same marker.
          const message = (error && error.message) || String(error);
          if (/HTTP 404/.test(message)) throw new Error('EXTRACT_NO_REMOTE');
          throw error;
        }
      };
      return {
        route: (sessionId) => call('route', { sessionId }),
        summarize: (sessionId, text) => call('summarize', { sessionId, text }),
        mergePoints: (sessionId, candidates) => call('mergePoints', { sessionId, candidates }),
      };
    }

    function unwrapRemote(answer) {
      if (!answer || typeof answer !== 'object') throw new Error('提炼服务没有返回结果');
      if (answer.ok === true) {
        const value = answer.value;
        if (typeof value !== 'string') throw new Error('提炼服务返回格式异常');
        return value;
      }
      const failure = answer.error;
      const code = failure && typeof failure.code === 'string' ? failure.code : '';
      const message = failure && (failure.message || failure.code);
      // A coded RemoteError is the Host telling us exactly what went wrong
      // (`qdrant-extract/no-route`, `/model-failed`, `/call-timeout`, ...).
      // Only the two "the Host half is not usable at all" codes downgrade to
      // the manual fallback; everything else is a real, explainable failure
      // and must reach the user as its own message.
      if (code === 'qdrant-extract/unavailable') throw new Error('EXTRACT_NO_REMOTE');
      if (code !== '' && /^qdrant-extract\//.test(code)) {
        throw new Error(message ? String(message) : code);
      }
      // The Gateway answers a claimed-but-broken endpoint with HTTP 200 and an
      // {ok:false} envelope, so "the Host half is not usable" can arrive here
      // as well as as a thrown 404. Both mean the same thing to the caller:
      // hand over the manual material instead of showing an English gateway
      // code. `服务装配失败` is our own assembly guard (index.js requireAssembly).
      const text = message ? String(message) : '';
      if (/HTTP 404|not found|unknown endpoint|no active Remote method|invocation-unavailable|服务装配失败/.test(text)) {
        throw new Error('EXTRACT_NO_REMOTE');
      }
      throw new Error(text || '提炼服务调用失败');
    }

    function withExtractTimeout(promise, label) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          const e = new Error(label + '超时（' + Math.round(EXTRACT_TIMEOUT_MS / 1000) + ' 秒）：模型服务未响应');
          e.name = 'TimeoutError';
          reject(e);
        }, EXTRACT_TIMEOUT_MS);
        promise.then(
          (value) => { clearTimeout(timer); resolve(value); },
          (error) => { clearTimeout(timer); reject(error); });
      });
    }

    function remoteCall(run) {
      return withExtractTimeout(new Promise((resolve) => { resolve(run()); }), '提炼');
    }

    // "The Host half is not usable" is one specific outcome, carried as a
    // sentinel message from the three places that can discover it: a missing
    // RPC service, a coded `unavailable`, and the gateway's own not-found
    // phrasing. Everything else that can come back from a Remote call is a
    // real failure the user deserves to see.
    function isNoRemote(error) {
      const text = (error && error.message) || String(error);
      return text === 'EXTRACT_NO_REMOTE' || /EXTRACT_NO_REMOTE/.test(text);
    }

    // Confirmation dialog for session extraction: the same floating-window
    // language as NebulaOnboard / EmbOnboard (token colors, brand-red primary
    // action), because a second modal style would read as a different product.
    // The points are shown verbatim — the dialog IS the consent gate, so nothing
    // is summarized or truncated here.
    function ExtractDialog({ t, data, progress, onConfirm, onCancel }) {
      const busy = progress !== null;
      // Esc dismisses, but never mid-write: a half-flushed batch must not be
      // abandoned by a stray keystroke. role/aria-modal tell assistive tech
      // this is a modal rather than a floating box (BUGLIST B40).
      React.useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape' && progress === null) onCancel(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [progress, onCancel]);
      const win = {
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
        width: 520, maxWidth: '92%', maxHeight: '84%', boxSizing: 'border-box',
        display: 'flex', flexDirection: 'column',
        background: 'var(--dsw-alias-bg-layer-1)',
        border: '1px solid var(--dsw-alias-border-l3)', borderRadius: 12,
        boxShadow: '0 12px 40px rgba(0,0,0,0.35)',
        padding: '18px 20px 14px', zIndex: 8,
      };
      const scopeText = data.from === 0
        ? xt(t, 'extractDialogRangeFull', { n: data.total })
        : xt(t, 'extractDialogRangeInc', { m: data.newCount, n: data.total });
      return h('div', {
        style: {
          position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
          background: 'radial-gradient(ellipse at 50% 45%, rgba(220,36,76,0.10), rgba(0,0,0,0) 70%)',
          display: 'flex', zIndex: 7,
        },
      },
        h('div', {
          style: win,
          role: 'dialog', 'aria-modal': 'true', 'aria-label': t('extractDialogTitle'),
        },
          h('div', { style: { fontSize: 11.5, fontWeight: 600, color: BRAND, letterSpacing: 0.4 } }, 'QDRANT'),
          h('div', { style: { fontSize: 14, fontWeight: 600, margin: '2px 0 10px', color: 'var(--dsw-alias-label-primary)' } },
            t('extractDialogTitle')),
          h('div', { style: muted }, xt(t, 'extractDialogTarget', { name: data.collection })),
          h('div', { style: Object.assign({}, muted, { marginTop: 2 }) }, scopeText),
          h('div', { style: Object.assign({}, muted, { marginTop: 2 }) }, xt(t, 'extractDialogPoints', { n: data.points.length })),
          // The model that actually produced these points. Shown so a user who
          // just switched the dropdown can confirm the switch took effect
          // before accepting the write; absent when the Host half predates the
          // route endpoint (or the read failed), in which case we say nothing
          // rather than guess.
          data.route
            ? h('div', { style: Object.assign({}, muted, { marginTop: 2 }) },
              xt(t, 'extractDialogModel', { name: data.route }))
            : null,
          h('div', {
            style: Object.assign({}, cardStyle, { marginTop: 10, maxHeight: 320, overflowY: 'auto', minHeight: 0, flex: 1 }),
          },
            data.points.map((point, i) => h('div', {
              key: i,
              style: { fontSize: 12.5, lineHeight: '19px', color: 'var(--dsw-alias-label-primary)', marginBottom: i === data.points.length - 1 ? 0 : 8, overflowWrap: 'anywhere' },
            }, (i + 1) + '. ' + point))),
          h('div', { style: Object.assign({}, muted, { marginTop: 8, lineHeight: '17px' }) }, t('extractDialogWarning')),
          busy
            ? h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 } },
              h('span', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } },
                xt(t, 'extractDialogBusy', { n: progress.done, total: progress.total })))
            : null,
          h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 } },
            h('button', {
              className: 'dshq-btn',
              style: Object.assign({}, buttonStyle, { padding: '5px 12px' }),
              disabled: busy,
              onClick: busy ? undefined : onCancel,
            }, t('extractDialogClose')),
            h('button', {
              className: 'dshq-btn',
              style: Object.assign({}, buttonStyle, { padding: '5px 14px', background: BRAND, borderColor: BRAND, color: '#fff' }, busy ? { opacity: 0.6, cursor: 'default' } : null),
              disabled: busy,
              onClick: busy ? undefined : onConfirm,
            }, t('extractDialogConfirm')))));
    }

    // Zero-RPC fallback (design D1): without the Host half there is no model
    // call, so hand the user the exact same material to paste into the chat.
    // This is a path, not an error state: the flow still lets them get points.
    function ExtractFallback({ t, text, prompt, onClose }) {
      const win = {
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
        width: 560, maxWidth: '92%', maxHeight: '84%', boxSizing: 'border-box',
        display: 'flex', flexDirection: 'column',
        background: 'var(--dsw-alias-bg-layer-1)',
        border: '1px solid var(--dsw-alias-border-l3)', borderRadius: 12,
        boxShadow: '0 12px 40px rgba(0,0,0,0.35)',
        padding: '18px 20px 14px', zIndex: 8,
      };
      const scroll = { overflow: 'auto', minHeight: 0, maxHeight: 200, flexShrink: 1 };
      return h('div', {
        style: {
          position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
          background: 'radial-gradient(ellipse at 50% 45%, rgba(220,36,76,0.10), rgba(0,0,0,0) 70%)',
          display: 'flex', zIndex: 7,
        },
      },
        h('div', { style: win },
          h('div', { style: { fontSize: 14, fontWeight: 600, margin: '0 0 6px', color: 'var(--dsw-alias-label-primary)' } },
            t('extractFallbackTitle')),
          h('div', { style: { fontSize: 12.5, lineHeight: '19px', color: 'var(--dsw-alias-label-secondary)' } },
            t('extractFallbackBody')),
          h('div', { style: Object.assign({}, muted, { marginTop: 10 }) }, t('extractFallbackPromptLabel')),
          h('div', { style: scroll }, h(NebulaCopyBlock, { code: prompt, copyLabel: t('onboardCopy'), copiedLabel: t('onboardCopied') })),
          h('div', { style: Object.assign({}, muted, { marginTop: 8 }) }, t('extractFallbackTextLabel')),
          h('div', { style: scroll }, h(NebulaCopyBlock, { code: text, copyLabel: t('onboardCopy'), copiedLabel: t('onboardCopied') })),
          h('div', { style: { display: 'flex', justifyContent: 'flex-end', marginTop: 12 } },
            h('button', {
              className: 'dshq-btn',
              style: Object.assign({}, buttonStyle, { padding: '5px 12px' }),
              onClick: onClose,
            }, t('nebulaClose')))));
    }

    // ------------------------------------------------------ payload filter
    // Text form: `key=value && key2=value2`. Values: true/false → boolean,
    // plain numbers → number, everything else stays a string (Qdrant match).
    function parseFilter(text) {
      const raw = (text ?? '').trim();
      if (raw === '') return null;
      const must = [];
      for (const cond of raw.split('&&')) {
        const idx = cond.indexOf('=');
        if (idx <= 0) throw new Error('过滤条件格式有误：' + cond.trim() + '（应为 字段=值）');
        const key = cond.slice(0, idx).trim();
        let value = cond.slice(idx + 1).trim();
        if (value === 'true') value = true;
        else if (value === 'false') value = false;
        else if (/^-?\d+(\.\d+)?$/.test(value)) value = Number(value);
        must.push({ key, match: { value } });
      }
      return { must };
    }

    async function searchPoints(config, name, vector, filter) {
      const payload = { vector, limit: 20, with_payload: true };
      if (filter) payload.filter = filter;
      const result = await apiPost(config, '/collections/' + encodeURIComponent(name) + '/points/search', payload);
      return result || [];
    }
    // Slash-search result bubble. The search runs inside an input-trigger
    // claim (module level) while the popover is a separate overlay slot
    // component; this store is the only link between them. One bubble at a
    // time, 20 hits at most; it stays until chosen, closed with ×/Escape,
    // superseded by a new search, or retired when the composer unmounts.
    const slashBubbleSubs = new Set();
    let slashBubble = null;
    let slashSearchSeq = 0;
    function setSlashBubble(next) {
      slashBubble = next;
      slashBubbleSubs.forEach((fn) => { try { fn(next); } catch (e) { /* a stale view must not break search */ } });
    }
    function dismissSlashBubble(seq) {
      if (!slashBubble) return;
      if (seq !== undefined && slashBubble.seq !== seq) return;
      setSlashBubble(null);
    }
    // commandUi actions only receive the session, while the composer overlay
    // owns span-aware insertion. The mounted bubble component registers a
    // completer per session so picking Qdrant from the command menu lands
    // `/Qdrant ` at the consumed token's position without replacing the draft.
    const slashCompleters = new Map();
    // The retrieved item is its payload's readable text (`content` for the
    // session-extract collections; the whole payload otherwise). The exact
    // text is what gets quoted, so what lands in the draft is what will send.
    function hitPayloadText(hit) {
      const p = hit && hit.payload;
      if (p === null || p === undefined) return '';
      if (typeof p === 'string') return p;
      if (typeof p === 'object' && typeof p.content === 'string' && p.content.trim()) return p.content;
      try { return JSON.stringify(p); } catch (e) { return ''; }
    }
    function hitScoreText(hit) {
      return hit && Number.isFinite(Number(hit.score)) ? Number(hit.score).toFixed(4) : '?';
    }
    function QdrantSearchBubble({ t, sessionId, inputActions }) {
      const [bubble, setBubble] = React.useState(slashBubble);
      const rootRef = React.useRef(null);
      const mine = bubble && bubble.sessionId === sessionId ? bubble : null;
      const activeSeq = mine ? mine.seq : null;
      const seqRef = React.useRef(null);
      seqRef.current = activeSeq;
      React.useEffect(() => {
        const onStore = (next) => setBubble(next);
        slashBubbleSubs.add(onStore);
        setBubble(slashBubble);
        return () => {
          slashBubbleSubs.delete(onStore);
          // Leaving the session (or the composer) retires the bubble: coming
          // back later must not resurrect a result from another time.
          if (seqRef.current !== null) dismissSlashBubble(seqRef.current);
        };
      }, []);
      // The bubble is a persistent result list: reading elsewhere, typing,
      // scrolling the conversation, or switching windows must not make the
      // hits disappear. Only an explicit Escape closes it globally; choosing
      // a row, the × button, a newer search or leaving the composer also close.
      React.useEffect(() => {
        if (activeSeq === null) return undefined;
        const onKeyDown = (e) => { if (e.key === 'Escape') dismissSlashBubble(activeSeq); };
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
          document.removeEventListener('keydown', onKeyDown, true);
        };
      }, [activeSeq]);
      React.useEffect(() => {
        if (!sessionId || !inputActions || typeof inputActions.captureInsertion !== 'function' || typeof inputActions.insertText !== 'function') return undefined;
        const complete = () => inputActions.insertText('/Qdrant ', inputActions.captureInsertion());
        slashCompleters.set(sessionId, complete);
        return () => {
          if (slashCompleters.get(sessionId) === complete) slashCompleters.delete(sessionId);
        };
      }, [sessionId, inputActions]);
      if (!mine) return null;
      const choose = (hit) => {
        const text = hitPayloadText(hit);
        const idText = hit && hit.id !== undefined && hit.id !== null ? String(hit.id) : '?';
        const quote = text.trim() ? text : ('#' + idText);
        const flat = quote.replace(/\s+/g, ' ').trim();
        const summary = {
          label: t('qdrantBubbleQuoteLabel'),
          title: mine.name + ' · #' + idText,
          detail: t('score') + ': ' + hitScoreText(hit),
          body: flat.length > 160 ? flat.slice(0, 160) + '…' : flat,
        };
        if (!inputActions || typeof inputActions.insertQuote !== 'function') return;
        // false: the editor refused (locked / submitted) — keep the bubble so
        // the user can try again once the composer is editable.
        if (inputActions.insertQuote(quote, summary)) dismissSlashBubble(mine.seq);
      };
      const rows = mine.hits.map((hit, i) => {
        const idText = hit && hit.id !== undefined && hit.id !== null ? String(hit.id) : '?';
        const shortId = idText.length > 14 ? idText.slice(0, 8) + '…' + idText.slice(-4) : idText;
        const text = hitPayloadText(hit);
        return h('button', {
          key: i + ':' + idText,
          type: 'button',
          className: 'dshq-bubble-item',
          onPointerDown: (e) => e.preventDefault(),
          onClick: () => choose(hit),
        },
          h('span', { className: 'dshq-bubble-text' }, text.trim() ? text : ('#' + idText)),
          h('span', { className: 'dshq-bubble-meta' },
            h('span', null, '#' + shortId),
            h('span', null, t('score') + ' ' + hitScoreText(hit))));
      });
      return h('div', {
        ref: rootRef,
        className: 'dshq-bubble',
        role: 'dialog',
        'aria-label': t('qdrantBubbleTitle'),
      },
        h('div', { className: 'dshq-bubble-head' },
          h('span', { className: 'dshq-bubble-title' }, t('qdrantCommandResult').replace('{name}', mine.name)),
          h('button', {
            type: 'button',
            className: 'dshq-bubble-close',
            'aria-label': t('qdrantBubbleClose'),
            title: t('qdrantBubbleClose'),
            onPointerDown: (e) => e.preventDefault(),
            onClick: () => dismissSlashBubble(mine.seq),
          }, '×')),
        rows.length
          ? h('div', { className: 'dshq-bubble-list' }, rows)
          : h('div', { className: 'dshq-bubble-empty' }, t('qdrantCommandNoResults')));
    }
    // commandUi actions only hand over the session; the mounted composer
    // overlay performs the actual span-aware insertion. Without one, fall back
    // to the public draft API so the menu row always does something sensible.
    function completeQdrantSlashCommand(session) {
      const sessionId = session && session.sessionId;
      if (!sessionId) return;
      const complete = slashCompleters.get(sessionId);
      if (complete) {
        complete();
        return;
      }
      try {
        const sessionsService = moduleCtx && typeof moduleCtx.get === 'function' ? moduleCtx.get('sessions') : undefined;
        if (!sessionsService || typeof sessionsService.scope !== 'function') return;
        const scope = sessionsService.scope(sessionId);
        const conversation = scope && typeof scope.get === 'function' ? scope.get('conversation') : undefined;
        const input = conversation && conversation.input && typeof conversation.input.for === 'function' ? conversation.input.for(scope) : undefined;
        if (!input || typeof input.setDraft !== 'function' || !input.state || typeof input.state.getSnapshot !== 'function') return;
        const snapshot = input.state.getSnapshot();
        const draft = snapshot && typeof snapshot.draft === 'string' ? snapshot.draft : '';
        input.setDraft('/Qdrant ' + draft.replace(/^\s+/, ''));
        if (typeof input.focus === 'function') input.focus();
      } catch (e) { /* completing a menu row must never break the composer */ }
    }
    function qdrantCommandContribution(t) {
      return {
        name: 'Qdrant',
        description: () => t('qdrantCommandDesc'),
        icon: QdrantIcon,
        available: (session) => !!(session && session.sessionId),
        ui: { kind: 'action', run: (session) => completeQdrantSlashCommand(session) },
      };
    }
    // The visible menu row lives in commandUi's "指令" section alongside other
    // plugin commands. This input-trigger source only owns Enter for
    // `/Qdrant <query>`; returning no candidates avoids a duplicate row in a
    // separate group above the host menu.
    function qdrantSlashSource(t) {
      const NAME = 'Qdrant';
      return {
        trigger: '/',
        name: 'qdrant',
        async candidates() { return []; },
        onPick() { return undefined; },
        async matchEnter(session, line, signal, envelope) {
          if (!session || !session.sessionId) return undefined;
          // Attachments would be dropped by a claim that does not accept
          // them; let such a line travel as an ordinary message instead.
          if (envelope && envelope.attachments > 0) return undefined;
          const trimmed = line.trim();
          const ws = trimmed.search(/\s/);
          const token = ws === -1 ? trimmed : trimmed.slice(0, ws);
          if (token.toLowerCase() !== '/' + NAME.toLowerCase()) return undefined;
          return {
            claim: {
              name: NAME,
              // The typed spelling, not the canonical one: the machine strips
              // the arguments with this token, so a canonical token would
              // silently drop them for any other casing.
              token: token + ' ',
              submit: (args) => runQdrantSearch(t, args, session.sessionId),
            },
          };
        },
      };
    }
    // DSH builds the "指令" section as: named official rows, then the rest of
    // the host commands in catalog order, then commandUi contributions. Qdrant
    // is a contribution, so it lands after iconless host commands (acp etc.).
    // Reorder only the empty-query candidate array so it follows the last icon
    // row; the menu uses that same array for highlighting and keyboard order.
    // This touches the trigger service's private source list, so fall back to
    // the host order if DSH changes its shape.
    function pinQdrantAfterIcons(inputTriggers) {
      try {
        const sources = inputTriggers && inputTriggers.live && inputTriggers.live.sources;
        if (!Array.isArray(sources)) return undefined;
        const command = sources.find((s) => s && s.trigger === '/' && s.name === 'command');
        if (!command || typeof command.candidates !== 'function') return undefined;
        const original = command.candidates;
        const wrapped = async function (session, req) {
          const rows = await original.call(this, session, req);
          if (!Array.isArray(rows) || !req || req.query !== '') return rows;
          const at = rows.findIndex((row) => row && row.name === 'Qdrant');
          if (at < 0) return rows;
          let lastIcon = -1;
          for (let i = 0; i < at; i += 1) {
            if (rows[i] && rows[i].icon) lastIcon = i;
          }
          if (lastIcon < 0 || at === lastIcon + 1) return rows;
          const out = rows.slice();
          const row = out.splice(at, 1)[0];
          out.splice(lastIcon + 1, 0, row);
          return out;
        };
        command.candidates = wrapped;
        return () => {
          if (command.candidates === wrapped) command.candidates = original;
        };
      } catch (e) {
        return undefined;
      }
    }
    async function runQdrantSearch(t, args, sessionId) {
      const query = (args || '').trim();
      if (query === '') return { kind: 'error', text: t('qdrantCommandPrompt') };
      const config = readConfig();
      if (!config.baseUrl.trim()) return { kind: 'error', text: t('notConfiguredTitle') };
      const name = config.nebulaCollections[0];
      if (!name) return { kind: 'error', text: t('qdrantCommandNoCollection') };
      // A new search supersedes the previous bubble and any in-flight search:
      // late results must not overwrite the newer query or resurrect old hits.
      const seq = ++slashSearchSeq;
      dismissSlashBubble();
      try {
        const hits = await searchPoints(config, name, await embedText(config, query), null);
        if (seq !== slashSearchSeq) return { kind: 'success' };
        // Results land in the composer bubble (overlay slot), never in the
        // conversation area or as a composer notice. No `text` on the success
        // outcome: the machine only raises a notice when text is present.
        setSlashBubble({
          seq: seq,
          sessionId: sessionId,
          name: name,
          query: query,
          hits: Array.isArray(hits) ? hits.slice(0, 20) : [],
        });
        return { kind: 'success' };
      } catch (e) {
        if (seq !== slashSearchSeq) return { kind: 'success' };
        if (e && e.message === 'NEED_EMB_CONFIG') return { kind: 'error', text: t('searchNeedsEmb') };
        const error = wrapNetError(e);
        return { kind: 'error', text: (error && error.message) || String(error) };
      }
    }
    async function createCollection(config, name, size, distance) {
      return apiPut(config, '/collections/' + encodeURIComponent(name), { vectors: { size, distance } });
    }
    async function deleteCollection(config, name) {
      return apiDelete(config, '/collections/' + encodeURIComponent(name));
    }
    // Payload field indexes are managed explicitly by the user (the vector
    // index is the optimizer's job). wait=true returns once the operation is
    // applied, so a GET right after already reflects the new payload_schema.
    const PAYLOAD_INDEX_TYPES = ['keyword', 'integer', 'float', 'bool', 'datetime', 'geo', 'text'];
    async function createPayloadIndex(config, name, field, type) {
      return apiPut(config, '/collections/' + encodeURIComponent(name) + '/index?wait=true',
        { field_name: field, field_schema: type });
    }
    async function deletePayloadIndex(config, name, field) {
      return apiDelete(config, '/collections/' + encodeURIComponent(name) + '/index/' + encodeURIComponent(field) + '?wait=true');
    }

    // ------------------------------------------------------- nebula: layout
    // Client-side 3D layout for the conversation-view nebula. Star positions
    // come from the galaxy shape sampler, not from vectors: every chunk is
    // sampled from the same shape and colored by spatial k-means clustering.
    // The projection is incremental — each chunk only extends the layout,
    // nothing is reflowed. Heavy steps yield to the event loop between
    // chunks so the UI never freezes.
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

    async function fetchScrollAll(config, name, maxPoints, onProgress, isCancelled, onChunk) {
      // Only point ids are needed, so a scroll page is small and fast; the
      // 60s timeout stays as a fallback for a server under heavy load.
      // Payloads are fetched per-point on click.
      const PAGE = 32;
      const PAGE_TIMEOUT_MS = 60000;
      const points = [];
      let offset = null;
      for (;;) {
        if (isCancelled()) return { points, truncated: false };
        const payload = { limit: PAGE, with_payload: false, with_vector: false };
        if (offset !== null) payload.offset = offset;
        const result = await apiPostTimeout(config, '/collections/' + encodeURIComponent(name) + '/points/scroll', payload, PAGE_TIMEOUT_MS);
        // The load may have been invalidated while the request was in flight;
        // drop this page instead of rendering it or overwriting newer progress.
        if (isCancelled()) return { points, truncated: false };
        const page = (result && result.points) || [];
        for (const p of page) if (points.length < maxPoints) points.push(p);
        if (onChunk && points.length > 0) { onChunk(points); await tick(); }
        // Hitting the cap only means "the window is full" when the server still
        // has pages left. A collection whose size is exactly maxPoints stops
        // here too, but the last load DID capture the whole collection -- and
        // reloadAfterWrite keys off exactly that (BUGLIST B45), so the flag is
        // decided by the server's cursor, not by the arithmetic.
        // The cursor is a point id and 0 is a legal id, so test for absence
        // rather than truthiness: `!!0` would report "no more pages".
        const cursor = result ? result.next_page_offset : null;
        const more = cursor !== null && cursor !== undefined;
        if (points.length >= maxPoints) return { points, truncated: more };
        if (!more) return { points, truncated: false };
        offset = cursor;
        if (onProgress) onProgress(points.length);
        await tick();
      }
    }

    // Payloads are not pulled during the scroll (they dominate the response
    // size); the detail panel fetches one point's payload on demand.
    async function fetchPointPayload(config, name, id) {
      const result = await apiPost(config, '/collections/' + encodeURIComponent(name) + '/points', {
        ids: [id], with_payload: true, with_vector: false,
      });
      const point = Array.isArray(result) && result[0];
      return point ? point.payload ?? null : null;
    }

    // k-means with farthest-point seeding (deterministic, good spread).
    function kmeansAssign(coords, n, kRaw) {
      const k = Math.max(2, Math.min(kRaw, n));
      const centroids = new Float64Array(k * 3);
      const chosen = new Uint8Array(n);
      let first = 0;
      chosen[first] = 1;
      centroids[0] = coords[0]; centroids[1] = coords[1]; centroids[2] = coords[2];
      for (let c = 1; c < k; c++) {
        let best = -1, bestD = -1;
        for (let s = 0; s < n; s++) {
          if (chosen[s]) continue;
          let d = Infinity;
          for (let t = 0; t < c; t++) {
            const dx = coords[s * 3] - centroids[t * 3];
            const dy = coords[s * 3 + 1] - centroids[t * 3 + 1];
            const dz = coords[s * 3 + 2] - centroids[t * 3 + 2];
            const dd = dx * dx + dy * dy + dz * dz;
            if (dd < d) d = dd;
          }
          if (d > bestD) { bestD = d; best = s; }
        }
        chosen[best] = 1;
        centroids[c * 3] = coords[best * 3];
        centroids[c * 3 + 1] = coords[best * 3 + 1];
        centroids[c * 3 + 2] = coords[best * 3 + 2];
      }
      const labels = new Uint8Array(n);
      const sums = new Float64Array(k * 3);
      const counts = new Uint32Array(k);
      for (let iter = 0; iter < 12; iter++) {
        sums.fill(0); counts.fill(0);
        for (let s = 0; s < n; s++) {
          let best = 0, bestD = Infinity;
          for (let c = 0; c < k; c++) {
            const dx = coords[s * 3] - centroids[c * 3];
            const dy = coords[s * 3 + 1] - centroids[c * 3 + 1];
            const dz = coords[s * 3 + 2] - centroids[c * 3 + 2];
            const dd = dx * dx + dy * dy + dz * dz;
            if (dd < bestD) { bestD = dd; best = c; }
          }
          labels[s] = best;
          sums[best * 3] += coords[s * 3];
          sums[best * 3 + 1] += coords[s * 3 + 1];
          sums[best * 3 + 2] += coords[s * 3 + 2];
          counts[best]++;
        }
        for (let c = 0; c < k; c++) {
          if (counts[c] === 0) continue;
          centroids[c * 3] = sums[c * 3] / counts[c];
          centroids[c * 3 + 1] = sums[c * 3 + 1] / counts[c];
          centroids[c * 3 + 2] = sums[c * 3 + 2] / counts[c];
        }
      }
      return labels;
    }

    // Stellar-temperature palette (O→M): each semantic cluster becomes a
    // "stellar population" of one spectral color; realistic, no candy hues.
    // Session-level nebula state: survives view switches (the conversation
    // host unmounts inactive views). data/name keep the rendered cloud so
    // returning to the tab restores it instantly; autoStarted ensures the
    // auto-load fires exactly once per DSH session — afterwards only the
    // button (or switching collections) reloads.
    const nebulaCache = {
      data: null, name: '', autoStarted: false,
      phase: 'idle', streaming: false, progress: 0, error: null,
      hits: null, searchError: null,
      // Session-extraction state (openspec nebula-session-extract). It lives
      // here for the same reason the load state does: the flow can outlive the
      // view instance (the model round-trip and the write loop keep running
      // after a tab switch), and a dialog or a result that dies with the old
      // instance looks exactly like "the button did nothing" (BUGLIST B06).
      extractState: {
        extracting: false, dialog: null, progress: null,
        result: null, error: null, notice: null, fallback: null,
      },
    };
    // The currently mounted NebulaView registers its state setters here so a
    // load started on an earlier mount keeps updating the visible view.
    let nebulaNotify = null;
    let nebulaLoadSeq = 0;
    // Search generation. A new search, any edit of the query (incl. clearing
    // the box) or a new load increments it; an in-flight runSearch compares
    // its captured value and drops its late result. Module-level because a
    // search keeps running across a tab switch / view remount.
    let nebulaSearchSeq = 0;
    // Connection the CURRENT sky was loaded from (module-level, like the cloud
    // itself). A load replaces it on every run; reloadAfterWrite compares it
    // against the connection its write went to. Comparing readConfig() instead
    // would be a tautology once the settings changed after the load.
    let nebulaLoadBaseUrl = null;
    // Extracted-but-unwritten points, keyed by sessionId. The toast has to
    // outlive a tab switch, and clearing it (because the user glanced at the
    // conversation, or switched to another session) used to throw away the only
    // remaining copy of those points: the position had already advanced, so
    // "Extract" answers "nothing new". Keeping the failures per session means
    // each conversation gets its own retry list back, unprompted and intact.
    // Bounded by construction — one entry per session actually extracted in,
    // plus a cap on the number of sessions kept (EXTRACT_FAILED_SESSIONS_MAX).
    const extractFailedBySession = {};
    const EXTRACT_FAILED_SESSIONS_MAX = 20;
    function rememberExtractFailures(sessionId, result) {
      if (typeof sessionId !== 'string' || sessionId === '') return;
      if (result === null || !Array.isArray(result.failed) || result.failed.length === 0) {
        delete extractFailedBySession[sessionId];
        return;
      }
      // Re-insert to keep the map in least-recently-used order.
      delete extractFailedBySession[sessionId];
      extractFailedBySession[sessionId] = {
        ok: result.ok, failed: result.failed.slice(),
        collection: result.collection, total: result.total,
        msgTotal: result.msgTotal, head: result.head,
        sessionId: sessionId,
      };
      const keys = Object.keys(extractFailedBySession);
      for (let i = 0; i < keys.length - EXTRACT_FAILED_SESSIONS_MAX; i++) delete extractFailedBySession[keys[i]];
    }
    function recallExtractFailures(sessionId) {
      if (typeof sessionId !== 'string' || sessionId === '') return null;
      return extractFailedBySession[sessionId] || null;
    }
    // Hit-union fill handle (openspec nebula-search-hit-union): the active
    // load session publishes its fillFromSearch here. Module-level on purpose
    // (BUGLIST B06 family): a component ref dies with its instance, and a
    // remount after a tab switch would silently lose the fill path. A stale
    // handle from an old session is inert — its cancelled() guard returns
    // null before anything is touched.
    let nebulaFillSession = null;
    // Realistic star colors: an interpolated spectral ramp (K orange → O
    // blue) sampled per star. The semantic cluster biases the temperature,
    // per-star jitter spreads it, and a small fraction of red / blue giants
    // breaks up the uniformity the way real populations do.
    const STAR_STOPS = [
      [255, 179, 119], // K — orange
      [255, 224, 190], // G — warm yellow-white
      [255, 245, 235], // F — yellow-white
      [248, 248, 255], // A — white
      [214, 229, 255], // B — blue-white
      [170, 199, 255], // O — blue
    ];
    function starColor(t, i) {
      const x = Math.max(0, Math.min(0.999, t)) * (STAR_STOPS.length - 1);
      const s = Math.floor(x), f = x - s;
      const a = STAR_STOPS[s], b = STAR_STOPS[s + 1] || a;
      // slight per-star luminosity jitter so same-temperature stars differ
      const lum = 0.88 + (((i * 15487429) % 769) / 769) * 0.12;
      const r = Math.round(Math.min(255, (a[0] + (b[0] - a[0]) * f) * lum));
      const g = Math.round(Math.min(255, (a[1] + (b[1] - a[1]) * f) * lum));
      const bl = Math.round(Math.min(255, (a[2] + (b[2] - a[2]) * f) * lum));
      return 'rgb(' + r + ',' + g + ',' + bl + ')';
    }
    function makeStarColors(labels, n, k, out, from) {
      const colors = out || new Array(n);
      // `from` paints only the [from, n) suffix — the streaming cheap path
      // passes how many leading stars kept their labels (their color strings
      // are identical anyway: same formula, same inputs), so each chunk
      // rebuilds only the newcomers. Omit it for a full pass.
      for (let i = from || 0; i < n; i++) {
        const h = ((i * 40503) % 997) / 997;
        const h2 = ((i * 653573) % 887) / 887;
        // cluster semantic position biases the spectral band; jitter spreads it
        let t = 0.28 + (labels[i] / Math.max(1, k - 1)) * 0.32 + (h - 0.5) * 0.5;
        if (h2 < 0.1) t *= 0.4;            // red giants: a cool minority
        else if (h2 > 0.93) t = Math.min(1, t * 1.4 + 0.15); // hot blue giants
        colors[i] = starColor(t, i);
      }
      return colors;
    }
    const NEBULA_PALETTE = [
      '#aecbff', '#e8ecff', '#cfe4ff', '#fff2d5',
      '#ffd9a0', '#fff6e0', '#ffb46b', '#ff9d7a',
    ];

    // ------------------------------------------------- nebula: sprite kit
    // Glow+core and diffraction spikes are radially symmetric per (color
    // bucket, spike variant), so they pre-render into offscreen sprites at
    // setData time and become one/two drawImage calls per star per frame.
    // The paint formulas are exactly the ones of the per-star path they
    // replace: glow at globalAlpha 0.18 with radius 1.7*rad, core with
    // radius 0.75*rad, spikes filled as one path at alpha*0.45. Each entry
    // keeps a small mip pyramid (reference radii halving) so every
    // drawImage scales a near-native image instead of a ~70x downscaled
    // one — keeps star cores crisp and shimmer-free under twinkle.
    const NB_GLOW_R0 = [64, 32, 16, 8, 4, 2];        // glow reference radii
    const NB_GLOW_CELL = [220, 111, 57, 30, 16, 9];  // half-cell >= r0*1.7
    const NB_SPIKE_R0 = [10, 5, 2.5, 1.25];          // spike reference radii
    const NB_SPIKE_CELL = [80, 42, 22, 12];          // half-cell >= r0*3.82
    const NB_SPIKE_MAINF = new Float64Array(64);     // 2.6 + 1.3*hsh3 per bucket
    const NB_PAL_MAX = 24;                           // color buckets
    const NB_PAL_REBUILD_D2 = 256;                   // 16^2 weighted RGB dist
    const NB_SORT_MS = 300;                          // painter-order cadence while spinning
    const NB_F64 = new Float64Array(1);
    const NB_U32 = new Uint32Array(NB_F64.buffer);   // little-endian bit overlay
    const NB_CNT = new Uint32Array(256);             // radix counting scratch
    for (let vi = 0; vi < 64; vi++) {
      NB_SPIKE_MAINF[vi] = 2.6 + 1.3 * (((vi >> 3) & 7) + 0.5) / 8;
    }
    // Formerly a closure rebuilt every frame; the diamond math is identical.
    function nbSparkPath(q, ox, oy, ang, L, wv) {
      const c = Math.cos(ang), s = Math.sin(ang);
      q.moveTo(ox + c * L, oy + s * L);
      q.lineTo(ox - s * wv, oy + c * wv);
      q.lineTo(ox - c * L, oy - s * L);
      q.lineTo(ox + s * wv, oy - c * wv);
      q.closePath();
    }
    // Parse a color into buf[i3..i3+2]. Engine colors are rgb(); hsl()
    // accepted defensively. Unparseable -> neutral gray (never hit).
    function nbParseColor(c, buf, i3) {
      if (typeof c === 'string' && c.charCodeAt(0) === 104) { // 'h' of hsl(
        const m = /hsl\(\s*([\d.]+)[,\s]+([\d.]+)%[,\s]+([\d.]+)%\s*\)/.exec(c);
        if (m) {
          const hh = ((+m[1] % 360) + 360) % 360;
          const ss = Math.max(0, Math.min(100, +m[2])) / 100;
          const ll = Math.max(0, Math.min(100, +m[3])) / 100;
          const q2 = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss;
          const p2 = 2 * ll - q2;
          const t2 = (tt) => {
            if (tt < 0) tt += 1; if (tt > 1) tt -= 1;
            if (tt < 1 / 6) return p2 + (q2 - p2) * 6 * tt;
            if (tt < 1 / 2) return q2;
            if (tt < 2 / 3) return p2 + (q2 - p2) * (2 / 3 - tt) * 6;
            return p2;
          };
          buf[i3] = Math.round(t2(hh / 360 + 1 / 3) * 255);
          buf[i3 + 1] = Math.round(t2(hh / 360) * 255);
          buf[i3 + 2] = Math.round(t2(hh / 360 - 1 / 3) * 255);
          return true;
        }
      }
      const m2 = /(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(typeof c === 'string' ? c : '');
      if (!m2) { buf[i3] = 128; buf[i3 + 1] = 128; buf[i3 + 2] = 128; return false; }
      buf[i3] = Math.min(255, +m2[1]);
      buf[i3 + 1] = Math.min(255, +m2[2]);
      buf[i3 + 2] = Math.min(255, +m2[3]);
      return true;
    }
    function nbBuildGlowMips(color) {
      const out = new Array(NB_GLOW_R0.length);
      for (let m = 0; m < NB_GLOW_R0.length; m++) {
        const r0 = NB_GLOW_R0[m], cell = NB_GLOW_CELL[m];
        const c = document.createElement('canvas');
        c.width = cell; c.height = cell;
        const q = c.getContext('2d');
        const ctr = cell / 2;
        q.fillStyle = color;
        q.globalAlpha = 0.18;
        q.beginPath(); q.arc(ctr, ctr, r0 * 1.7, 0, 6.2832); q.fill();
        q.globalAlpha = 1;
        q.beginPath(); q.arc(ctr, ctr, r0 * 0.75, 0, 6.2832); q.fill();
        out[m] = c;
      }
      return out;
    }
    // One variant = (main-length bucket << 3) | sub-length bucket; the
    // diagonal spike rides the sub bucket (>= 4) exactly like hsh4 > 0.55.
    function nbBuildSpikeMips(color, v) {
      const h3c = (((v >> 3) & 7) + 0.5) / 8;
      const subF = 0.55 + 0.3 * (((v & 7) + 0.5) / 8);
      const hasDiag = (v & 7) >= 4;
      const out = new Array(NB_SPIKE_R0.length);
      for (let m = 0; m < NB_SPIKE_R0.length; m++) {
        const r0 = NB_SPIKE_R0[m], cell = NB_SPIKE_CELL[m];
        const mainLen = r0 * NB_SPIKE_MAINF[v];
        const wv = Math.max(0.9, mainLen * 0.13);
        const c = document.createElement('canvas');
        c.width = cell; c.height = cell;
        const q = c.getContext('2d');
        const ctr = cell / 2;
        q.fillStyle = color;
        q.beginPath();
        nbSparkPath(q, ctr, ctr, 0, mainLen, wv);
        nbSparkPath(q, ctr, ctr, 1.5708, mainLen * subF, wv);
        if (hasDiag) nbSparkPath(q, ctr, ctr, 0.6 + h3c, mainLen * 0.45, wv);
        q.fill();
        out[m] = c;
      }
      return out;
    }

    // ------------------------------------------------------- nebula: canvas
    // Tiny 3D projector: yaw/pitch rotation, perspective divide, painter's
    // order. Redraws on demand (events + data), never on a timer.
    function createNebulaEngine(canvas, onPick) {
      const g = canvas.getContext('2d');
      const S = {
        yaw: 0.5, pitch: -0.25, zoom: 1,
        coords: null, colors: null, n: 0,
        screen: null, hits: null, selected: -1, hover: -1,
        dragging: false, lastX: 0, lastY: 0, moved: false,
        // Galaxy spin: differential rotation about the polar axis (y).
        // binPhase holds the accumulated angle per bucket; lastT is the
        // timestamp the last frame was drawn at.
        spin: 1, bin: null, binCos: null, binSin: null, binPhase: null,
        lastT: 0, order: null, rad: null,
        // Frame buffers and per-star constants: every allocation happens in
        // setData (ensureCapacity); draw() reuses them and never allocates.
        ringColor: '#ffffff', light: false,
        rgbBuf: null, colorIdx: null, phaseArr: null, rotArr: null,
        variantArr: null, kLo: null, kHi: null, ordA: null, ordB: null,
        r95buf: null, extN: 0,
        // Color-bucket palette + pre-rendered sprite caches (mip pyramids).
        pal: null, palN: 0, palLight: null, glowMips: null, spikeMips: null,
      };
      const DIST = 3.2, FOV = 2.0;
      // A real spiral turns differentially: the core leads, the rim lags. The
      // spread stays gentle on purpose — a steep law winds the arms into a
      // featureless ring within minutes and the galaxy loses its shape.
      const SPIN_BINS = 64;     // radius buckets -> one sin/cos pair per bucket
      const SPIN_PERIOD = 240;  // seconds per turn at the mid radius (r ~ 0.5)
      const SPIN_DIFF = 0.05;   // the core leads the rim (about +5% of the base speed)
      let rafId = 0, lastAnim = 0;
      let dirty = false;         // setData / interaction request one redraw
      let dataVer = 0;           // bumped by setData; invalidates the cache
      // Painter cache cursor: with the spin stopped, S.screen and the painter
      // order only depend on (yaw, pitch, zoom, canvas size, point set).
      let prYaw = 0, prPitch = 0, prZoom = 0, prW = 0, prH = 0;
      let prVer = -1, prValid = false;
      let lastSortT = -1e9, sortVer = -1, sortForce = false;
      // Stars breathe and carry a travelling glimmer; the loop redraws at up
      // to 60fps and only runs while there are stars to animate. Sorting is
      // linear now, so the frame cost no longer forces a lower cap.
      const ANIM_MIN_MS = 1000 / 60;
      const animLoop = (t) => {
        if (!S.coords || !S.n) { rafId = 0; return; }
        // A dirty flag (setData / interaction) paints on the next frame even
        // if the fps gate would skip it, so latency stays within one frame.
        if (dirty || t - lastAnim >= ANIM_MIN_MS) {
          dirty = false;
          lastAnim = t;
          // A throwing frame must not kill the loop: the canvas would freeze
          // silently, with no error anywhere.
          try { draw(t); } catch (e) { console.error('[dsh-qdrant] nebula draw failed', e); }
        }
        rafId = window.requestAnimationFrame(animLoop);
      };
      const ensureAnim = () => {
        if (!rafId && S.coords && S.n) rafId = window.requestAnimationFrame(animLoop);
      };

      function resize() {
        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        const w = Math.max(1, Math.round(rect.width * dpr));
        const hh = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== hh) {
          canvas.width = w; canvas.height = hh;
        }
        cacheRingColor();
        if (!S.coords || !S.n) { g.clearRect(0, 0, canvas.width, canvas.height); return; }
        // No synchronous draw: the anim loop paints within one frame.
        dirty = true; ensureAnim();
      }

      // canvas 2D can't take CSS vars — resolve the theme token on
      // setData/resize instead of once per frame
      function cacheRingColor() {
        let ring = '#ffffff';
        try {
          const v = getComputedStyle(canvas).getPropertyValue('--dsw-alias-label-primary').trim();
          if (v !== '') ring = v;
        } catch { /* keep fallback */ }
        S.ringColor = ring;
      }

      // Palette bucket center -> 'rgb(r,g,b)' string (rounded).
      function palColor(pal, c) {
        return 'rgb(' + Math.round(pal[c * 3]) + ',' + Math.round(pal[c * 3 + 1]) + ',' + Math.round(pal[c * 3 + 2]) + ')';
      }

      // Nearest palette bucket per star; returns the worst weighted dist².
      function assignColorIdx(n) {
        const pal = S.pal, rgb = S.rgbBuf, ci = S.colorIdx;
        let maxD2 = 0;
        for (let i = 0; i < n; i++) {
          const i3 = i * 3, r = rgb[i3], gg = rgb[i3 + 1], b = rgb[i3 + 2];
          let best = 0, bestD = Infinity;
          for (let j = 0; j < S.palN; j++) {
            const dr = r - pal[j * 3], dg = gg - pal[j * 3 + 1], db = b - pal[j * 3 + 2];
            const d2 = 0.299 * dr * dr + 0.587 * dg * dg + 0.114 * db * db;
            if (d2 < bestD) { bestD = d2; best = j; }
          }
          ci[i] = best;
          if (bestD > maxD2) maxD2 = bestD;
        }
        return maxD2;
      }

      // Weighted k-means over the distinct star colors: seeds from
      // luminance-sorted quantiles, 8 Lloyd rounds — the spectral curve is
      // one-dimensional, so this converges immediately. Runs only when the
      // palette must be (re)built.
      function buildPalette(n) {
        const rgb = S.rgbBuf;
        const hist = new Map();
        for (let i = 0; i < n; i++) {
          const i3 = i * 3;
          const key = (rgb[i3] << 16) | (rgb[i3 + 1] << 8) | rgb[i3 + 2];
          hist.set(key, (hist.get(key) || 0) + 1);
        }
        const uniq = [];
        hist.forEach((cnt, key) => { uniq.push([key, cnt]); });
        uniq.sort((a, b) => {
          const la = 0.299 * ((a[0] >> 16) & 255) + 0.587 * ((a[0] >> 8) & 255) + 0.114 * (a[0] & 255);
          const lb = 0.299 * ((b[0] >> 16) & 255) + 0.587 * ((b[0] >> 8) & 255) + 0.114 * (b[0] & 255);
          return la - lb;
        });
        const k = Math.min(NB_PAL_MAX, uniq.length);
        const pal = new Float64Array(k * 3);
        for (let j = 0; j < k; j++) {
          const key = uniq[Math.floor(((j + 0.5) * uniq.length) / k)][0];
          pal[j * 3] = (key >> 16) & 255; pal[j * 3 + 1] = (key >> 8) & 255; pal[j * 3 + 2] = key & 255;
        }
        const sums = new Float64Array(k * 3), wsum = new Float64Array(k);
        for (let it = 0; it < 8; it++) {
          sums.fill(0); wsum.fill(0);
          for (let u = 0; u < uniq.length; u++) {
            const key = uniq[u][0], w = uniq[u][1];
            const r = (key >> 16) & 255, gg = (key >> 8) & 255, b = key & 255;
            let best = 0, bestD = Infinity;
            for (let j = 0; j < k; j++) {
              const dr = r - pal[j * 3], dg = gg - pal[j * 3 + 1], db = b - pal[j * 3 + 2];
              const d2 = 0.299 * dr * dr + 0.587 * dg * dg + 0.114 * db * db;
              if (d2 < bestD) { bestD = d2; best = j; }
            }
            sums[best * 3] += r * w; sums[best * 3 + 1] += gg * w; sums[best * 3 + 2] += b * w;
            wsum[best] += w;
          }
          for (let j = 0; j < k; j++) {
            if (wsum[j] > 0) {
              pal[j * 3] = sums[j * 3] / wsum[j];
              pal[j * 3 + 1] = sums[j * 3 + 1] / wsum[j];
              pal[j * 3 + 2] = sums[j * 3 + 2] / wsum[j];
            }
          }
        }
        S.pal = pal; S.palN = k; S.palLight = S.light;
      }

      // Build every (color bucket, spike variant) sprite the current point
      // set needs. Cached across setData calls; missing entries are filled
      // in as the point set grows, stale ones only when the palette changes.
      function buildSprites(n) {
        if (!S.glowMips) S.glowMips = new Array(NB_PAL_MAX).fill(null);
        if (!S.spikeMips) S.spikeMips = new Array(NB_PAL_MAX * 64).fill(null);
        const ci = S.colorIdx, va = S.variantArr;
        for (let i = 0; i < n; i++) {
          const c = ci[i];
          if (!S.glowMips[c]) S.glowMips[c] = nbBuildGlowMips(palColor(S.pal, c));
          const pair = c * 64 + va[i];
          if (!S.spikeMips[pair]) S.spikeMips[pair] = nbBuildSpikeMips(palColor(S.pal, c), va[i]);
        }
      }

      // Every allocation of the frame loop lives here: buffers grow with n
      // and are reused; the per-star hash constants fill exactly once.
      function ensureCapacity(n) {
        if (!S.screen || S.screen.length < n * 3) S.screen = new Float32Array(n * 3);
        if (!S.rad || S.rad.length < n) S.rad = new Float32Array(n);
        if (!S.bin || S.bin.length < n) S.bin = new Uint8Array(n); // bucket ids stay < SPIN_BINS
        if (!S.binCos) {
          S.binCos = new Float32Array(SPIN_BINS);
          S.binSin = new Float32Array(SPIN_BINS);
          S.binPhase = new Float64Array(SPIN_BINS);
        }
        const reHash = !S.phaseArr || S.phaseArr.length < n ||
          !S.rotArr || S.rotArr.length < n || !S.variantArr || S.variantArr.length < n;
        if (reHash) {
          S.phaseArr = new Float64Array(n);
          S.rotArr = new Float64Array(n);
          S.variantArr = new Uint8Array(n);
        }
        if (!S.colorIdx || S.colorIdx.length < n) S.colorIdx = new Uint8Array(n);
        if (!S.rgbBuf || S.rgbBuf.length < n * 3) S.rgbBuf = new Uint8Array(n * 3);
        if (!S.kLo || S.kLo.length < n) S.kLo = new Uint32Array(n);
        if (!S.kHi || S.kHi.length < n) S.kHi = new Uint32Array(n);
        if (!S.ordA || S.ordA.length < n) S.ordA = new Uint32Array(n);
        if (!S.ordB || S.ordB.length < n) S.ordB = new Uint32Array(n);
        if (!S.r95buf || S.r95buf.length < n) S.r95buf = new Float32Array(n);
        const from = reHash ? 0 : S.extN;
        if (from < n) {
          const phaseArr = S.phaseArr, rotArr = S.rotArr, variantArr = S.variantArr;
          for (let i = from; i < n; i++) {
            const hsh2 = ((i * 40503) % 997) / 997;
            const hsh3 = ((i * 653573) % 887) / 887;
            const hsh4 = ((i * 15487429) % 769) / 769;
            phaseArr[i] = ((i * 2654435761) % 1000) / 1000 * 6.2832;
            rotArr[i] = hsh2 * 3.1416;
            let q3 = Math.floor(hsh3 * 8); if (q3 > 7) q3 = 7;
            let q4 = Math.floor(hsh4 * 8); if (q4 > 7) q4 = 7;
            variantArr[i] = (q3 << 3) | q4;
          }
          S.extN = n;
        }
      }

      // Exact linear replacement for the depth comparator sort: every depth
      // is positive (the clamp guarantees > 0.05), and positive IEEE doubles
      // compare in bit-pattern order, so 8 stable LSD byte passes (low word
      // first) reproduce the comparator sort byte-for-byte. Ties keep
      // ascending index order, exactly like V8's stable Array#sort did.
      function radixSortOrder() {
        const n = S.n;
        let src = S.ordA, dst = S.ordB;
        const kLo = S.kLo, kHi = S.kHi;
        for (let i = 0; i < n; i++) src[i] = i;
        for (let p = 0; p < 8; p++) {
          const fromLo = p < 4, sh = (p & 3) * 8;
          NB_CNT.fill(0);
          for (let i = 0; i < n; i++) {
            const key = fromLo ? kLo[src[i]] : kHi[src[i]];
            NB_CNT[(key >>> sh) & 255]++;
          }
          let distinct = 0;
          for (let b = 0; b < 256; b++) if (NB_CNT[b]) distinct++;
          if (distinct > 1) {
            // descending stable counting sort: slot[b] = #keys greater than b
            let acc = 0;
            for (let b = 255; b >= 0; b--) { const c2 = NB_CNT[b]; NB_CNT[b] = acc; acc += c2; }
            for (let i = 0; i < n; i++) {
              const si = src[i];
              const key = fromLo ? kLo[si] : kHi[si];
              dst[NB_CNT[(key >>> sh) & 255]++] = si;
            }
            const tmp = src; src = dst; dst = tmp;
          }
        }
        S.order = src;
      }

      function draw(nowTs) {
        const T = typeof nowTs === 'number' ? nowTs : performance.now();
        const w = canvas.width, hh = canvas.height, cx = w / 2, cy = hh / 2;
        const R = Math.min(w, hh) * 0.52 * S.zoom;
        // a previously thrown frame must not leave a stale transform behind
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, w, hh);
        if (!S.coords) return;
        const ringColor = S.ringColor || '#ffffff';
        const cosY = Math.cos(S.yaw), sinY = Math.sin(S.yaw);
        const cosP = Math.cos(S.pitch), sinP = Math.sin(S.pitch);
        // Differential spin: every radius bucket turns at its own rate, so the
        // core visibly leads the rim. One sin/cos per bucket, not per point.
        // The phase accumulates with a clamped dt: driving it from the wall
        // clock would fling the whole galaxy when a background tab wakes up.
        const spin = S.spin;
        let dt = S.lastT ? (T - S.lastT) / 1000 : 0;
        S.lastT = T;
        if (!(dt > 0)) dt = 0;
        if (dt > 0.25) dt = 0.25;
        if (spin > 0 && S.bin && S.binCos && S.binSin && S.binPhase) {
          for (let b = 0; b < SPIN_BINS; b++) {
            const rn = (b + 0.5) / SPIN_BINS;   // normalized radius, 0..1
            const omega = (2 * Math.PI / SPIN_PERIOD) * (1 + SPIN_DIFF * (0.5 - rn) / (0.5 + rn)) * spin;
            S.binPhase[b] += omega * dt;
            S.binCos[b] = Math.cos(S.binPhase[b]);
            S.binSin[b] = Math.sin(S.binPhase[b]);
          }
        }
        const rBase = Math.max(1.2, Math.min(w, hh) / 380);
        // Painter cache: with the spin stopped the projection phase is frozen,
        // so an unchanged camera reuses S.screen and the painter order as-is
        // (twinkle modulates alpha only, which needs no projection). While
        // spinning, reprojection runs every frame but the sort is quantized
        // to NB_SORT_MS — an order slip on that scale is invisible. Drag and
        // wheel set sortForce: camera changes re-sort immediately.
        const cacheOk = spin === 0 && prValid &&
          S.yaw === prYaw && S.pitch === prPitch && S.zoom === prZoom &&
          dataVer === prVer && w === prW && hh === prH;
        if (!cacheOk) {
          const coords = S.coords, screen = S.screen;
          const kLo = S.kLo, kHi = S.kHi;
          for (let i = 0; i < S.n; i++) {
            let x = coords[i * 3], y = coords[i * 3 + 1], z = coords[i * 3 + 2];
            if (spin > 0 && S.bin) {
              // rotate about the polar axis (y) by this point's bucket angle
              const b = S.bin[i];
              const bc = S.binCos[b], bs = S.binSin[b];
              const nx = x * bc - z * bs;
              const nz = x * bs + z * bc;
              x = nx; z = nz;
            }
            const x1 = x * cosY + z * sinY;
            const z1 = -x * sinY + z * cosY;
            const y1 = y * cosP - z1 * sinP;
            const z2 = y * sinP + z1 * cosP;
            // A point behind the camera plane (z2 >= DIST) would give a
            // negative or infinite pers -> negative arc radius -> IndexSizeError.
            // Clamp to a small positive depth: such a star lands far off-canvas
            // and is simply not drawn, which is the physically correct outcome.
            // !(depth > ...) also swallows NaN.
            let depth = DIST - z2;
            if (!(depth > 0.05)) depth = 0.05;
            const pers = FOV / depth;
            screen[i * 3] = cx + x1 * pers * R;
            screen[i * 3 + 1] = cy + y1 * pers * R;
            screen[i * 3 + 2] = depth;
            // Linear-sort key: read the stored float32 back (the old
            // comparator compared exactly this value) — positive IEEE
            // doubles order by their bit pattern as unsigned ints.
            NB_F64[0] = screen[i * 3 + 2];
            kLo[i] = NB_U32[0]; kHi[i] = NB_U32[1];
          }
          prYaw = S.yaw; prPitch = S.pitch; prZoom = S.zoom;
          prW = w; prH = hh; prVer = dataVer; prValid = true;
          if (spin === 0 || sortForce || dataVer !== sortVer || T - lastSortT >= NB_SORT_MS) {
            radixSortOrder();
            lastSortT = T; sortVer = dataVer;
          }
          sortForce = false;
        }
        const order = S.order;
        if (!order) return;
        const screen = S.screen;
        const phaseArr = S.phaseArr, rotArr = S.rotArr, variantArr = S.variantArr;
        const colorIdx = S.colorIdx, colors = S.colors, hits = S.hits;
        const light = S.light, glowAll = S.glowMips, spikeAll = S.spikeMips;
        for (let k = 0; k < S.n; k++) {
          const i = order[k];
          const sx = screen[i * 3], sy = screen[i * 3 + 1];
          const pers = FOV / screen[i * 3 + 2];
          const isHit = hits ? hits.has(i) : null;
          const dimmed = hits !== null && !isHit;
          // breathing: each star slowly swells and fades on its own phase
          const twinkle = dimmed ? 1 : 0.78 + 0.22 * Math.sin(T * 0.0016 + phaseArr[i]);
          // light mode: near-opaque "ink stamp" — translucent stacking on a
          // white background mixes hues into mud, so draw crisp instead
          const alpha = dimmed ? 0.08 : (isHit ? 0.95 : (light ? 0.88 : 0.72)) * twinkle;
          const rad = rBase * (0.7 + 0.5 * pers) * (isHit ? 2.6 : 1) * (dimmed ? 1 : 0.88 + 0.24 * twinkle);
          // glow + core: one pre-rendered sprite (formulas identical to the
          // per-star path this replaces); the nearest mip keeps every
          // drawImage at a gentle scale so the core edge stays crisp
          const ci = colorIdx[i];
          const gm = glowAll ? glowAll[ci] : null;
          if (gm) {
            let mi;
            if (rad <= 2) mi = 5; else if (rad <= 4) mi = 4; else if (rad <= 8) mi = 3;
            else if (rad <= 16) mi = 2; else if (rad <= 32) mi = 1; else mi = 0;
            const size = NB_GLOW_CELL[mi] * (rad / NB_GLOW_R0[mi]);
            g.globalAlpha = alpha;
            g.drawImage(gm[mi], sx - size * 0.5, sy - size * 0.5, size, size);
          } else {
            // defensive fallback with the original formulas (sprites are
            // always built in setData — this branch is unreachable in practice)
            g.fillStyle = colors[i];
            g.globalAlpha = alpha * 0.18;
            g.beginPath(); g.arc(sx, sy, rad * 1.7, 0, 6.2832); g.fill();
            g.globalAlpha = alpha;
            g.beginPath(); g.arc(sx, sy, rad * 0.75, 0, 6.2832); g.fill();
          }
          if (!dimmed) {
            // sparkle rays: one pre-rendered sprite per (color, variant);
            // setTransform applies the exact per-star rotation — rot is never
            // quantized, so the irregular per-star look is untouched. The
            // twinkle factor and the hit boost ride the uniform scale.
            const v = variantArr[i];
            const u = rad * (0.75 + 0.25 * twinkle) * (isHit ? 1.6 : 1);
            const spikeBase = u * NB_SPIKE_MAINF[v];
            if (spikeBase > 2) {
              const sm = spikeAll ? spikeAll[ci * 64 + v] : null;
              if (sm) {
                let si;
                if (u <= 1.25) si = 3; else if (u <= 2.5) si = 2; else if (u <= 5) si = 1; else si = 0;
                const mc = sm[si];
                if (mc) {
                  const sk = u / NB_SPIKE_R0[si];
                  const rot = rotArr[i];
                  const kc = sk * Math.cos(rot), ks = sk * Math.sin(rot);
                  g.setTransform(kc, ks, -ks, kc, sx, sy);
                  g.globalAlpha = alpha * 0.45;
                  const cell = NB_SPIKE_CELL[si];
                  g.drawImage(mc, -cell * 0.5, -cell * 0.5, cell, cell);
                  g.setTransform(1, 0, 0, 1, 0, 0);
                }
              }
            }
          }
          if (i === S.selected || i === S.hover) {
            g.globalAlpha = 0.9;
            g.strokeStyle = i === S.selected ? ringColor : (S.hoverRing || 'rgba(255,255,255,0.6)');
            g.lineWidth = Math.max(1, rBase * 0.6);
            g.beginPath(); g.arc(sx, sy, rad + rBase * 1.6, 0, 6.2832); g.stroke();
          }
        }
        g.globalAlpha = 1;
      }

      function pick(sx, sy) {
        if (!S.screen) return -1;
        const dpr = window.devicePixelRatio || 1;
        const maxD = 14 * dpr;
        let best = -1, bestD = maxD * maxD;
        for (let i = 0; i < S.n; i++) {
          const dx = S.screen[i * 3] - sx, dy = S.screen[i * 3 + 1] - sy;
          const dd = dx * dx + dy * dy;
          if (dd < bestD) { bestD = dd; best = i; }
        }
        return best;
      }

      const onDown = (e) => {
        if (e.button !== 0) return;
        canvas.setPointerCapture(e.pointerId);
        S.dragging = true; S.moved = false;
        S.lastX = e.clientX; S.lastY = e.clientY;
      };
      const onMove = (e) => {
        if (S.dragging) {
          const dx = e.clientX - S.lastX, dy = e.clientY - S.lastY;
          if (Math.abs(dx) + Math.abs(dy) > 2) S.moved = true;
          S.yaw += dx * 0.006;
          S.pitch = Math.max(-1.4, Math.min(1.4, S.pitch + dy * 0.006));
          S.lastX = e.clientX; S.lastY = e.clientY;
          // camera changed: reproject + re-sort immediately, paint next frame
          sortForce = true;
          dirty = true; ensureAnim();
        } else {
          const rect = canvas.getBoundingClientRect();
          const dpr = window.devicePixelRatio || 1;
          const i = pick((e.clientX - rect.left) * dpr, (e.clientY - rect.top) * dpr);
          const next = i >= 0 ? i : -1;
          if (next !== S.hover) { S.hover = next; dirty = true; ensureAnim(); }
          canvas.style.cursor = next >= 0 ? 'pointer' : 'grab';
        }
      };
      const onUp = (e) => {
        if (!S.dragging) return;
        S.dragging = false;
        if (!S.moved) {
          const rect = canvas.getBoundingClientRect();
          const dpr = window.devicePixelRatio || 1;
          // Report the pick's canvas-space CSS coordinates so the bubble can
          // anchor to where the user actually clicked (per-frame anchor
          // reporting turned out to be unreliable — see NebulaView.pickRef).
          const idx = pick((e.clientX - rect.left) * dpr, (e.clientY - rect.top) * dpr);
          onPick(idx, e.clientX - rect.left, e.clientY - rect.top);
        }
      };
      const onWheel = (e) => {
        e.preventDefault();
        S.zoom = Math.max(0.3, Math.min(6, S.zoom * Math.exp(-e.deltaY * 0.0012)));
        // zoom is a camera change: immediate reproject + re-sort next frame
        sortForce = true;
        dirty = true; ensureAnim();
      };
      const onLeave = () => { if (S.hover !== -1) { S.hover = -1; dirty = true; ensureAnim(); } };

      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointerleave', onLeave);
      canvas.addEventListener('wheel', onWheel, { passive: false });

      return {
        resize,
        setData(coords, colors) {
          // Theme-aware star tint: star colors are spectral (bright values
          // designed to glow on a dark sky). On a light background they are
          // nearly invisible, so detect the host bg luminance and darken the
          // palette once per setData. Detection uses a real DOM probe because
          // the token is a var() chain — getComputedStyle on the token itself
          // returns the unresolved text.
          try {
            const probe = document.createElement('div');
            probe.style.background = 'var(--dsw-alias-bg-base)';
            probe.style.display = 'none';
            canvas.parentElement.appendChild(probe);
            const bg = getComputedStyle(probe).backgroundColor;
            probe.remove();
            const mm = /(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(bg || '');
            const lum = mm ? (0.299 * mm[1] + 0.587 * mm[2] + 0.114 * mm[3]) / 255 : 0;
            S.light = lum > 0.55;
          } catch { S.light = false; }
          if (S.light && Array.isArray(colors)) {
            // Light mode: don't darken (darkening turns spectral hues into
            // mud). Keep the hue, pin lightness to ~0.34 and boost
            // saturation so stars read as vivid ink/amber/rust on white.
            colors = colors.map((c) => {
              const cm = /(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(c);
              if (!cm) return c;
              let r = +cm[1] / 255, gg = +cm[2] / 255, b = +cm[3] / 255;
              const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
              let h = 0, s = 0;
              const l = (mx + mn) / 2;
              if (mx !== mn) {
                const d = mx - mn;
                s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
                if (mx === r) h = ((gg - b) / d + (gg < b ? 6 : 0));
                else if (mx === gg) h = (b - r) / d + 2;
                else h = (r - gg) / d + 4;
                h *= 60;
              }
              if (s < 0.35) s = 0.35; else s = Math.min(0.5, s * 1.2);
              const L = 0.46;
              const q = L < 0.5 ? L * (1 + s) : L + s - L * s;
              const p = 2 * L - q;
              const t2 = (tt) => {
                if (tt < 0) tt += 1; if (tt > 1) tt -= 1;
                if (tt < 1 / 6) return p + (q - p) * 6 * tt;
                if (tt < 1 / 2) return q;
                if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
                return p;
              };
              const rr = Math.round(t2(h / 360 + 1 / 3) * 255);
              const ggr = Math.round(t2(h / 360) * 255);
              const bb = Math.round(t2(h / 360 - 1 / 3) * 255);
              return 'rgb(' + rr + ',' + ggr + ',' + bb + ')';
            });
          }
          S.hoverRing = S.light ? 'rgba(40,40,48,0.55)' : 'rgba(255,255,255,0.6)';
          S.coords = coords; S.colors = colors;
          S.n = coords.length / 3;
          dataVer++;
          ensureCapacity(S.n);
          // Radius of every point in the disk plane (x/z; the polar axis is y).
          // Bucketing keeps the per-frame spin cost at one sin/cos per bucket.
          for (let i = 0; i < S.n; i++) {
            const x = coords[i * 3], z = coords[i * 3 + 2];
            S.rad[i] = Math.sqrt(x * x + z * z);
          }
          // Normalize by the 95th percentile radius, not the maximum: the
          // samplers use an exponential radius profile, so the outermost
          // points are outliers and would push every visible point into the
          // inner buckets. (Sorted in place in a reused buffer.)
          const r95v = S.r95buf.subarray(0, S.n);
          for (let i = 0; i < S.n; i++) r95v[i] = S.rad[i];
          r95v.sort();
          const p95 = S.n > 0 ? r95v[Math.min(S.n - 1, Math.floor(S.n * 0.95))] : 1;
          const norm = p95 > 1e-6 ? p95 : 1;
          for (let i = 0; i < S.n; i++) {
            let b = Math.floor(S.rad[i] / norm * SPIN_BINS);
            if (!(b >= 0)) b = 0; else if (b >= SPIN_BINS) b = SPIN_BINS - 1;
            S.bin[i] = b;
          }
          S.selected = -1; S.hover = -1;
          cacheRingColor();
          // Color quantization (<=24 buckets, weighted k-means over the
          // distinct colors) + sprite build — the only construction site;
          // draw() consumes ready-made sprites and never allocates.
          for (let i = 0; i < S.n; i++) nbParseColor(colors[i], S.rgbBuf, i * 3);
          let needBuild = !S.pal || S.palLight !== S.light;
          if (!needBuild && assignColorIdx(S.n) > NB_PAL_REBUILD_D2) needBuild = true;
          if (needBuild) {
            const oldPal = S.pal, oldK = S.palN;
            buildPalette(S.n);
            // Sprites whose bucket center barely moved can be reused — keeps
            // streaming palette rebuilds cheap. A palette size change
            // reshuffles the ranks, so everything is rebuilt then.
            if (oldPal && oldK === S.palN && S.glowMips) {
              const pal = S.pal;
              for (let c = 0; c < S.palN; c++) {
                const drift = Math.abs(pal[c * 3] - oldPal[c * 3]) +
                  Math.abs(pal[c * 3 + 1] - oldPal[c * 3 + 1]) +
                  Math.abs(pal[c * 3 + 2] - oldPal[c * 3 + 2]);
                if (drift < 8) continue;
                S.glowMips[c] = null;
                for (let v2 = 0; v2 < 64; v2++) S.spikeMips[c * 64 + v2] = null;
              }
            } else if (S.glowMips) {
              S.glowMips.fill(null); S.spikeMips.fill(null);
            }
            assignColorIdx(S.n);
          }
          buildSprites(S.n);
          // No synchronous draw: mark dirty and let the anim loop paint
          // within one frame (a chunk used to pay a full extra redraw).
          if (!S.n) g.clearRect(0, 0, canvas.width, canvas.height);
          dirty = true;
          ensureAnim();
        },
        setHits(indices) { S.hits = indices && indices.size > 0 ? indices : null; S.selected = -1; dirty = true; ensureAnim(); },
        setSelected(i) { S.selected = i; dirty = true; ensureAnim(); },
        setSpin(v) {
          const n = Number(v);
          const next = Number.isFinite(n) && n > 0 ? Math.min(4, n) : 0;
          if (next === 0 && S.spin !== 0) prValid = false; // phase moved while spinning
          S.spin = next;
          dirty = true; ensureAnim();
        },
        detach() {
          if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
          canvas.removeEventListener('pointerdown', onDown);
          canvas.removeEventListener('pointermove', onMove);
          canvas.removeEventListener('pointerup', onUp);
          canvas.removeEventListener('pointerleave', onLeave);
          canvas.removeEventListener('wheel', onWheel);
        },
      };
    }

    // ---------------------------------------------------------------- styles
    const pad = { padding: 20 };
    const padSm = { padding: 16 };
    const labelStyle = {
      display: 'block', fontSize: 12, lineHeight: '20px', fontWeight: 600,
      color: 'var(--dsw-alias-label-secondary)', margin: '16px 0 4px',
    };
    const inputStyle = {
      width: '100%', boxSizing: 'border-box', padding: '8px 10px', fontSize: 13,
      color: 'var(--dsw-alias-label-primary)',
      background: 'var(--dsw-alias-bg-layer-1)',
      // No border here: base paint lives in the .dshq-field CSS rule — inline
      // border would kill the hover/focus border feedback (2026-12-03).
      borderRadius: 'var(--dsw-radius-xl, 8px)', outline: 'none',
    };
    const buttonStyle = {
      padding: '6px 12px', fontSize: 12, cursor: 'pointer',
      borderRadius: 'var(--dsw-radius-xl, 8px)',
      color: 'var(--dsw-alias-label-primary)',
      // No background/border here: base paint lives in the .dshq-btn CSS rule.
      // Inline styles beat any stylesheet selector, so keeping them inline
      // would kill the hover/active tints (found by review, 2026-12-03).
    };
    const noteStyle = { fontSize: 12, color: 'var(--dsw-alias-label-tertiary)', marginTop: 16 };
    const muted = { fontSize: 12, color: 'var(--dsw-alias-label-tertiary)' };
    const iconTile = {
      width: 30, height: 30, borderRadius: 'var(--dsw-radius-xl, 8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'color-mix(in srgb, ' + BRAND + ' 14%, transparent)', flexShrink: 0,
    };
    const rowStyle = (hovered) => ({
      display: 'flex', alignItems: 'center', gap: 10,
      width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontSize: 13,
      cursor: 'pointer', textAlign: 'left',
      border: '1px solid var(--dsw-alias-border-l3)',
      borderRadius: 'var(--dsw-radius-xl, 8px)',
      // Rest state omits background (undefined → React drops the property)
      // so the .dshq-btn class base paint applies and the CSS :active press
      // tint can fire — an always-present inline background would kill it.
      background: hovered ? 'var(--dsw-alias-interactive-bg-hover)' : undefined,
      color: 'var(--dsw-alias-label-primary)',
      transition: 'background 120ms ease',
    });
    const cardStyle = {
      border: '1px solid var(--dsw-alias-border-l3)',
      borderRadius: 'var(--dsw-radius-xl, 8px)',
      background: 'var(--dsw-alias-bg-layer-1)',
      padding: '10px 12px', overflowWrap: 'anywhere',
    };
    const statRow = { display: 'flex', gap: 16, flexWrap: 'wrap', margin: '10px 0' };
    const stat = (label, value) => h('div', { style: { fontSize: 12 } },
      h('span', { style: { color: 'var(--dsw-alias-label-tertiary)', marginRight: 6 } }, label),
      h('span', { style: { color: 'var(--dsw-alias-label-primary)', fontWeight: 600 } }, String(value)));

    function Field({ label, value, onChange, placeholder, type }) {
      return h('label', null,
        h('span', { style: labelStyle }, label),
        h('input', {
          className: 'dshq-field',
          style: inputStyle, value, placeholder,
          type: type ?? 'text', spellCheck: false,
          onChange: (event) => onChange(event.target.value),
        }));
    }

    // Styled <select>: same visual language as Field's text inputs. The
    // native dropdown arrow is hidden (appearance:none) and replaced by a
    // theme-token chevron that can't steal clicks (pointerEvents:none).
    function SelectField({ label, value, onChange, children }) {
      return h('label', null,
        h('span', { style: labelStyle }, label),
        h('div', { style: { position: 'relative' } },
          h('select', {
            className: 'dshq-field',
            style: Object.assign({}, inputStyle, {
              appearance: 'none', WebkitAppearance: 'none',
              paddingRight: 30, cursor: 'pointer', height: 36,
            }),
            value, onChange: (e) => onChange(e.target.value),
          }, children),
          h('span', {
            style: {
              position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
              fontSize: 10, lineHeight: 1, pointerEvents: 'none',
              color: 'var(--dsw-alias-label-tertiary)',
            },
          }, '▾')));
    }

    // Inline <select> for the nebula toolbar: same appearance:none + chevron
    // language as SelectField, but sized to sit inside the toolbar row (no
    // field label, compact padding). Both toolbar dropdowns (collection
    // picker, galaxy shape) render through this one helper so their box
    // height, radius and arrow can never drift apart again — before this,
    // the shape dropdown was native while the collection picker was styled,
    // and the two sat side by side visibly mismatched.
    function InlineSelect({ value, title, onChange, style, children }) {
      return h('div', { style: { position: 'relative', display: 'inline-flex', alignItems: 'center' } },
        h('select', {
          className: 'dshq-field',
          style: Object.assign({}, inputStyle, {
            width: 'auto', maxWidth: 260, padding: '5px 26px 5px 8px', fontSize: 12,
            appearance: 'none', WebkitAppearance: 'none', cursor: 'pointer',
            textOverflow: 'ellipsis',
          }, style),
          value, title, onChange: (e) => onChange(e.target.value),
        }, children),
        h('span', {
          style: {
            position: 'absolute', right: 9, fontSize: 10, lineHeight: 1,
            pointerEvents: 'none', color: 'var(--dsw-alias-label-tertiary)',
          },
        }, '▾'));
    }

    // Spin control: a slider (0..4, step 0.05) next to a number box. Both
    // cover the same range so they never contradict each other. The label is
    // plain text rather than a <label>: a <label> wrapping two controls makes
    // a click on the text drive the slider and overwrite the typed value.
    function SpinField({ label, value, onChange, placeholder }) {
      const n = Number(value);
      const num = Number.isFinite(n) ? n : 0;
      const sliderMax = 4;
      return h('div', null,
        h('span', { style: labelStyle }, label),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
          h('input', {
            type: 'range', min: 0, max: sliderMax, step: 0.05, 'aria-label': label,
            value: Math.max(0, Math.min(sliderMax, num)),
            style: { flex: 1, minWidth: 120, accentColor: BRAND, cursor: 'pointer' },
            onChange: (e) => onChange(String(Math.round(Number(e.target.value) * 100) / 100)),
          }),
          h('input', {
            type: 'text', inputMode: 'decimal', 'aria-label': label,
            className: 'dshq-field',
            style: Object.assign({}, inputStyle, { width: 84, flexShrink: 0 }),
            value, placeholder, spellCheck: false,
            onChange: (e) => onChange(e.target.value),
          }),
          h('span', { style: { fontSize: 13, color: 'var(--dsw-alias-label-tertiary)' } }, '×')));
    }

    function errorBox(t, message) {
      return h('div', {
        style: {
          fontSize: 12, lineHeight: '18px', color: '#d0453c', marginTop: 12,
          border: '1px solid #d0453c', borderRadius: 'var(--dsw-radius-xl, 8px)', padding: '8px 10px',
        },
      },
        t('fetchFail') + ': ' + message);
    }

    // ---------------------------------------------------------------- icons
    // Qdrant logo mark (via Simple Icons, CC0). Drawn in currentColor unless
    // an explicit color is given (guide card uses the brand red).
    function QdrantIcon(props) {
      return h('svg', {
        viewBox: '0 0 24 24', width: props?.size ?? 16, height: props?.size ?? 16,
        fill: props?.color ?? 'currentColor', 'aria-hidden': true,
        style: { display: 'block', flexShrink: 0 },
      },
        h('path', { d: 'm12 16.5 3.897-2.25v-4.5L12 7.5 8.103 9.75v4.5zM1.607 18 12 24l3.897-2.25v-4.5L12 19.5l-6.495-3.75v-7.5L12 4.5l6.495 3.75v15L22.393 21V6L12 0 1.607 6Z' }));
    }

    function ChevronIcon(props) {
      return h('svg', {
        viewBox: '0 0 16 16', width: props?.size ?? 14, height: props?.size ?? 14,
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.5,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        style: { display: 'block', flexShrink: 0, opacity: 0.5 },
      },
        h('path', { d: 'm6 3.5 4.5 4.5L6 12.5' }));
    }

    // ------------------------------------------------------------ tab chrome
    // The tab chip: icon + name, same seat the terminal uses for its live title.
    function QdrantTitle({ useTabInfo }) {
      const { tab } = useTabInfo();
      return [
        h(QdrantIcon, { size: 13, color: BRAND, key: 'icon' }),
        h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, tab.title),
      ];
    }

    // ------------------------------------------------------------ components
    function CollectionRow({ t, config, name, count, onOpen }) {
      const [hovered, setHovered] = React.useState(false);

      return h('button', {
        className: 'dshq-btn', // row already hovers via rowStyle; this adds the press feedback
        style: rowStyle(hovered), onClick: () => onOpen(name),
        onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false),
        title: t('openDetail'),
      },
        h('span', { style: iconTile }, h(QdrantIcon, { size: 16, color: BRAND })),
        h('span', { style: { fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, name),
        h('span', { style: { flex: 1 } }),
        count === COUNT_FAILED
          ? h('span', { style: muted, title: t('countUnavailable') }, '—')
          : h('span', { style: muted }, count === null ? '…' : String(count)),
        h(ChevronIcon, null));
    }

    // Point counts are fetched in one batched pass (small concurrency limit)
    // and memoized per connection, instead of one uncoordinated request per
    // row. Refresh clears the cache; switching connection changes the key.
    const countCache = new Map(); // `${baseUrl}|${name}` -> points | COUNT_FAILED
    // Shown in the row when the detail call failed. Deliberately not `null`:
    // `null` is the "no number yet" state ('…'), and a server that just refused
    // the call must not look like one that is still answering (BUGLIST B45).
    const COUNT_FAILED = -1;
    function countsCacheKey(config, name) {
      return config.baseUrl + '|' + name;
    }
    // "The cached count for this key is known to be stale." Module-level on
    // purpose: it outlives the collection list being unmounted, which is what
    // makes a write performed while the sidebar tab is closed show a fresh
    // count the next time the tab opens.
    //
    // It is a COUNTER, not a flag, because fetches are not serialized: two
    // passes can be in flight for the same key (a mount pass plus the one the
    // data-changed listener just started), and a plain flag let the older pass
    // clear a mark it had never observed -- which parks a stale number in the
    // cache with nothing left to refetch it (BUGLIST B45). Every pass stamps
    // the value it saw before its request; only the stamp the current value
    // still carries is allowed to write and clear.
    const countDirty = new Map(); // `${baseUrl}|${name}` -> revision
    const countMarkSeq = { n: 0 }; // module-level so a remount cannot reset it
    function markCountsDirty(baseUrl, name) {
      countDirty.set(baseUrl + '|' + name, ++countMarkSeq.n);
    }
    // One network fetch per key at a time. A second caller awaits the running
    // promise instead of opening a parallel request for the same collection.
    // `fresh` forces a new request: a marked key must not ride along on a
    // request that may have been issued before the write that marked it.
    const countInflight = new Map(); // key -> Promise<number | undefined>
    // When the last attempt failed, so a retry can be rate-limited. Without a
    // clock a dead server would be re-probed once per collection per mount.
    const countFailedAt = new Map(); // key -> epoch ms
    const COUNT_RETRY_MS = 30000;
    // Which pass is allowed to write a key's result. Passes run concurrently
    // (mount + data-changed), so "the mark I saw is still the mark" is not
    // enough: a pass that saw NO mark and settles after a marked pass already
    // cleaned up would look current too. Only the pass that stamped last may
    // publish.
    const countWriteToken = new Map(); // key -> token
    const countTokenSeq = { n: 0 };
    function fetchCount(config, name, key, fresh) {
      const running = countInflight.get(key);
      if (running && !fresh) return running;
      const p = fetchCollectionDetail(config, name).then(
        (d) => {
          // `points_count` is `integer | null` in Qdrant's own schema: null
          // means "the server did not publish a number yet", not "the call
          // failed". Only a missing / non-numeric-able value counts as failure
          // (BUGLIST B45). A numeric string is accepted because proxies
          // occasionally rewrite large integers as strings.
          const raw = d ? d.points_count : undefined;
          const n = typeof raw === 'number' ? raw
            : (typeof raw === 'string' && raw.trim() !== '') ? Number(raw) : NaN;
          if (Number.isFinite(n) && n >= 0) {
            countFailedAt.delete(key);
            return n;
          }
          countFailedAt.set(key, Date.now());
          return COUNT_FAILED;
        },
        () => {
          countFailedAt.set(key, Date.now());
          return COUNT_FAILED;
        });
      countInflight.set(key, p);
      // Always released, failures included: the cache keeps the failure, the
      // release only allows a later pass to try again. Identity-checked so a
      // newer request for the same key is not evicted by an older one.
      const release = () => { if (countInflight.get(key) === p) countInflight.delete(key); };
      p.then(release, release);
      return p;
    }
    async function fetchCounts(config, names, onProgress, isCancelled) {
      const concurrency = 3;
      let cursor = 0;
      const worker = async () => {
        while (cursor < names.length) {
          if (isCancelled()) return;
          const name = names[cursor++];
          const key = countsCacheKey(config, name);
          const mark = countDirty.get(key);
          // Dirty beats cached: a known-stale value is refetched, and the old
          // number stays on screen until the new one lands (no "…" flicker).
          // A failed value stays retryable, but not on every pass: one dead
          // round-trip should not leave a row blank forever, and a dead server
          // should not be hammered once per collection per mount.
          const failedRecently = countCache.get(key) === COUNT_FAILED
            && Date.now() - (countFailedAt.get(key) || 0) < COUNT_RETRY_MS;
          const stale = countDirty.has(key) || (countCache.get(key) === COUNT_FAILED && !failedRecently);
          if (countCache.has(key) && !stale) continue;
          const token = ++countTokenSeq.n;
          countWriteToken.set(key, token);
          const value = await fetchCount(config, name, key, mark !== undefined);
          // A cancelled pass must not publish: its request may have been issued
          // before a "refresh" cleared the cache, so writing it back would plant
          // an out-of-date number (or a stale failure stamp) on a row the new
          // pass then skips as "already cached" (BUGLIST B45).
          if (isCancelled()) return;
          // A newer pass owns this key now: either it re-marked the key while
          // our request was in flight (fresh revision), or it simply started
          // after us and has not finished yet. Either way our value is history.
          if (countWriteToken.get(key) !== token) continue;
          if (countDirty.get(key) !== mark) continue;
          countCache.set(key, value);
          countDirty.delete(key);
          onProgress();
        }
      };
      await Promise.all(Array.from({ length: Math.min(concurrency, names.length) }, worker));
    }

    function CollectionList({ t, config, onOpen }) {
      const [items, setItems] = React.useState(null);
      const [error, setError] = React.useState(null);
      const [reload, setReload] = React.useState(0);
      const [countTick, setCountTick] = React.useState(0);
      // Refs for the data-changed listener below. That effect runs with [] deps
      // so it must not close over `items`/`config`: a state dependency would
      // re-subscribe on every list and count change, and each re-subscribe is a
      // chance to fire a duplicate fetch.
      const configRef = React.useRef(config);
      const itemsRef = React.useRef(items);
      const aliveRef = React.useRef(true);
      configRef.current = config;
      itemsRef.current = items;
      const [createOpen, setCreateOpen] = React.useState(false);
      const [nName, setNName] = React.useState('');
      const [nDim, setNDim] = React.useState('1024');
      const [nDistance, setNDistance] = React.useState('Cosine');
      const [notice, setNotice] = React.useState(null); // {kind:'ok'|'error', text}

      const submitCreate = async () => {
        const size = Number(nDim);
        if (nName.trim() === '' || !Number.isInteger(size) || size <= 0) {
          setNotice({ kind: 'error', text: '集合名不能为空，维度必须是正整数' });
          return;
        }
        setNotice({ kind: 'busy' });
        try {
          await createCollection(config, nName.trim(), size, nDistance);
          setNotice({ kind: 'ok', text: t('created') });
          setCreateOpen(false); setNName('');
          setReload((n) => n + 1);
        } catch (e) {
          setNotice({ kind: 'error', text: (e && e.message) || String(e) });
        }
      };

      const createForm = !createOpen ? null : h('div', { style: Object.assign({}, cardStyle, { marginBottom: 10 }) },
        h('div', { style: { fontSize: 13, fontWeight: 600, marginBottom: 4 } }, t('createTitle')),
        h(Field, { label: t('newNameLabel'), value: nName, onChange: setNName, placeholder: 'my_collection' }),
        h(Field, { label: t('newDimLabel'), value: nDim, onChange: setNDim, placeholder: '1024' }),
        h('label', null,
          h('span', { style: labelStyle }, t('newDistanceLabel')),
          h('select', {
            className: 'dshq-field',
            style: inputStyle, value: nDistance,
            onChange: (e) => setNDistance(e.target.value),
          },
            h('option', { value: 'Cosine' }, 'Cosine'),
            h('option', { value: 'Euclid' }, 'Euclid'),
            h('option', { value: 'Dot' }, 'Dot'),
            h('option', { value: 'Manhattan' }, 'Manhattan'))),
        h('div', { style: { marginTop: 12 } },
          h('button', { className: 'dshq-btn', style: buttonStyle, onClick: submitCreate }, t('create'))));

      const noticeLine = notice === null ? null
        : notice.kind === 'busy' ? h('div', { key: 'n-b', style: muted }, t('loading'))
        : notice.kind === 'ok' ? h('div', { key: 'n-o', style: { fontSize: 12, color: '#2e8b46', margin: '6px 0 0' } }, notice.text)
        : h('div', { key: 'n-e', style: { fontSize: 12, color: '#d0453c', margin: '6px 0 0' } }, notice.text);

      React.useEffect(() => {
        let alive = true;
        setError(null); setItems(null);
        if (reload > 0) countCache.clear();
        (async () => {
          try {
            const list = await fetchCollections(config);
            if (!alive) return;
            setItems(list);
            if (list.length > 0) {
              await fetchCounts(config, list.map((c) => c.name),
                () => { if (alive) setCountTick((n) => n + 1); },
                () => !alive);
            }
          } catch (e) { if (alive) setError(wrapNetError(e)); }
        })();
        return () => { alive = false; };
      }, [config.baseUrl, config.token, reload]);

      // Quiet refresh for a write that happened elsewhere (the nebula "Extract
      // chat" flow). Only point counts change, so counts are refetched in place
      // and `items` is left alone -- resetting it here would flash the whole
      // list back to "Loading…" just to replace one number per row.
      React.useEffect(() => {
        aliveRef.current = true;
        const onData = (ev) => {
          const detail = (ev && ev.detail) || {};
          const cfg = configRef.current;
          // A write made against another connection cannot touch this list.
          if (detail.baseUrl && detail.baseUrl !== cfg.baseUrl) return;
          const list = itemsRef.current;
          // Nothing rendered yet (mount effect still in flight): fall back to the
          // normal path, which also clears the count cache on reload > 0.
          if (list === null) { setReload((n) => n + 1); return; }
          if (detail.kind !== 'points-written') { setReload((n) => n + 1); return; }
          const names = list.map((c) => c.name);
          if (names.length === 0) return;
          // Only the columns this write touched can have changed. Passing the
          // whole list made the pass walk every name, and any key already
          // cached was skipped -- correct but pointless work whose only effect
          // was a chance to hammer a server that just wrote. An unknown kind
          // falls back to the full refresh: a new kind must be registered here.
          const touched = Array.isArray(detail.collections) && detail.collections.length > 0
            ? detail.collections.filter((n) => names.indexOf(n) !== -1)
            : null;
          // The write hit a collection this snapshot has never heard of (created
          // elsewhere, or the list predates it). Refetching counts could not make
          // it appear, so fall back to the full refresh -- that is the only path
          // that re-reads the collection list itself.
          if (touched !== null && touched.length === 0) { setReload((n) => n + 1); return; }
          fetchCounts(cfg, touched || names,
            () => { if (aliveRef.current) setCountTick((n) => n + 1); },
            () => !aliveRef.current);
        };
        window.addEventListener(DATA_EVENT, onData);
        return () => { aliveRef.current = false; window.removeEventListener(DATA_EVENT, onData); };
      }, []);

      const header = h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 } },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
          h('span', { style: { fontSize: 13, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, t('collections')),
          items !== null && error === null
            ? h('span', {
              style: {
                fontSize: 11, padding: '1px 8px', borderRadius: 999,
                border: '1px solid var(--dsw-alias-border-l3)', color: 'var(--dsw-alias-label-secondary)',
              },
            }, String(items.length))
            : null),
        h('div', { style: { display: 'flex', gap: 8 } },
          h('button', { className: 'dshq-btn', style: buttonStyle, onClick: () => { setNotice(null); setCreateOpen((v) => !v); } }, t('createTitle')),
          h('button', { className: 'dshq-btn', style: buttonStyle, onClick: () => setReload((n) => n + 1) }, t('refresh'))));

      let rows;
      if (error !== null) {
        rows = [errorBox(t, error.message || String(error))];
      } else if (items === null) {
        rows = [h('div', { key: 'loading', style: muted }, t('loading'))];
      } else if (items.length === 0) {
        rows = [h('div', {
          key: 'empty', style: {
            fontSize: 12, color: 'var(--dsw-alias-label-tertiary)', textAlign: 'center',
            border: '1px dashed var(--dsw-alias-border-l3)', borderRadius: 'var(--dsw-radius-xl, 8px)',
            padding: '24px 12px',
          },
        }, t('empty'))];
      } else {
        rows = items.map((c) => h(CollectionRow, {
          key: c.name, t, config, name: c.name,
          count: countCache.has(countsCacheKey(config, c.name))
            ? countCache.get(countsCacheKey(config, c.name))
            : null,
          onOpen,
        }));
      }

      return h('div', { style: Object.assign({}, padSm, { position: 'relative' }) },
        header,
        createForm,
        noticeLine,
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } }, rows));
    }

    // Vector preview helpers for the sample list. Only the first few components
    // ever reach the DOM — a 1024-dim vector is never rendered whole. Accepts
    // both a plain float array and Qdrant's named-vector object ({name: [...]}).
    const VECTOR_PREVIEW = 8;
    function shortVectorNumber(n) {
      if (typeof n !== 'number' || !Number.isFinite(n)) return String(n);
      return String(Number(n.toFixed(4)));
    }
    function vectorLines(vec) {
      // null = the server sent no vector for this point; otherwise one entry
      // per vector: name '' for an unnamed vector, else the named-vector key.
      if (vec === undefined || vec === null) return null;
      const out = [];
      const push = (name, v) => {
        if (!Array.isArray(v)) return;
        out.push({ name, head: v.slice(0, VECTOR_PREVIEW).map(shortVectorNumber), dim: v.length });
      };
      if (Array.isArray(vec)) push('', vec);
      else if (typeof vec === 'object') Object.keys(vec).forEach((k) => push(k, vec[k]));
      return out;
    }

    function CollectionDetail({ t, config, name, onBack }) {
      const [detail, setDetail] = React.useState(null);
      const [sample, setSample] = React.useState(null);
      const [error, setError] = React.useState(null);
      const [withVector, setWithVector] = React.useState(false);
      const [sampleWithVectors, setSampleWithVectors] = React.useState(false);
      const [vectorBusy, setVectorBusy] = React.useState(false);
      const [vectorError, setVectorError] = React.useState(null);
      const sampleSeq = React.useRef(0);
      const [filterText, setFilterText] = React.useState('');
      const [appliedFilter, setAppliedFilter] = React.useState(null);
      const [filterError, setFilterError] = React.useState(null);
      const [query, setQuery] = React.useState('');
      const [searching, setSearching] = React.useState(false);
      const [results, setResults] = React.useState(null);
      const [searchError, setSearchError] = React.useState(null);
      const [embWizardOpen, setEmbWizardOpen] = React.useState(false);
      const [deleteArmed, setDeleteArmed] = React.useState(false);
      const [indexField, setIndexField] = React.useState('');
      const [indexType, setIndexType] = React.useState(PAYLOAD_INDEX_TYPES[0]);
      const [indexBusy, setIndexBusy] = React.useState(false);
      const [indexError, setIndexError] = React.useState(null);
      const [indexNotice, setIndexNotice] = React.useState(null);
      const [indexDeleteArmed, setIndexDeleteArmed] = React.useState(null);

      const applyFilter = () => {
        setFilterError(null);
        try {
          setAppliedFilter(parseFilter(filterText));
        } catch (e) {
          setFilterError((e && e.message) || String(e));
        }
      };

      React.useEffect(() => {
        let alive = true;
        sampleSeq.current += 1;
        setError(null); setDetail(null); setSample(null);
        setWithVector(false); setSampleWithVectors(false); setVectorBusy(false); setVectorError(null);
        (async () => {
          try {
            const d = await fetchCollectionDetail(config, name);
            if (!alive) return;
            setDetail(d);
            try {
              const points = await fetchSamplePoints(config, name, false, appliedFilter);
              if (alive) setSample(points);
            } catch (e) { if (alive) setSample({ error: e }); }
          } catch (e) { if (alive) setError(wrapNetError(e)); }
        })();
        return () => { alive = false; };
      }, [config.baseUrl, config.token, name, appliedFilter]);

      // 显示/隐藏向量只影响样例的向量行：「隐藏」立即生效、只改本地状态，不重拉数据；
      // 「显示」在本次已取过向量时直接复用，否则单独取一次带向量的样例。
      const toggleVectors = async () => {
        if (vectorBusy) return;
        setVectorError(null);
        if (withVector) { setWithVector(false); return; }
        setWithVector(true);
        if (sampleWithVectors || !Array.isArray(sample) || sample.length === 0) return;
        const seq = sampleSeq.current;
        setVectorBusy(true);
        try {
          const points = await fetchSamplePoints(config, name, true, appliedFilter);
          if (seq !== sampleSeq.current) return;
          setSample(points); setSampleWithVectors(true);
        } catch (e) {
          if (seq !== sampleSeq.current) return;
          setWithVector(false);
          setVectorError((e && e.message) || String(e));
        } finally {
          if (seq === sampleSeq.current) setVectorBusy(false);
        }
      };

      const runSearch = async () => {
        if (query.trim() === '' || searching) return;
        // No embedding service yet: open the wizard instead of searching.
        if (!embReady) { setEmbWizardOpen(true); return; }
        setSearching(true); setSearchError(null); setResults(null);
        try {
          const vector = await embedText(config, query);
          const found = await searchPoints(config, name, vector, appliedFilter);
          setResults(found);
        } catch (e) {
          setSearchError(e && e.message === 'NEED_EMB_CONFIG' ? t('searchNeedsEmb')
            : (e && e.message) || String(e));
        } finally {
          setSearching(false);
        }
      };

      const runDelete = async () => {
        if (!deleteArmed) { setDeleteArmed(true); return; }
        try {
          await deleteCollection(config, name);
          onBack();
        } catch (e) {
          setError(wrapNetError(e));
          setDeleteArmed(false);
        }
      };

      // Payload index management (build 20261219-72): wait=true returns once
      // the operation is applied, so the refetch below already reflects it.
      const createIndex = async () => {
        if (indexBusy) return;
        const field = indexField.trim();
        if (field === '') return;
        setIndexBusy(true); setIndexError(null); setIndexNotice(null);
        try {
          await createPayloadIndex(config, name, field, indexType);
          setIndexField(''); setIndexNotice(t('payloadIndexCreated', { field }));
          setDetail(await fetchCollectionDetail(config, name));
        } catch (e) {
          setIndexError(wrapNetError(e));
        } finally {
          setIndexBusy(false);
        }
      };

      const removeIndex = async (field) => {
        if (indexBusy) return;
        if (indexDeleteArmed !== field) { setIndexDeleteArmed(field); return; }
        setIndexBusy(true); setIndexError(null); setIndexNotice(null);
        try {
          await deletePayloadIndex(config, name, field);
          setIndexDeleteArmed(null); setIndexNotice(t('payloadIndexDeleted', { field }));
          setDetail(await fetchCollectionDetail(config, name));
        } catch (e) {
          setIndexDeleteArmed(null);
          setIndexError(wrapNetError(e));
        } finally {
          setIndexBusy(false);
        }
      };

      const vcfg = detail && detail.config && detail.config.params && detail.config.params.vectors;
      const dim = vcfg && typeof vcfg.size === 'number' ? vcfg.size
        : (vcfg && typeof vcfg === 'number' ? vcfg : null);

      const embReady = config.embUrl.trim() !== '' && config.embModel.trim() !== '';

      // Derived detail stats (build 20261218-71): distance, optimizer state and
      // vector-index progress read straight off GET /collections/{name}.
      const distanceText = vcfg && typeof vcfg.distance === 'string' ? vcfg.distance : null;
      const osRaw = detail && detail.optimizer_status;
      const osText = osRaw === undefined || osRaw === null ? null
        : typeof osRaw === 'string' ? osRaw : JSON.stringify(osRaw);
      const optOk = osText === 'ok';
      const idxN = Number(detail && detail.indexed_vectors_count);
      const totalN = Number(detail && detail.points_count);
      const idxOk = Number.isFinite(idxN) && Number.isFinite(totalN) && totalN > 0;
      const idxPct = idxOk ? Math.min(100, Math.round((idxN / totalN) * 100)) : null;
      // 0 indexed with a healthy optimizer just means little data: say so
      // instead of showing a bare (and misleading) 0%.
      const idxText = idxOk ? (idxN === 0 && optOk
        ? t('indexedVectorsLow', { indexed: idxN, total: totalN })
        : t('indexedVectorsValue', { indexed: idxN, total: totalN, pct: idxPct })) : null;

      // The wizard opens on a search attempt, so the standing hint line is
      // not needed here; errors render as plain red text.
      const searchPart = h('div', { style: { marginTop: 14 } },
        h('div', { style: { display: 'flex', gap: 8 } },
          h('input', {
            className: 'dshq-field',
            style: inputStyle, value: query, placeholder: t('searchPlaceholder'),
            spellCheck: false,
            onChange: (e) => setQuery(e.target.value),
            onKeyDown: (e) => { if (e.key === 'Enter') runSearch(); },
          }),
          h('button', { className: 'dshq-btn', style: buttonStyle, onClick: runSearch }, searching ? t('searching') : t('searchGo'))),
        searchError !== null ? h('div', { style: { fontSize: 12, color: '#d0453c', margin: '8px 0 0' } }, searchError) : null,
        results !== null && (results.length === 0
          ? h('div', { style: Object.assign({}, muted, { margin: '8px 0 0' }) }, t('noResults'))
          : h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 } },
            results.map((r) => h('div', { key: String(r.id), style: cardStyle },
              h('div', { style: muted }, 'id: ' + String(r.id) + ' · ' + t('score') + ': ' + (typeof r.score === 'number' ? r.score.toFixed(4) : String(r.score))),
              r.payload !== undefined && r.payload !== null
                ? h('pre', {
                  style: {
                    margin: '6px 0 0', fontSize: 11, lineHeight: '16px',
                    color: 'var(--dsw-alias-label-secondary)', whiteSpace: 'pre-wrap',
                  },
                }, t('payload') + ': ' + JSON.stringify(r.payload, null, 1))
                : null)))));

      const filterPart = h('div', { style: { marginTop: 14 } },
        h('input', {
          className: 'dshq-field',
          style: inputStyle, value: filterText, placeholder: t('filterLabel'),
          spellCheck: false,
          onChange: (e) => setFilterText(e.target.value),
          onKeyDown: (e) => { if (e.key === 'Enter') applyFilter(); },
          onBlur: applyFilter,
        }),
        filterError !== null ? h('div', { style: { fontSize: 12, color: '#d0453c', marginTop: 6 } }, filterError) : null);

      // Vector preview lines (build 20261218-71): first few components only,
      // monospace, tertiary color — theme-safe and never the whole 1024 floats.
      const vectorStyle = {
        marginTop: 4,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: 11, lineHeight: '16px',
        color: 'var(--dsw-alias-label-tertiary)',
        whiteSpace: 'pre-wrap', overflowWrap: 'anywhere',
      };
      const vectorNodeList = (vec) => {
        const lines = vectorLines(vec);
        if (lines === null) {
          return [h('div', { key: '?', style: vectorStyle },
            t('vectorPrefix') + t('vectorNameSep') + ' ' + t('vectorOmitted'))];
        }
        return lines.map((vl) => h('div', { key: vl.name === '' ? '?' : vl.name, style: vectorStyle },
          (vl.name === '' ? t('vectorPrefix') : t('vectorPrefix') + ' ' + vl.name + t('vectorNameSep'))
          + ' ' + (vl.head === null
            ? t('vectorOmitted')
            : vl.head.join(', ') + (vl.dim > VECTOR_PREVIEW ? ' …' : '') + t('vectorDims', { n: vl.dim }))));
      };

      let samplePart;
      if (sample === null) {
        samplePart = h('div', { style: muted }, t('loading'));
      } else if (sample.error) {
        samplePart = errorBox(t, sample.error.message || String(sample.error));
      } else if (sample.length === 0) {
        samplePart = h('div', { style: muted }, t('noSample'));
      } else {
        // Structured sample card (build 20261220-80): UUID on its own muted
        // line, body text from the payload's text field with real line breaks
        // (no JSON shell or escapes), other fields collapsed into small tags.
        // content first, then text — same precedence as hitPayloadText, and
        // textKey below must stay in sync so the body field never also shows
        // up as a tag.
        const textOf = (payload) => {
          if (payload === null || payload === undefined) return '';
          if (typeof payload === 'string') return payload;
          if (typeof payload === 'object' && typeof payload.content === 'string') return payload.content;
          if (typeof payload === 'object' && typeof payload.text === 'string') return payload.text;
          return '';
        };
        const stringTag = (v) => (typeof v === 'string' ? v : (typeof v === 'number' || typeof v === 'boolean' ? String(v) : null));
        const sampleRowStyle = {
          padding: '10px 12px', fontSize: 12, lineHeight: '18px',
          borderBottom: '1px solid var(--dsw-alias-border-l3)', overflowWrap: 'anywhere',
        };
        const sampleIdStyle = {
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 11, lineHeight: '16px', color: 'var(--dsw-alias-label-tertiary)',
          marginBottom: 4, userSelect: 'text',
        };
        const sampleBodyStyle = {
          color: 'var(--dsw-alias-label-primary)',
          whiteSpace: 'pre-wrap',
          display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        };
        const tagStyle = {
          display: 'inline-block', padding: '0 6px', marginRight: 6, marginTop: 6,
          fontSize: 11, lineHeight: '16px', borderRadius: 4,
          color: 'var(--dsw-alias-label-secondary)',
          background: 'var(--dsw-alias-interactive-bg-hover)',
          maxWidth: '100%',
        };
        const cards = sample.map((p) => {
          const pl = p.payload;
          const text = textOf(pl);
          const textKey = typeof pl === 'object' && pl !== null && typeof pl.content === 'string' ? 'content'
            : (typeof pl === 'object' && pl !== null && typeof pl.text === 'string' ? 'text' : null);
          const tags = typeof pl === 'object' && pl !== null
            ? Object.keys(pl).filter((k) => k !== textKey).sort()
            : [];
          const shownTags = tags.slice(0, 6);
          const more = tags.length - shownTags.length;
          const tagLabel = (k) => {
            const v = stringTag(pl[k]);
            return k + ': ' + (v === null ? '…' : v);
          };
          const body = text !== ''
            ? h('div', { style: sampleBodyStyle, title: text }, text)
            : h('div', { style: Object.assign({}, muted, { whiteSpace: 'pre-wrap' }) },
              typeof pl === 'object' && pl !== null ? t('sampleNoText') : (pl === null || pl === undefined ? '' : String(pl)));
          return h('div', { key: p.id, style: sampleRowStyle },
            h('div', { style: sampleIdStyle }, String(p.id)),
            body,
            shownTags.length > 0 ? h('div', { style: { marginTop: 2 } },
              shownTags.map((k) => h('span', { key: k, style: tagStyle, title: k + ': ' + JSON.stringify(pl[k]) }, tagLabel(k))),
              more > 0 ? h('span', { style: tagStyle }, t('sampleMoreFields', { n: more })) : null) : null,
            withVector && sampleWithVectors ? vectorNodeList(p.vector) : null);
        });
        samplePart = h('div', null,
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
            h('div', { style: labelStyle }, t('sample')),
            h('div', { style: { display: 'flex', gap: 8 } },
              h('button', {
                className: 'dshq-btn', style: buttonStyle,
                disabled: vectorBusy, onClick: toggleVectors,
              }, withVector ? t('hideVectors') : t('showVectors')))),
          vectorError !== null ? h('div', { style: { fontSize: 12, color: '#d0453c', margin: '6px 0 0' } }, vectorError) : null,
          h('div', {
            style: {
              border: '1px solid var(--dsw-alias-border-l3)',
              borderRadius: 'var(--dsw-radius-xl, 8px)', overflow: 'hidden',
              background: 'var(--dsw-alias-bg-layer-1)',
            },
          }, cards));
      }

      // Payload index panel (build 20261219-72): create + per-row delete.
      const schemaRows = (() => {
        const psRaw = detail && detail.payload_schema;
        const ps = psRaw && typeof psRaw === 'object' && !Array.isArray(psRaw) ? psRaw : null;
        const fields = ps ? Object.keys(ps).sort() : [];
        if (fields.length === 0) {
          return h('div', { style: Object.assign({}, muted, { padding: '6px 0 0' }) }, t('payloadSchemaEmpty'));
        }
        return h('div', {
          style: {
            border: '1px solid var(--dsw-alias-border-l3)',
            borderRadius: 'var(--dsw-radius-xl, 8px)', overflow: 'hidden',
            background: 'var(--dsw-alias-bg-layer-1)',
          },
        }, fields.map((f) => {
          const info = ps[f] && typeof ps[f] === 'object' ? ps[f] : {};
          const dataType = info.data_type !== undefined && info.data_type !== null ? String(info.data_type) : null;
          const fieldPts = Number(info.points);
          return h('div', {
            key: f,
            style: {
              display: 'flex', alignItems: 'center', gap: 10, padding: '7px 10px',
              fontSize: 12, borderBottom: '1px solid var(--dsw-alias-border-l3)',
            },
          },
            h('span', { style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: 'var(--dsw-alias-label-secondary)' } }, f),
            dataType !== null ? h('span', { style: { color: 'var(--dsw-alias-label-tertiary)' } }, dataType) : null,
            Number.isFinite(fieldPts) ? h('span', { style: { color: 'var(--dsw-alias-label-tertiary)' } }, t('payloadSchemaPoints', { n: fieldPts })) : null,
            h('span', { style: { flex: 1 } }),
            h('button', {
              className: 'dshq-btn', style: buttonStyle, disabled: indexBusy,
              onClick: () => removeIndex(f),
            }, indexDeleteArmed === f ? t('payloadIndexConfirmDelete') : t('payloadIndexDelete')));
        }));
      })();

      const indexPart = h('div', {
        style: {
          border: '1px solid var(--dsw-alias-border-l3)',
          borderRadius: 'var(--dsw-radius-xl, 8px)',
          padding: '10px 12px', marginTop: 14, overflowWrap: 'anywhere',
        },
      },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } },
          h('div', { style: labelStyle }, t('payloadSchema')),
          h('select', {
            className: 'dshq-field',
            style: Object.assign({}, inputStyle, { width: 'auto' }),
            value: indexType, disabled: indexBusy,
            onChange: (e) => setIndexType(e.target.value),
          }, PAYLOAD_INDEX_TYPES.map((tp) => h('option', { key: tp, value: tp }, tp))),
          h('input', {
            className: 'dshq-field', style: inputStyle, value: indexField,
            placeholder: t('payloadIndexFieldPlaceholder'), spellCheck: false,
            disabled: indexBusy,
            onChange: (e) => setIndexField(e.target.value),
            onKeyDown: (e) => { if (e.key === 'Enter') createIndex(); },
          }),
          h('button', {
            className: 'dshq-btn', style: buttonStyle, disabled: indexBusy,
            onClick: () => createIndex(),
          }, indexBusy ? t('payloadIndexBusy') : t('payloadIndexCreate'))),
        indexError !== null ? h('div', { style: { fontSize: 12, color: '#d0453c', margin: '6px 0 0' } }, indexError.message || String(indexError)) : null,
        indexNotice !== null ? h('div', { style: { fontSize: 12, color: '#2e8b46', margin: '6px 0 0' } }, indexNotice) : null,
        h('div', { style: { marginTop: 8 } }, schemaRows));

      return h('div', { style: padSm },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 } },
          h('button', { className: 'dshq-btn', style: buttonStyle, onClick: onBack }, '← ' + t('backToList')),
          h('span', { style: { flex: 1 } }),
          h('button', {
            className: 'dshq-btn',
            style: Object.assign({}, buttonStyle, deleteArmed ? { color: '#d0453c', borderColor: '#d0453c' } : null),
            onClick: runDelete,
            title: t('deleteBtn'),
          }, deleteArmed ? t('confirmDelete') : t('deleteBtn'))),
        error !== null
          ? errorBox(t, error.message || String(error))
          : detail === null
            ? h('div', { style: muted }, t('loading'))
            : h('div', null,
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, margin: '12px 0 2px' } },
                h('span', { style: iconTile }, h(QdrantIcon, { size: 16, color: BRAND })),
                h('span', { style: { fontSize: 14, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, name)),
              h('div', { style: statRow },
                stat(t('pointsCount'), detail.points_count ?? '?'),
                dim !== null ? stat(t('vectorDim'), dim) : null,
                detail.status ? stat(t('status'), detail.status) : null,
                distanceText !== null ? stat(t('distanceLabel'), distanceText) : null,
                idxOk ? stat(t('indexedVectorsLabel'), idxText) : null,
                osText !== null ? h('div', { style: { fontSize: 12 } },
                  h('span', { style: { color: 'var(--dsw-alias-label-tertiary)', marginRight: 6 } }, t('optimizerStatus')),
                  h('span', { style: { color: optOk ? '#2e8b46' : '#d0453c', fontWeight: 600 } }, osText)) : null),
              indexPart,
              searchPart,
              filterPart,
              samplePart),
        embWizardOpen ? h(EmbOnboard, { t, onDone: () => setEmbWizardOpen(false) }) : null);
    }

    // ------------------------------------------------------- right-bar body
    // One-line running-code stamp, repeated on every surface a user might
    // look at: the version was previously only in the transient "loading"
    // text, which is gone by the time anything renders, so there was no way to
    // confirm which build was live without devtools.
    const buildStampStyle = {
      paddingTop: 10,
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      fontSize: 10.5, lineHeight: '14px',
      color: 'var(--dsw-alias-label-tertiary)', opacity: 0.75,
      userSelect: 'text',
    };

    function BuildStamp({ style }) {
      return h('div', { style: Object.assign({}, buildStampStyle, style || {}) },
        'v' + VERSION + ' · ' + BUILD);
    }

    function QdrantBody({ t }) {
      const [config, setConfig] = React.useState(readConfig);
      const [selected, setSelected] = React.useState(null);
      const scrollRef = React.useRef(null);
      React.useEffect(() => {
        const refresh = () => setConfig(readConfig());
        window.addEventListener(STORE_KEY, refresh);
        return () => window.removeEventListener(STORE_KEY, refresh);
      }, []);
      // The stamp rides in normal flow at the very end of the scroll container,
      // not pinned to the bottom.
      const stamp = h('div', { style: { padding: '2px 14px 10px' } }, h(BuildStamp, null));
      // Scroll container (B52): host .tabBody is height:100% + overflow:hidden,
      // so the plugin root must flex to the pane height and scroll itself.
      // No position:relative here — the EmbOnboard overlay relies on the host
      // paneBody as its containing block to cover the whole pane.
      const scrollRoot = { flex: '1 1 auto', minHeight: 0, minWidth: 0, overflowY: 'auto', overflowX: 'hidden' };
      // The root div is reused across list ↔ detail, so reset its scroll on view
      // change: otherwise opening a collection from a scrolled list lands mid-page.
      React.useEffect(() => {
        if (scrollRef.current !== null) scrollRef.current.scrollTop = 0;
      }, [selected]);
      if (!isConfigured(config)) {
        return h('div', { style: scrollRoot, ref: scrollRef },
          h('div', { style: pad },
            h('span', { style: iconTile }, h(QdrantIcon, { size: 20, color: BRAND })),
            h('div', { style: { fontSize: 14, fontWeight: 600, color: 'var(--dsw-alias-label-primary)', margin: '12px 0 6px' } }, t('notConfiguredTitle')),
            h('div', { style: { fontSize: 13, lineHeight: '20px', color: 'var(--dsw-alias-label-secondary)' } }, t('notConfiguredBody'))),
          stamp);
      }
      const badUrl = urlProblem(config);
      if (badUrl !== '') {
        return h('div', { style: scrollRoot, ref: scrollRef },
          h('div', { style: pad },
            h('div', { style: { fontSize: 14, fontWeight: 600, color: '#d0453c', margin: '12px 0 6px' } }, badUrl),
            h('div', { style: { fontSize: 13, lineHeight: '20px', color: 'var(--dsw-alias-label-secondary)' } }, t('notConfiguredBody'))),
          stamp);
      }
      return h('div', { style: scrollRoot, ref: scrollRef },
        selected !== null
          ? h(CollectionDetail, { t, config, name: selected, onBack: () => setSelected(null) })
          : h(CollectionList, { t, config, onOpen: setSelected }),
        stamp);
    }

    // ------------------------------------------------------- settings page
    function QdrantSettings({ t, close }) {
      const initial = readConfig();
      const [baseUrl, setBaseUrl] = React.useState(() => initial.baseUrl);
      const [token, setToken] = React.useState(() => initial.token);
      const [embUrl, setEmbUrl] = React.useState(() => initial.embUrl);
      const [embModel, setEmbModel] = React.useState(() => initial.embModel);
      const [embKey, setEmbKey] = React.useState(() => initial.embKey);
      const [embProto, setEmbProto] = React.useState(() => initial.embProto);
      const [nebPoints, setNebPoints] = React.useState(() => String(clampQuota(initial.nebulaMaxPoints)));
      const [nebSpin, setNebSpin] = React.useState(() => String(clampSpin(initial.nebulaSpin)));
      // Section-scoped status: { kind: 'ok'|'error'|'busy'|'saved', text }
      const [qStatus, setQStatus] = React.useState(null);
      const [eStatus, setEStatus] = React.useState(null);
      const [nStatus, setNStatus] = React.useState(null);
      const statusColor = (s) => s === null ? undefined
        : s.kind === 'ok' || s.kind === 'saved' ? '#2e8b46'
        : s.kind === 'busy' ? 'var(--dsw-alias-label-tertiary)'
        : '#d0453c';

      const saveQdrant = () => {
        const problem = urlProblem({ baseUrl });
        if (problem !== '') { setQStatus({ kind: 'error', text: problem }); return; }
        writeConfig(Object.assign(readConfig(), { baseUrl, token }));
        setQStatus({ kind: 'saved', text: t('saved') });
      };
      const testQdrant = async () => {
        if (baseUrl.trim() === '') { setQStatus({ kind: 'error', text: t('enterUrl') }); return; }
        const problem = urlProblem({ baseUrl });
        if (problem !== '') { setQStatus({ kind: 'error', text: problem }); return; }
        setQStatus({ kind: 'busy', text: t('testing') });
        try {
          await testConnection({ baseUrl, token });
          setQStatus({ kind: 'ok', text: t('testOk') });
        } catch (error) {
          setQStatus({ kind: 'error', text: t('testFail') + ': ' + (error && error.message ? error.message : String(error)) });
        }
      };

      const saveEmb = () => {
        if (embUrl.trim() !== '') {
          const embProblem = urlProblem({ baseUrl: embUrl });
          if (embProblem !== '') { setEStatus({ kind: 'error', text: embProblem.replace('Base URL', 'Embedding Base URL') }); return; }
          if (embModel.trim() === '') { setEStatus({ kind: 'error', text: '请填写 Embedding 模型名（或清空 URL 以停用）' }); return; }
        }
        writeConfig(Object.assign(readConfig(), { embUrl, embModel, embKey, embProto }));
        setEStatus({ kind: 'saved', text: t('saved') });
      };
      const testEmb = async () => {
        if (embUrl.trim() === '' || embModel.trim() === '') { setEStatus({ kind: 'error', text: t('searchNeedsEmb') }); return; }
        setEStatus({ kind: 'busy', text: t('testing') });
        try {
          const vector = await embedText({ embUrl, embModel, embKey, embProto }, '连接测试');
          setEStatus({ kind: 'ok', text: t('testOk') + '（' + vector.length + ' 维）' });
        } catch (error) {
          setEStatus({ kind: 'error', text: t('testFail') + ': ' + (error && error.message ? error.message : String(error)) });
        }
      };

      // Nebula card: edits nebulaMaxPoints directly — the toolbar point
      // limit reads this same field.
      const saveNebula = () => {
        const p = Number(nebPoints);
        // No upper caps: whatever the user sets becomes the render limit.
        const pOk = Number.isInteger(p) && p >= 1;
        if (!pOk) { setNStatus({ kind: 'error', text: t('settingsNebulaRangeError') }); return; }
        // An empty box must not become 0: 0 means "frozen", and the user
        // clearing the field never meant that.
        const spRaw = String(nebSpin).trim();
        const sp = spRaw === '' ? NaN : Number(spRaw);
        const spOk = Number.isFinite(sp) && sp >= 0 && sp <= 4;
        if (!spOk) { setNStatus({ kind: 'error', text: t('settingsNebulaSpinError') }); return; }
        writeConfig(Object.assign(readConfig(), { nebulaMaxPoints: p, nebulaSpin: sp }));
        setNebPoints(String(p));
        setNebSpin(String(clampSpin(sp)));
        setNStatus({ kind: 'saved', text: t('saved') });
      };

      const sectionStyle = {
        border: '1px solid var(--dsw-alias-border-l3)',
        borderRadius: 'var(--dsw-radius-xl, 8px)',
        padding: '4px 14px 14px', marginTop: 14,
      };
      const actions = (status, onSave, onTest, testLabel) => h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 16 } },
        h('button', { className: 'dshq-btn', style: buttonStyle, onClick: onSave }, t('save')),
        h('button', { className: 'dshq-btn', style: buttonStyle, onClick: onTest }, testLabel),
        status !== null ? h('span', { style: { fontSize: 12, color: statusColor(status) } }, status.text) : null);

      return h('div', { style: { padding: '4px 0', maxWidth: 520 } },
        h('div', { style: sectionStyle },
          h('div', { style: { fontSize: 13, fontWeight: 600, margin: '10px 0 0' } }, t('settingsTitle')),
          h(Field, { label: t('baseUrlLabel'), value: baseUrl, onChange: setBaseUrl, placeholder: t('baseUrlPlaceholder') }),
          h(Field, { label: t('tokenLabel'), value: token, onChange: setToken, placeholder: t('tokenPlaceholder'), type: 'password' }),
          actions(qStatus, saveQdrant, testQdrant, t('test'))),
        h('div', { style: sectionStyle },
          h('div', { style: { fontSize: 13, fontWeight: 600, margin: '10px 0 0' } }, t('embTitle')),
          h(Field, { label: t('embUrlLabel'), value: embUrl, onChange: setEmbUrl, placeholder: t('embUrlPlaceholder') }),
          h(SelectField, { label: t('embProtoLabel'), value: embProto, onChange: setEmbProto },
            h('option', { value: 'openai' }, t('embProtoOpenAI')),
            h('option', { value: 'ollama' }, t('embProtoOllama')),
            h('option', { value: 'ollama-legacy' }, t('embProtoOllamaLegacy'))),
          h(Field, { label: t('embModelLabel'), value: embModel, onChange: setEmbModel, placeholder: t('embModelPlaceholder') }),
          h(Field, { label: t('embKeyLabel'), value: embKey, onChange: setEmbKey, placeholder: t('embKeyPlaceholder'), type: 'password' }),
          actions(eStatus, saveEmb, testEmb, t('embTest'))),
        h('div', { style: sectionStyle },
          h('div', { style: { fontSize: 13, fontWeight: 600, margin: '10px 0 0' } }, t('settingsNebulaTitle')),
          h(Field, { label: t('settingsNebulaPoints'), value: nebPoints, onChange: setNebPoints, placeholder: t('settingsNebulaPointsHint') }),
          h(SpinField, { label: t('settingsNebulaSpin'), value: nebSpin, onChange: setNebSpin, placeholder: '1' }),
          h('div', { style: noteStyle }, t('settingsNebulaSpinHint')),
          h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 16 } },
            h('button', { className: 'dshq-btn', style: buttonStyle, onClick: saveNebula }, t('save')),
            nStatus !== null ? h('span', { style: { fontSize: 12, color: statusColor(nStatus) } }, nStatus.text) : null)),
        h('div', { style: noteStyle }, t('storageNote')),
        h('div', {
          style: Object.assign({}, noteStyle, {
            marginTop: 10, paddingTop: 8,
            borderTop: '1px solid var(--dsw-alias-border-l3)',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 11, color: 'var(--dsw-alias-label-tertiary)',
          }),
        }, 'dsh-qdrant v' + VERSION + ' · build ' + BUILD));
    }

    // ------------------------------------------------------- nebula: views
    // Registered as a conversation.view entry: the session header gains a
    // 「星云」 tab next to 对话/轨迹, and this component owns the whole area.
    function NebulaCanvas({ coords, colors, hitIds, selected, onPickRef, spin }) {
      const ref = React.useRef(null);
      const engineRef = React.useRef(null);
      React.useEffect(() => {
        const canvas = ref.current;
        const engine = createNebulaEngine(canvas,
          (i, cx, cy) => onPickRef.current(i, cx, cy));
        engineRef.current = engine;
        const host = canvas.parentElement;
        const ro = new ResizeObserver(() => engine.resize());
        ro.observe(host);
        engine.resize();
        return () => { ro.disconnect(); engine.detach(); engineRef.current = null; };
      }, []);
      React.useEffect(() => { if (engineRef.current) engineRef.current.setData(coords, colors); }, [coords, colors]);
      React.useEffect(() => { if (engineRef.current) engineRef.current.setHits(hitIds); }, [hitIds]);
      React.useEffect(() => { if (engineRef.current) engineRef.current.setSelected(selected); }, [selected]);
      React.useEffect(() => { if (engineRef.current) engineRef.current.setSpin(spin); }, [spin]);
      return h('canvas', {
        ref,
        style: { width: '100%', height: '100%', display: 'block', cursor: 'grab', touchAction: 'none' },
      });
    }

    // ---------------------------------------------------- payload rendering
    // Payloads are shown as parsed fields, not raw JSON: text-bearing keys
    // become readable paragraphs, ISO timestamps get formatted, everything
    // else renders as a compact key–value list.
    const TEXT_KEYS = ['content', 'text', 'body', 'chunk', 'chunk_text', 'summary', 'description', 'answer', 'question'];
    const DATE_KEYS = ['timestamp', 'date', 'time', 'created_at', 'updated_at'];

    function formatPayloadValue(key, value) {
      if (value === null || value === undefined) return '—';
      if (typeof value === 'boolean') return value ? 'true' : 'false';
      if (typeof value === 'number') return String(value);
      if (typeof value === 'string') {
        if (DATE_KEYS.includes(key)) {
          const d = new Date(value);
          if (!Number.isNaN(d.getTime())) {
            const p = (x) => String(x).padStart(2, '0');
            return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
              + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
          }
        }
        return value;
      }
      try { return JSON.stringify(value, null, 1); } catch { return String(value); }
    }

    function PayloadView({ t, payload }) {
      if (!payload || typeof payload !== 'object') {
        return h('div', { style: muted }, t('payloadEmpty'));
      }
      try {
      const entries = Object.entries(payload);
      const textEntries = entries.filter(([k, v]) => TEXT_KEYS.includes(k) && typeof v === 'string' && v.length > 0);
      const rest = entries.filter(([k]) => !TEXT_KEYS.includes(k));
      const kvRow = (k, v) => h('div', { key: k, style: { display: 'flex', gap: 8, padding: '2px 0', alignItems: 'baseline' } },
        h('span', { style: { flexShrink: 0, maxWidth: '40%', fontSize: 11, color: 'var(--dsw-alias-label-tertiary)', overflowWrap: 'anywhere' } }, k),
        h('span', { style: { flex: 1, fontSize: 12, lineHeight: '18px', color: 'var(--dsw-alias-label-primary)', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' } },
          formatPayloadValue(k, v)));
      return h('div', null,
        textEntries.map(([k, v]) => h('div', { key: k, style: { marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: 'var(--dsw-alias-label-tertiary)', marginBottom: 2 } }, k),
          h('div', { style: { fontSize: 13, lineHeight: '21px', color: 'var(--dsw-alias-label-primary)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } }, v))),
        rest.map(([k, v]) => kvRow(k, v)));
      } catch (err) {
        return h('pre', {
          style: { margin: 0, fontSize: 11, whiteSpace: 'pre-wrap', color: '#d0453c', overflowWrap: 'anywhere' },
        }, 'payload render error: ' + (err && err.message));
      }
    }

    // Error boundary so a render bug shows its message inline instead of
    // blanking the whole view (the user cannot open devtools).
    class NebulaBoundary extends React.Component {
      constructor(props) { super(props); this.state = { err: null }; }
      static getDerivedStateFromError(err) { return { err }; }
      render() {
        if (this.state.err) {
          return h('div', { style: Object.assign({}, pad, { color: '#d0453c', fontSize: 12, lineHeight: '18px', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }) },
            '[dsh-qdrant] render error:\n' + (this.state.err && this.state.err.stack
              ? this.state.err.stack
              : String(this.state.err && this.state.err.message || this.state.err)));
        }
        return this.props.children;
      }
    }

    // ---- Galaxy shape engine ----
    // Metadata set (30 typical morphologies, researched from astronomy
    // references): docs/galaxy-shapes.json is the documented source of this
    // inlined list. Each entry: random per load, one galaxy per collection.
    const GALAXY_SHAPES = [
      { id: 'elliptical-e0', zh: '球状椭圆星系', kind: 'elliptical', params: { flatness: 0.05, bulge: 1.0, axisRatio: 1.0 } },
      { id: 'elliptical-e4', zh: '中等扁率椭圆星系', kind: 'elliptical', params: { flatness: 0.5, bulge: 1.0, axisRatio: 0.62 } },
      { id: 'elliptical-e7', zh: '扁平椭圆星系', kind: 'elliptical', params: { flatness: 0.9, bulge: 1.0, axisRatio: 0.32 } },
      { id: 'dwarf-spheroidal', zh: '矮椭球星系', kind: 'elliptical', params: { flatness: 0.3, bulge: 0.55, axisRatio: 0.75 } },
      { id: 'dwarf-elliptical', zh: '矮椭圆星系', kind: 'elliptical', params: { flatness: 0.4, bulge: 0.7, axisRatio: 0.7 } },
      { id: 'lenticular-face', zh: '正面透镜状星系', kind: 'lenticular', params: { flatness: 0.35, bulge: 0.75, axisRatio: 0.95 } },
      { id: 'lenticular-edge', zh: '侧向透镜状星系', kind: 'lenticular', params: { flatness: 0.92, bulge: 0.8, axisRatio: 0.3 } },
      { id: 'sombrero', zh: '草帽星系型', kind: 'lenticular', params: { flatness: 0.95, bulge: 0.95, axisRatio: 0.28 } },
      { id: 'spiral-sa', zh: '核球主导盘星系', kind: 'spiral', params: { arms: 2, tightness: 0.2, bulge: 0.9, flatness: 0.85, armWidth: 0.15 } },
      { id: 'spiral-sb', zh: '宏象旋涡星系', kind: 'spiral', params: { arms: 2, tightness: 0.55, bulge: 0.45, flatness: 0.9, armWidth: 0.4 } },
      { id: 'spiral-sc', zh: '松散旋涡星系', kind: 'spiral', params: { arms: 2, tightness: 0.9, bulge: 0.12, flatness: 0.9, armWidth: 0.55 } },
      { id: 'spiral-flocculent', zh: '絮状旋涡星系', kind: 'spiral', params: { arms: 4, tightness: 0.65, bulge: 0.1, flatness: 0.9, armWidth: 0.3 } },
      { id: 'spiral-multi-arm', zh: '多臂旋涡星系', kind: 'spiral', params: { arms: 3, tightness: 0.5, bulge: 0.25, flatness: 0.9, armWidth: 0.45 } },
      { id: 'spiral-lsb', zh: '低表面亮度盘星系', kind: 'spiral', params: { arms: 2, tightness: 0.35, bulge: 0.05, flatness: 0.8, armWidth: 0.8 } },
      { id: 'spiral-edge-on', zh: '侧向旋涡星系', kind: 'spiral', params: { arms: 2, tightness: 0.5, bulge: 0.55, flatness: 0.97, armWidth: 0.2 } },
      { id: 'barred-sba', zh: '紧卷棒旋星系', kind: 'barred-spiral', params: { arms: 2, tightness: 0.2, bulge: 0.6, flatness: 0.9, armWidth: 0.25, barLength: 0.35, barWidth: 0.25 } },
      { id: 'barred-sbb', zh: '经典棒旋星系', kind: 'barred-spiral', params: { arms: 2, tightness: 0.55, bulge: 0.35, flatness: 0.9, armWidth: 0.4, barLength: 0.55, barWidth: 0.2 } },
      { id: 'barred-sbc', zh: '松散棒旋星系', kind: 'barred-spiral', params: { arms: 2, tightness: 0.85, bulge: 0.1, flatness: 0.9, armWidth: 0.5, barLength: 0.6, barWidth: 0.15 } },
      { id: 'barred-ring', zh: '棒旋环状星系', kind: 'barred-spiral', params: { arms: 2, tightness: 0.45, bulge: 0.4, flatness: 0.9, armWidth: 0.35, barLength: 0.5, barWidth: 0.2 } },
      { id: 'ring-hoag', zh: '核心环状星系', kind: 'ring', params: { ringRadius: 0.55, ringWidth: 0.25, bulge: 0.85, flatness: 0.9 } },
      { id: 'ring-cartwheel', zh: '车轮星系', kind: 'ring', params: { ringRadius: 0.85, ringWidth: 0.18, bulge: 0.1, flatness: 0.85 } },
      { id: 'irregular-lmc', zh: '矮不规则星系', kind: 'irregular', params: { lumps: 4, spread: 0.5, flatness: 0.55 } },
      { id: 'irregular-peculiar', zh: '特殊不规则星系', kind: 'irregular', params: { lumps: 6, spread: 0.8, flatness: 0.3 } },
      { id: 'irregular-hi-cloud', zh: '氢云不规则星系', kind: 'irregular', params: { lumps: 3, spread: 0.9, flatness: 0.2 } },
      { id: 'clumpy-starburst', zh: '团块状星暴星系', kind: 'clumpy', params: { clumps: 8, spread: 0.7 } },
      { id: 'clumpy-blue-dwarf', zh: '蓝致密矮星系', kind: 'clumpy', params: { clumps: 4, spread: 0.35 } },
      { id: 'filament-tadpole', zh: '蝌蚪星系', kind: 'filament', params: { bends: 1, thickness: 0.25 } },
      { id: 'filament-tidal', zh: '双潮汐尾星系', kind: 'filament', params: { bends: 2, thickness: 0.35 } },
      { id: 'double-core-antennae', zh: '触须星系（并合双核）', kind: 'double-core', params: { separation: 0.45, bridge: 0.6 } },
      { id: 'double-core-merger', zh: '晚期并合双核星系', kind: 'double-core', params: { separation: 0.15, bridge: 0.9 } },
    ];

    function mulberry32(seed) {
      let a = seed >>> 0;
      return function () {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function hashStr(s) {
      let h = 2166136261;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    }

    // galaxy-samplers.js — 星系形状 3D 点采样器（零依赖，纯 JS，ESM）
    // 集成方：把本文件顶层代码复制进无模块 IIFE 即可使用 GALAXY_KIND_SAMPLERS。
    // 采样器签名：sampler(params, n, rand) -> Float32Array(n*3)，坐标尺度约 [-1,1]。

    const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

    // 标准正态（Box-Muller），只依赖传入 rand
    function gauss(rand) {
      let u = 0, v = 0;
      while (u <= 1e-12) u = rand();
      while (v <= 1e-12) v = rand();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }

    // 指数分布：盘面径向密度 exp(-r/rl)，用逆变换法
    function expRadius(rand, scale) {
      const u = clamp01(rand());
      return -Math.log(1 - u * 0.995) * scale;
    }

    // 高斯核球：核球/团块，中心密度最高
    function gaussianBall(rand, rx, ry, rz) {
      return [gauss(rand) * rx, gauss(rand) * ry, gauss(rand) * rz];
    }

    function bulgePoint(rand, bulge, flat) {
      const r = gaussianBall(rand, 0.22 + bulge * 0.5, (0.2 + bulge * 0.42) * flat, 0.22 + bulge * 0.5);
      return r;
    }

    // 通用：盘 + 核球混合采样；bulgeFrac 是核球点占比
    function diskPlusBulge(n, rand, opts) {
      const out = new Float32Array(n * 3);
      const bulgeFrac = clamp01(opts.bulge);
      for (let i = 0; i < n; i++) {
        let x, y, z;
        if (rand() < bulgeFrac) {
          [x, y, z] = bulgePoint(rand, bulgeFrac, opts.flat);
        } else {
          const r = expRadius(rand, 0.55 + (1 - opts.flat) * 0.35);
          const th = rand() * Math.PI * 2;
          x = Math.cos(th) * r;
          z = Math.sin(th) * r;
          y = gauss(rand) * 0.06 * (1 - opts.flat) + gauss(rand) * 0.04;
          // 边缘略厚
          y *= 1 + r * 1.2;
        }
        out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
      }
      return out;
    }

    function ellipseAxis(rand, axisRatio) {
      return axisRatio; // x 方向半径比例（axisRatio<1 时为扁长椭球）
    }

    const GALAXY_KIND_SAMPLERS = {
      elliptical(params, n, rand) {
        const p = params || {};
        const flatness = clamp01(p.flatness ?? 0.5);
        const bulge = clamp01(p.bulge ?? 0.4);
        const axisRatio = clamp(p.axisRatio ?? 1, 0.3, 1);
        const out = diskPlusBulge(n, rand, { bulge: 0.25 + bulge * 0.55, flat: clamp01(1 - flatness * 0.9) });
        // 椭球化：按半径方向收缩 x，整体压扁
        for (let i = 0; i < n; i++) {
          const o = i * 3;
          out[o] *= axisRatio;
          out[o + 1] *= 1 - flatness * 0.75;
          out[o + 2] *= 1 - flatness * 0.75;
        }
        for (let i = 0; i < n * 3; i++) out[i] *= 0.62; // 归一化：3σ 尾巴收进 [-1,1]
        return out;
      },

      lenticular(params, n, rand) {
        const p = params || {};
        const flatness = clamp01(p.flatness ?? 0.7);
        const bulge = clamp01(p.bulge ?? 0.7);
        const axisRatio = clamp(p.axisRatio ?? 1, 0.3, 1);
        // 大核球（占比高）+ 很薄的盘
        const bulgeFrac = 0.4 + bulge * 0.35;
        const out = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          let x, y, z;
          if (rand() < bulgeFrac) {
            [x, y, z] = bulgePoint(rand, bulgeFrac, 1);
            y *= 1 - flatness * 0.55; // 核球也被压扁
          } else {
            const r = expRadius(rand, 0.6);
            const th = rand() * Math.PI * 2;
            x = Math.cos(th) * r;
            z = Math.sin(th) * r;
            y = gauss(rand) * 0.03 * (1 - flatness * 0.7);
          }
          const o = i * 3;
          out[o] = x * axisRatio;
          out[o + 1] = y * (1 - flatness * 0.8);
          out[o + 2] = z * axisRatio;
        }
        return out;
      },

      spiral(params, n, rand) {
        const p = params || {};
        const arms = Math.round(clamp(p.arms ?? 2, 2, 4));
        const tightness = clamp01(p.tightness ?? 0.5);
        const bulge = clamp01(p.bulge ?? 0.35);
        const flatness = clamp01(p.flatness ?? 0.8);
        const armWidth = clamp01(p.armWidth ?? 0.35);
        const B = 3.2 + (1 - tightness) * 4.5; // 对数螺旋卷紧系数
        const out = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          let x, y, z;
          if (rand() < bulge) {
            [x, y, z] = bulgePoint(rand, bulge, clamp01(flatness * 0.5 + 0.3));
          } else {
            // 70% 落在旋臂上，30% 盘面背景
            if (rand() < 0.72) {
              const arm = Math.floor(rand() * arms);
              const t = Math.pow(rand(), 0.65); // 内密外疏
              const r = 0.18 + t * 0.85;
              const th = Math.log(r / 0.15 + 1) * B + (arm * Math.PI * 2) / arms;
              const w = gauss(rand) * (0.04 + armWidth * 0.16) * (0.6 + r);
              x = Math.cos(th) * r + Math.cos(th + Math.PI / 2) * w;
              z = Math.sin(th) * r + Math.sin(th + Math.PI / 2) * w;
            } else {
              const r = expRadius(rand, 0.5);
              const th = rand() * Math.PI * 2;
              x = Math.cos(th) * r;
              z = Math.sin(th) * r;
            }
            y = gauss(rand) * 0.05 * (1 - flatness * 0.8);
          }
          const o = i * 3;
          out[o] = x; out[o + 1] = y; out[o + 2] = z;
        }
        return out;
      },

      "barred-spiral"(params, n, rand) {
        const p = params || {};
        const arms = Math.round(clamp(p.arms ?? 2, 2, 4));
        const tightness = clamp01(p.tightness ?? 0.5);
        const bulge = clamp01(p.bulge ?? 0.3);
        const flatness = clamp01(p.flatness ?? 0.8);
        const armWidth = clamp01(p.armWidth ?? 0.35);
        const barLength = clamp01(p.barLength ?? 0.5);
        const barWidth = clamp01(p.barWidth ?? 0.3);
        const B = 3.2 + (1 - tightness) * 4.5;
        const halfBar = 0.25 + barLength * 0.5;
        const out = new Float32Array(n * 3);
        const bulgeFrac = bulge * 0.45;
        for (let i = 0; i < n; i++) {
          let x, y, z;
          if (rand() < bulgeFrac) {
            [x, y, z] = bulgePoint(rand, bulgeFrac, clamp01(flatness * 0.5 + 0.3));
            // 核球略压向棒方向
            x *= 1 + barLength * 0.5;
          } else {
            const pick = rand();
            if (pick < 0.28) {
              // 中央棒：两端最亮 —— 双峰均匀段
              const end = rand() < 0.5 ? 1 : -1;
              const along = end * (0.18 + rand() * (halfBar - 0.18)) * (Math.pow(rand(), 0.5) * 0.4 + 0.6);
              x = along;
              z = gauss(rand) * (0.03 + barWidth * 0.12);
              y = gauss(rand) * 0.04 * (1 - flatness * 0.8);
            } else {
              // 旋臂从棒端起旋
              const arm = Math.floor(rand() * arms);
              const t = rand();
              const r = halfBar + t * 0.8;
              const th = Math.log(r / halfBar + 0.2) * B + (arm * Math.PI * 2) / arms;
              const w = gauss(rand) * (0.03 + armWidth * 0.14) * (0.5 + t * 0.9);
              const sx = Math.cos(th + Math.PI / 2) * w, sz = Math.sin(th + Math.PI / 2) * w;
              x = Math.cos(th) * r + sx;
              z = Math.sin(th) * r + sz;
              y = gauss(rand) * 0.05 * (1 - flatness * 0.8);
            }
          }
          const o = i * 3;
          out[o] = x; out[o + 1] = y; out[o + 2] = z;
        }
        return out;
      },

      ring(params, n, rand) {
        const p = params || {};
        const ringRadius = clamp01(p.ringRadius ?? 0.7);
        const ringWidth = clamp01(p.ringWidth ?? 0.25);
        const bulge = clamp01(p.bulge ?? 0.1);
        const flatness = clamp01(p.flatness ?? 0.9);
        const R = 0.45 + ringRadius * 0.55;
        const out = new Float32Array(n * 3);
        const bulgeFrac = bulge * 0.25;
        for (let i = 0; i < n; i++) {
          let x, y, z;
          if (rand() < bulgeFrac) {
            [x, y, z] = bulgePoint(rand, bulgeFrac, 1);
          } else {
            const th = rand() * Math.PI * 2;
            // 环向密度高斯分布（内缘略陡）
            const dr = gauss(rand) * (0.03 + ringWidth * 0.22);
            const r = R + dr;
            x = Math.cos(th) * r;
            z = Math.sin(th) * r;
            y = gauss(rand) * 0.05 * (1 - flatness * 0.85);
            // 环上小团块感：局部聚集
            if (rand() < 0.15) {
              const c = Math.floor(rand() * 8) * (Math.PI * 2 / 8);
              x = Math.cos(c + gauss(rand) * 0.2) * r;
              z = Math.sin(c + gauss(rand) * 0.2) * r;
            }
          }
          const o = i * 3;
          out[o] = x; out[o + 1] = y; out[o + 2] = z;
        }
        return out;
      },

      irregular(params, n, rand) {
        const p = params || {};
        const lumps = Math.round(clamp(p.lumps ?? 4, 2, 8));
        const spread = clamp01(p.spread ?? 0.5);
        const flatness = clamp01(p.flatness ?? 0.6);
        // 固定一批团块中心，点按权重分配到各团块（大团块更多点）
        const centers = [];
        for (let k = 0; k < lumps; k++) {
          const th = rand() * Math.PI * 2;
          const ph = Math.acos(rand() * 2 - 1);
          const r = (0.15 + rand() * 0.6) * (0.6 + spread * 0.8);
          centers.push({
            x: Math.sin(ph) * Math.cos(th) * r,
            y: Math.cos(ph) * r * (1 - flatness * 0.6),
            z: Math.sin(ph) * Math.sin(th) * r,
            s: 0.1 + rand() * 0.22,
            w: 0.4 + rand(),
          });
        }
        const totalW = centers.reduce((a, c) => a + c.w, 0);
        const out = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          let pick = rand() * totalW, c = centers[0];
          for (const cc of centers) { pick -= cc.w; if (pick <= 0) { c = cc; break; } }
          out[i * 3] = c.x + gauss(rand) * c.s;
          out[i * 3 + 1] = c.y + gauss(rand) * c.s * 0.8;
          out[i * 3 + 2] = c.z + gauss(rand) * c.s;
        }
        return out;
      },

      filament(params, n, rand) {
        const p = params || {};
        const bends = Math.round(clamp(p.bends ?? 2, 1, 4));
        const thickness = clamp01(p.thickness ?? 0.25);
        // 一条三次样条式的弯曲曲线（固定控制点），点沿线分布 + 高斯厚度
        const ctrl = [];
        const nSeg = bends + 1;
        for (let k = 0; k <= nSeg; k++) {
          const t = k / nSeg;
          ctrl.push({
            x: (t - 0.5) * 2.0,
            y: (t - 0.5) * 0.5 + gauss(rand) * 0.35,
            z: Math.sin(t * Math.PI * bends * 0.9 + rand() * 0.4) * (0.35 + 0.4 * (1 - Math.abs(t - 0.5) * 2)),
          });
        }
        const th = 0.015 + thickness * 0.12;
        const out = new Float32Array(n * 3);
        // Catmull-Rom 采样
        const pointAt = (u) => {
          const seg = Math.min(nSeg - 1, Math.floor(u * nSeg));
          const f = u * nSeg - seg;
          const p0 = ctrl[Math.max(0, seg - 1)], p1 = ctrl[seg], p2 = ctrl[Math.min(nSeg, seg + 1)], p3 = ctrl[Math.min(nSeg, seg + 2)];
          const f2 = f * f, f3 = f2 * f;
          const cr = (a, b, c, d) =>
            0.5 * ((2 * b) + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f2 + (-a + 3 * b - 3 * c + d) * f3);
          return [cr(p0.x, p1.x, p2.x, p3.x), cr(p0.y, p1.y, p2.y, p3.y), cr(p0.z, p1.z, p2.z, p3.z)];
        };
        for (let i = 0; i < n; i++) {
          const [cx, cy, cz] = pointAt(clamp01(rand()));
          out[i * 3] = cx + gauss(rand) * th;
          out[i * 3 + 1] = cy + gauss(rand) * th;
          out[i * 3 + 2] = cz + gauss(rand) * th;
        }
        return out;
      },

      clumpy(params, n, rand) {
        const p = params || {};
        const clumps = Math.round(clamp(p.clumps ?? 6, 3, 12));
        const spread = clamp01(p.spread ?? 0.5);
        const centers = [];
        for (let k = 0; k < clumps; k++) {
          const th = rand() * Math.PI * 2;
          const ph = Math.acos(rand() * 2 - 1);
          const r = (0.15 + rand() * 0.75) * (0.6 + spread * 0.7);
          centers.push({
            x: Math.sin(ph) * Math.cos(th) * r,
            y: Math.cos(ph) * r * 0.7,
            z: Math.sin(ph) * Math.sin(th) * r,
            s: 0.045 + rand() * 0.09,
            w: 0.5 + rand(),
          });
        }
        const totalW = centers.reduce((a, c) => a + c.w, 0);
        const out = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          let pick = rand() * totalW, c = centers[0];
          for (const cc of centers) { pick -= cc.w; if (pick <= 0) { c = cc; break; } }
          out[i * 3] = c.x + gauss(rand) * c.s;
          out[i * 3 + 1] = c.y + gauss(rand) * c.s;
          out[i * 3 + 2] = c.z + gauss(rand) * c.s;
        }
        return out;
      },

      "double-core"(params, n, rand) {
        const p = params || {};
        const separation = clamp01(p.separation ?? 0.5);
        const bridge = clamp01(p.bridge ?? 0.5);
        const sep = 0.35 + separation * 0.75;
        const out = new Float32Array(n * 3);
        const bridgeFrac = bridge * 0.3;
        for (let i = 0; i < n; i++) {
          let x, y, z;
          if (rand() < bridgeFrac) {
            // 桥接：沿两核连线的细长分布，中段略细（沙漏形由高斯自然形成）
            const t = rand();
            const bx = (t - 0.5) * 2 * sep;
            const sag = Math.sin(t * Math.PI) * 0.1; // 中段略向一侧弯
            x = bx + gauss(rand) * (0.02 + bridge * 0.05);
            y = gauss(rand) * (0.03 + bridge * 0.04) + sag * 0.3;
            z = gauss(rand) * (0.02 + bridge * 0.05);
          } else {
            // 两核：各占一半，各自高斯核 + 小盘
            const side = rand() < 0.5 ? -1 : 1;
            if (rand() < 0.7) {
              [x, y, z] = gaussianBall(rand, 0.16, 0.13, 0.16);
            } else {
              const r = expRadius(rand, 0.28);
              const th = rand() * Math.PI * 2;
              x = Math.cos(th) * r;
              z = Math.sin(th) * r;
              y = gauss(rand) * 0.05;
            }
            x += side * sep;
          }
          const o = i * 3;
          out[o] = x; out[o + 1] = y; out[o + 2] = z;
        }
        return out;
      },
    };

    // Node 测试导出（复制进 <script> 环境时删掉这一行即可）
    if (typeof module !== "undefined" && module.exports) {
      module.exports = { GALAXY_KIND_SAMPLERS };
    }


    // 未配置 Qdrant 时的引导：星云舞台上的浮动窗口，分四步点「下一步」走完
    // （① 用现成服务 ② Docker 部署 ③ 宿主机安装 ④ 验证），命令块可一键复制。
    // 内容与 docs/DEPLOY.md 保持同源口径。
    const NEBULA_ONBOARD_STEPS = 4;

    function NebulaCopyBlock({ code, copiedLabel, copyLabel }) {
      const [copied, setCopied] = React.useState(false);
      const copy = () => {
        const done = () => { setCopied(true); setTimeout(() => setCopied(false), 1600); };
        // Legacy textarea path — also the fallback when the clipboard API
        // rejects (permission denied used to end in a silent no-op).
        const legacy = () => {
          try {
            const ta = document.createElement('textarea');
            ta.value = code; ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.select();
            // execCommand signals failure by returning false (no throw) —
            // only claim success when the copy actually went through.
            if (document.execCommand('copy')) { document.body.removeChild(ta); done(); }
            else document.body.removeChild(ta);
          } catch (e) { /* selection API unavailable — user can still select manually */ }
        };
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code).then(done, legacy);
            return;
          }
        } catch (e) { /* fall through to legacy path */ }
        legacy();
      };
      return h('div', { style: { display: 'flex', alignItems: 'stretch', gap: 6, margin: '6px 0 2px' } },
        h('code', {
          style: {
            flex: 1, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 11.5, lineHeight: '18px', display: 'block',
            background: 'var(--dsw-alias-bg-layer-1)',
            border: '1px solid var(--dsw-alias-border-l3)',
            borderRadius: 6, padding: '8px 10px',
            whiteSpace: 'pre-wrap', wordBreak: 'break-all',
            color: 'var(--dsw-alias-label-primary)', userSelect: 'text', cursor: 'text',
          },
        }, code),
        h('button', {
          className: 'dshq-btn', onClick: copy,
          style: Object.assign({}, buttonStyle, { padding: '4px 10px', fontSize: 11.5, flexShrink: 0, alignSelf: 'flex-start' }),
        }, copied ? copiedLabel : copyLabel));
    }

    function NebulaOnboard({ t }) {
      const [step, setStep] = React.useState(0);
      const [cn, setCn] = React.useState(true);
      const [withToken, setWithToken] = React.useState(false);
      // 与 docs/DEPLOY.md 同源的完整可执行命令；region/token 开关只影响拼接，
      // 文案里的命令保持单行语义不变。
      const dockerPull = cn
        ? t('onboardDockerPull')
        : 'docker pull qdrant/qdrant:v1.18.3';
      const dockerRun = (() => {
        const lines = t('onboardDockerRun').split('\n');
        if (!withToken) return t('onboardDockerRun');
        const imgIdx = lines.findIndex((l) => l.indexOf('qdrant/qdrant') === 0);
        lines.splice(imgIdx, 0, '  -e QDRANT__SERVICE__API_KEY=<your-api-key> \\');
        return lines.join('\n');
      })();
      const segBtn = (label, active, onClick) => h('button', {
        className: 'dshq-btn', onClick,
        style: Object.assign({}, buttonStyle, {
          padding: '4px 10px', fontSize: 11.5,
          background: active ? '#DC244C' : undefined,
          borderColor: active ? '#DC244C' : undefined,
          color: active ? '#fff' : 'var(--dsw-alias-label-secondary)',
        }),
      }, label);
      const win = {
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
        width: 480, maxWidth: '92%', boxSizing: 'border-box',
        background: 'var(--dsw-alias-bg-layer-1)',
        border: '1px solid var(--dsw-alias-border-l3)', borderRadius: 12,
        boxShadow: '0 12px 40px rgba(0,0,0,0.35)',
        padding: '18px 20px 14px',
      };
      const titleStyle = { fontSize: 15, fontWeight: 600, margin: '0 0 4px', color: 'var(--dsw-alias-label-primary)' };
      const bodyText = { fontSize: 12.5, lineHeight: '19px', color: 'var(--dsw-alias-label-secondary)' };
      const stepTitle = { fontSize: 13, fontWeight: 600, color: 'var(--dsw-alias-label-primary)', margin: '0 0 2px' };
      const dot = (i) => ({
        width: 8, height: 8, borderRadius: '50%',
        background: i === step ? '#DC244C' : 'var(--dsw-alias-border-l3)',
        transition: 'background 0.15s',
      });
      let content = null;
      if (step === 0) content = h('div', null,
        h('div', { style: titleStyle }, t('onboardHaveTitle')),
        h('div', { style: bodyText }, t('onboardHaveBody')),
        h('div', { style: Object.assign({}, bodyText, { marginTop: 8 }) }, t('notConfiguredBody')));
      else if (step === 1) content = h('div', null,
        h('div', { style: titleStyle }, t('onboardDockerTitle')),
        h('div', { style: { display: 'flex', gap: 6, margin: '2px 0 8px' } },
          segBtn(t('onboardRegionCN'), cn, () => setCn(true)),
          segBtn(t('onboardRegionOverseas'), !cn, () => setCn(false))),
        h('div', { style: Object.assign({}, muted, { marginBottom: 2 }) }, t('onboardStepPull')),
        h(NebulaCopyBlock, { code: dockerPull, copyLabel: t('onboardCopy'), copiedLabel: t('onboardCopied') }),
        h('div', { style: Object.assign({}, muted, { margin: '6px 0 2px' }) }, t('onboardStepRun')),
        h(NebulaCopyBlock, { code: dockerRun, copyLabel: t('onboardCopy'), copiedLabel: t('onboardCopied') }),
        h('label', {
          className: 'dshq-link',
          style: { display: 'flex', alignItems: 'flex-start', gap: 6, margin: '8px 0 0', cursor: 'pointer' },
          onClick: () => setWithToken(!withToken),
        },
          h('input', { type: 'checkbox', checked: withToken, readOnly: true, style: { margin: 0, marginTop: 2 } }),
          h('span', { style: Object.assign({}, muted, { lineHeight: '16px' }) }, t('onboardNeedToken')),
          h('span', { style: Object.assign({}, muted, { marginTop: 8 }) }, withToken ? '✓' : '')),
        h('div', { style: Object.assign({}, muted, { lineHeight: '17px', marginTop: 4 }) }, t('onboardDockerNote')));
      else if (step === 2) content = h('div', null,
        h('div', { style: titleStyle }, t('onboardHostTitle')),
        h('div', { style: Object.assign({}, bodyText, { wordBreak: 'break-all' }) }, t('onboardHost')));
      else content = h('div', null,
        h('div', { style: titleStyle }, t('onboardVerifyTitle')),
        h(NebulaCopyBlock, { code: t('onboardVerify'), copyLabel: t('onboardCopy'), copiedLabel: t('onboardCopied') }),
        h('div', { style: Object.assign({}, bodyText, { marginTop: 6 }) }, t('onboardHaveBody')));
      return h('div', {
        style: {
          position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
          background: 'radial-gradient(ellipse at 50% 45%, rgba(220,36,76,0.10), rgba(0,0,0,0) 70%)',
        },
      },
        h('div', { style: win },
          h('div', { style: { fontSize: 11.5, fontWeight: 600, color: '#DC244C', letterSpacing: 0.4 } },
            'QDRANT'),
          h('div', { style: { fontSize: 14, fontWeight: 600, margin: '2px 0 10px', color: 'var(--dsw-alias-label-primary)' } },
            t('notConfiguredTitle')),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 } },
            Array.from({ length: NEBULA_ONBOARD_STEPS }, (_, i) => h('div', { key: i, style: dot(i) })),
            h('span', { style: Object.assign({}, muted, { marginLeft: 4 }) }, (step + 1) + ' / ' + NEBULA_ONBOARD_STEPS)),
          content,
          h('div', { style: { display: 'flex', justifyContent: 'space-between', marginTop: 14 } },
            h('button', {
              className: 'dshq-btn',
              style: Object.assign({}, buttonStyle, { padding: '5px 12px', visibility: step === 0 ? 'hidden' : 'visible' }),
              onClick: () => setStep(step - 1),
            }, t('onboardPrev')),
            h('button', {
              className: 'dshq-btn',
              style: Object.assign({}, buttonStyle, { padding: '5px 14px', background: '#DC244C', borderColor: '#DC244C', color: '#fff' }),
              onClick: () => setStep(step === NEBULA_ONBOARD_STEPS - 1 ? 0 : step + 1),
            }, step === NEBULA_ONBOARD_STEPS - 1 ? t('onboardFinish') : t('onboardNext')))));
    }

    // Embedding onboarding wizard: same floating-window pattern as
    // NebulaOnboard, but for the vector-embedding service. Short-lived
    // overlay — it always starts from readConfig() and only persists on
    // the explicit save in the last step.
    const EMB_ONBOARD_STEPS = 4;
    const EMB_ONBOARD_SAMPLES = {
      cloud: { url: 'https://api.siliconflow.cn/v1', model: 'BAAI/bge-m3', proto: 'openai' },
      self: { url: 'http://127.0.0.1:11434', model: 'bge-m3', proto: 'ollama' },
    };
    function EmbOnboard({ t, onDone }) {
      const [step, setStep] = React.useState(0);
      const [cloud, setCloud] = React.useState(true);
      React.useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onDone(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [onDone]);
      const initial = readConfig();
      const [embUrl, setEmbUrl] = React.useState(() => initial.embUrl);
      const [embModel, setEmbModel] = React.useState(() => initial.embModel);
      const [embKey, setEmbKey] = React.useState(() => initial.embKey);
      const [embProto, setEmbProto] = React.useState(() => initial.embProto);
      const [status, setStatus] = React.useState(null);
      // Protocol and sample fields follow the path chosen on step 2
      // (cloud→siliconflow/openai, self→ollama) unless the user explicitly
      // typed/picked a value in the form (the *Touched flags).
      const [protoTouched, setProtoTouched] = React.useState(false);
      const [urlTouched, setUrlTouched] = React.useState(false);
      const [modelTouched, setModelTouched] = React.useState(false);
      const sample = cloud ? EMB_ONBOARD_SAMPLES.cloud : EMB_ONBOARD_SAMPLES.self;
      const statusColor = status === null ? undefined
        : status.kind === 'ok' || status.kind === 'saved' ? '#2e8b46'
        : status.kind === 'busy' ? 'var(--dsw-alias-label-tertiary)'
        : '#d0453c';
      // Prefill only when the form is untouched — never overwrite what the
      // user typed (a filled URL also pins the protocol, so leave it alone).
      const fillSample = () => {
        if (embUrl.trim() !== '') return;
        setEmbUrl(sample.url);
        if (embModel.trim() === '') setEmbModel(sample.model);
        setEmbProto(sample.proto);
      };
      const validate = () => {
        if (embUrl.trim() === '' || embModel.trim() === '') return t('searchNeedsEmb');
        const problem = urlProblem({ baseUrl: embUrl });
        if (problem !== '') return problem.replace('Base URL', 'Embedding Base URL');
        return null;
      };
      const runTest = async () => {
        const problem = validate();
        if (problem !== null) { setStatus({ kind: 'error', text: problem }); return; }
        setStatus({ kind: 'busy', text: t('testing') });
        try {
          const vector = await embedText({ embUrl, embModel, embKey, embProto }, '连接测试');
          setStatus({ kind: 'ok', text: t('testOk') + '（' + vector.length + ' 维）' });
        } catch (error) {
          setStatus({ kind: 'error', text: t('testFail') + ': ' + (error && error.message ? error.message : String(error)) });
        }
      };
      const save = () => {
        const problem = validate();
        if (problem !== null) { setStatus({ kind: 'error', text: problem }); setStep(2); return; }
        // Same store + same CustomEvent as the settings page, so every
        // listener (nebula, detail search, settings form) refreshes at once.
        writeConfig(Object.assign(readConfig(), { embUrl, embModel, embKey, embProto }));
        onDone();
      };
      const segBtn = (label, active, onClick) => h('button', {
        className: 'dshq-btn', onClick,
        style: Object.assign({}, buttonStyle, {
          padding: '4px 10px', fontSize: 11.5,
          background: active ? '#DC244C' : undefined,
          borderColor: active ? '#DC244C' : undefined,
          color: active ? '#fff' : 'var(--dsw-alias-label-secondary)',
        }),
      }, label);
      const win = {
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
        width: 480, maxWidth: '92%', boxSizing: 'border-box',
        background: 'var(--dsw-alias-bg-layer-1)',
        border: '1px solid var(--dsw-alias-border-l3)', borderRadius: 12,
        boxShadow: '0 12px 40px rgba(0,0,0,0.35)',
        padding: '18px 20px 14px', zIndex: 30,
      };
      const titleStyle = { fontSize: 15, fontWeight: 600, margin: '0 0 4px', color: 'var(--dsw-alias-label-primary)' };
      const bodyText = { fontSize: 12.5, lineHeight: '19px', color: 'var(--dsw-alias-label-secondary)' };
      const label = { fontSize: 11.5, fontWeight: 600, color: 'var(--dsw-alias-label-primary)', margin: '6px 0 0' };
      const dot = (i) => ({
        width: 8, height: 8, borderRadius: '50%',
        background: i === step ? '#DC244C' : 'var(--dsw-alias-border-l3)',
        transition: 'background 0.15s',
      });
      let content = null;
      if (step === 0) content = h('div', null,
        h('div', { style: titleStyle }, t('embOnboardWhyTitle')),
        h('div', { style: bodyText }, t('embOnboardWhyBody')));
      else if (step === 1) content = h('div', null,
        h('div', { style: titleStyle }, t('embOnboardPathTitle')),
        h('div', { style: { display: 'flex', gap: 6, margin: '2px 0 8px' } },
          segBtn(t('embOnboardPathCloud'), cloud, () => setCloud(true)),
          segBtn(t('embOnboardPathSelf'), !cloud, () => setCloud(false))),
        cloud ? h('div', null,
          h('div', { style: bodyText }, t('embOnboardCloudStep')),
          h('div', { style: label }, t('embOnboardCloudUrlLabel')),
          h(NebulaCopyBlock, { code: EMB_ONBOARD_SAMPLES.cloud.url, copyLabel: t('onboardCopy'), copiedLabel: t('onboardCopied') }),
          h('div', { style: label }, t('embOnboardCloudModelLabel')),
          h(NebulaCopyBlock, { code: EMB_ONBOARD_SAMPLES.cloud.model, copyLabel: t('onboardCopy'), copiedLabel: t('onboardCopied') }),
          // Real anchor so the user lands on the official site to register
          // for the token; the webview opens external links in the browser.
          h('a', {
            className: 'dshq-link',
            href: 'https://cloud.siliconflow.cn/account/ak',
            target: '_blank', rel: 'noreferrer noopener',
            onClick: (e) => { e.stopPropagation(); },
            style: {
              display: 'inline-block', marginTop: 8, fontSize: 12.5,
              color: '#DC244C', textDecoration: 'none', cursor: 'pointer',
            },
          }, t('embOnboardCloudSite')),
          h('div', { style: Object.assign({}, bodyText, { marginTop: 6, lineHeight: '17px' }) }, t('embOnboardCloudFree')),
          h('div', { style: Object.assign({}, bodyText, { marginTop: 4, lineHeight: '17px' }) }, t('embOnboardCloudNote')))
        : h('div', null,
          h('div', { style: bodyText }, t('embOnboardSelfNote')),
          h('a', {
            className: 'dshq-link',
            href: 'https://www.runoob.com/ollama/ollama-tutorial.html',
            target: '_blank', rel: 'noreferrer noopener',
            onClick: (e) => { e.stopPropagation(); },
            style: {
              display: 'inline-block', marginTop: 4, fontSize: 12.5,
              color: '#DC244C', textDecoration: 'none', cursor: 'pointer',
            },
          }, t('embOnboardSelfTutorial')),
          h('div', { style: label }, t('embOnboardSelfPullLabel')),
          h(NebulaCopyBlock, { code: 'ollama pull bge-m3', copyLabel: t('onboardCopy'), copiedLabel: t('onboardCopied') }),
          h('div', { style: label }, t('embOnboardSelfOllamaLabel')),
          h(NebulaCopyBlock, { code: EMB_ONBOARD_SAMPLES.self.url, copyLabel: t('onboardCopy'), copiedLabel: t('onboardCopied') }),
          h('div', { style: label }, t('embOnboardSelfOpenAILabel')),
          h(NebulaCopyBlock, { code: 'http://127.0.0.1:9997/v1', copyLabel: t('onboardCopy'), copiedLabel: t('onboardCopied') }),
          h('div', { style: label }, t('embOnboardCloudModelLabel')),
          h(NebulaCopyBlock, { code: EMB_ONBOARD_SAMPLES.self.model, copyLabel: t('onboardCopy'), copiedLabel: t('onboardCopied') })),
        h('label', {
          className: 'dshq-link',
          onClick: fillSample,
          style: {
            display: 'inline-block', marginTop: 10, fontSize: 12.5,
            color: '#DC244C', textDecoration: 'underline', cursor: 'pointer',
          },
        }, t('embOnboardFill')));
      else if (step === 2) content = h('div', null,
        h('div', { style: titleStyle }, t('embOnboardFormTitle')),
        h('div', { style: Object.assign({}, bodyText, { marginBottom: 6 }) }, t('embOnboardFormHint')),
        h(Field, { label: t('embUrlLabel'), value: embUrl, onChange: (v) => { setEmbUrl(v); setUrlTouched(true); }, placeholder: t('embUrlPlaceholder') }),
        h(SelectField, { label: t('embProtoLabel'), value: embProto, onChange: (v) => { setEmbProto(v); setProtoTouched(true); } },
          h('option', { value: 'openai' }, t('embProtoOpenAI')),
          h('option', { value: 'ollama' }, t('embProtoOllama')),
          h('option', { value: 'ollama-legacy' }, t('embProtoOllamaLegacy'))),
        h(Field, { label: t('embModelLabel'), value: embModel, onChange: (v) => { setEmbModel(v); setModelTouched(true); }, placeholder: t('embModelPlaceholder') }),
        h(Field, { label: t('embKeyLabel'), value: embKey, onChange: setEmbKey, placeholder: t('embKeyPlaceholder'), type: 'password' }),
        h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 } },
          h('button', {
            className: 'dshq-btn',
            style: Object.assign({}, buttonStyle, { padding: '5px 12px' }),
            onClick: runTest,
          }, t('embTest')),
          status !== null ? h('span', { style: { fontSize: 12, color: statusColor } }, status.text) : null));
      else content = h('div', null,
        h('div', { style: titleStyle }, t('embOnboardDoneTitle')),
        h('div', { style: bodyText }, t('embOnboardDoneBody')),
        status !== null ? h('div', { style: { fontSize: 12, color: statusColor, marginTop: 6 } }, status.text) : null);
      return h('div', {
        style: {
          position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
          background: 'radial-gradient(ellipse at 50% 45%, rgba(220,36,76,0.10), rgba(0,0,0,0) 70%)',
          zIndex: 30,
        },
      },
        h('div', { style: win },
          h('div', {
            className: 'dshq-link',
            style: {
              position: 'absolute', right: 10, top: 8, cursor: 'pointer',
              fontSize: 14, lineHeight: '18px', color: 'var(--dsw-alias-label-tertiary)',
            },
            title: t('embOnboardClose'),
            onClick: onDone,
          }, '×'),
          h('div', { style: { fontSize: 11.5, fontWeight: 600, color: '#DC244C', letterSpacing: 0.4 } },
            'QDRANT'),
          h('div', { style: { fontSize: 14, fontWeight: 600, margin: '2px 0 10px', color: 'var(--dsw-alias-label-primary)', paddingRight: 18 } },
            t('embOnboardTitle')),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 } },
            Array.from({ length: EMB_ONBOARD_STEPS }, (_, i) => h('div', { key: i, style: dot(i) })),
            h('span', { style: Object.assign({}, muted, { marginLeft: 4 }) }, (step + 1) + ' / ' + EMB_ONBOARD_STEPS)),
          content,
          h('div', { style: { display: 'flex', justifyContent: 'space-between', marginTop: 14 } },
            h('button', {
              className: 'dshq-btn',
              style: Object.assign({}, buttonStyle, { padding: '5px 12px', visibility: step === 0 ? 'hidden' : 'visible' }),
              onClick: () => { setStatus(null); setStep(step - 1); },
            }, t('onboardPrev')),
            step < EMB_ONBOARD_STEPS - 1
              ? h('button', {
                className: 'dshq-btn',
                style: Object.assign({}, buttonStyle, { padding: '5px 14px', background: '#DC244C', borderColor: '#DC244C', color: '#fff' }),
                onClick: () => {
                  setStatus(null);
                  // Leaving the path step: the form lands prefilled with the
                  // chosen path's sample (empty fields only — never overwrite
                  // what the user typed), protocol follows too unless the
                  // user already picked one.
                  if (step === 1) {
                    if (!protoTouched) setEmbProto(sample.proto);
                    if (!urlTouched) setEmbUrl(sample.url);
                    if (!modelTouched) setEmbModel(sample.model);
                  }
                  setStep(step + 1);
                },
              }, t('onboardNext'))
              : h('button', {
                className: 'dshq-btn',
                style: Object.assign({}, buttonStyle, { padding: '5px 14px', background: '#DC244C', borderColor: '#DC244C', color: '#fff' }),
                onClick: save,
              }, t('save')))));
    }

    function NebulaView({ t, sessionId }) {
      const [config, setConfig] = React.useState(readConfig);
      const [collections, setCollections] = React.useState(null);
      // Single-select: the selection is always [] or [name]. A slice keeps this
      // component from ever aliasing the module-level cache array.
      const [sel, setSel] = React.useState(() => {
        const c = Array.isArray(nebulaCache.name) ? nebulaCache.name : (nebulaCache.name ? [nebulaCache.name] : []);
        return c.slice(0, 1);
      });
      const [loadError, setLoadError] = React.useState(() => nebulaCache.error);
      const [phase, setPhase] = React.useState(() => nebulaCache.phase); // idle | loading | computing | ready
      const [progress, setProgress] = React.useState(() => nebulaCache.progress);
      const [streaming, setStreaming] = React.useState(() => nebulaCache.streaming);
      const [data, setData] = React.useState(() => nebulaCache.data); // {coords, colors, points, truncated}
      const [selected, setSelected] = React.useState(-1);
      const [query, setQuery] = React.useState('');
      const [searching, setSearching] = React.useState(false);
      const [searchError, setSearchError] = React.useState(() => nebulaCache.searchError || null);
      const [embWizardOpen, setEmbWizardOpen] = React.useState(false);
      const [hitIds, setHitIds] = React.useState(() => nebulaCache.hits || null); // Set<number> of indices
      const [limit, setLimit] = React.useState(() => Math.min(clampLoadPoints(config.nebulaPoints), clampQuota(config.nebulaMaxPoints)));
      const [limitText, setLimitText] = React.useState(() => String(Math.min(clampLoadPoints(config.nebulaPoints), clampQuota(config.nebulaMaxPoints))));
      // Brief background pulse on the limit input: commitLimit intentionally
      // does nothing to the sky when the committed value equals the loaded
      // limit, and a silent no-op read as "Enter is broken" — pulse instead,
      // using the same press tint buttons get (one interaction language).
      const [limitFlash, setLimitFlash] = React.useState(false);
      React.useEffect(() => {
        if (!limitFlash) return;
        const t = setTimeout(() => setLimitFlash(false), 450);
        return () => clearTimeout(t);
      }, [limitFlash]);
      const [shapeId, setShapeId] = React.useState(() => {
        const s = readConfig().nebulaShape;
        return typeof s === 'string' && GALAXY_SHAPES.some((x) => x.id === s) ? s : 'barred-sbb';
      });
      const [selectedPayload, setSelectedPayload] = React.useState(null);
      const [payloadLoading, setPayloadLoading] = React.useState(false);

      React.useEffect(() => {
        const refresh = () => setConfig(readConfig());
        window.addEventListener(STORE_KEY, refresh);
        return () => window.removeEventListener(STORE_KEY, refresh);
      }, []);

      // Settings-card edits must reach the toolbar's live `limit` state (the
      // load callback captures it), not just after a page refresh. The stored
      // per-load amount is the source of truth: quota edits clamp it down,
      // nebulaPoints edits (commitLimit) push the new value in.
      React.useEffect(() => {
        const quota = clampQuota(config.nebulaMaxPoints);
        const stored = clampLoadPoints(config.nebulaPoints);
        setLimit(Math.min(stored, quota));
        setLimitText(String(Math.min(stored, quota)));
      }, [config.nebulaMaxPoints, config.nebulaPoints]);

      // Session-extraction state (openspec nebula-session-extract). One object
      // so the whole flow can travel through the nebulaNotify bridge as a
      // patch -- the same road the data and the search hits take (BUGLIST B06):
      // the model round-trip and the write loop keep running after a tab
      // switch, so a dialog or a result that only lived in the old instance
      // would read as "the button did nothing".
      const [extractState, setExtractState] = React.useState(
        () => Object.assign({}, nebulaCache.extractState),
      );

      // Liveness flag for this instance: React drops writes to a component that
      // is no longer mounted, so commit() must know whether the local setter is
      // still alive before using it as a fallback. True from the first render
      // (the instance exists as soon as it renders), false after unmount.
      const aliveRef = React.useRef(true);
      // Keep nebulaNotify pointing at the live view instance on every render,
      // so a load that started before a remount still drives this view's state.
      // The bridge also carries the data channel (setNebulaData): the rendered
      // cloud must reach whichever instance is mounted right now, not only the
      // one that started the load.
      React.useEffect(() => {
        aliveRef.current = true;
        const mine = {
          setPhase, setProgress, setStreaming, setLoadError,
          setNebulaData: setData, setNebulaHits: setHitIds, setNebulaSearchError: setSearchError,
          // Extraction state: the bridge setter applies a patch, so a flow that
          // started on an earlier mount still drives the dialog, the progress
          // and the result of the view that is mounted now.
          setExtractState: (patch) => setExtractState((prev) => Object.assign({}, prev, patch)),
        };
        nebulaNotify = mine;
        // Clear the bridge only if it is still ours: when the host swaps views
        // the new instance may already have registered itself, and nulling its
        // bridge would break the progress and the data channel alike.
        return () => { aliveRef.current = false; if (nebulaNotify === mine) nebulaNotify = null; };
      });

      // Search state travels the same road as the data: a search started on an
      // earlier mount must still light up the stars on the view that is
      // mounted now. The hit set holds indices into the cached point list, so
      // it stays valid across instances.
      const uHits = (v) => {
        nebulaCache.hits = v;
        if (nebulaNotify && nebulaNotify.setNebulaHits) nebulaNotify.setNebulaHits(v);
        else if (aliveRef.current) setHitIds(v);
      };
      const uSearchError = (v) => {
        nebulaCache.searchError = v;
        if (nebulaNotify && nebulaNotify.setNebulaSearchError) nebulaNotify.setNebulaSearchError(v);
        else if (aliveRef.current) setSearchError(v);
      };

      // Extraction state travels the same road as the data: a model round-trip
      // or a write loop started on an earlier mount must still update the
      // dialog / result of the view that is mounted now. With no mounted
      // instance the patch only lands in the cache, and the next mount picks
      // it up as its initial state.
      const uExtract = (patch) => {
        Object.assign(nebulaCache.extractState, patch);
        if (nebulaNotify && nebulaNotify.setExtractState) nebulaNotify.setExtractState(patch);
        else if (aliveRef.current) setExtractState((prev) => Object.assign({}, prev, patch));
      };

      // Dismiss the transient extraction toast (result / notice / error). It is
      // a "that just happened" hint, not view state: every action that changes
      // what the sky shows, and every tab switch, retires it. The three fields
      // are cleared together because the toast renders exactly one of them
      // (error > notice > result).
      //
      // Early return when all three are already empty: this runs at the top of
      // several handlers that fire on every click, and an unconditional patch
      // would spray a setState + a nebulaCache write (and a bridge call) per
      // click for no visible change.
      const clearExtractToast = () => {
        const st = nebulaCache.extractState;
        if (st.error === null && st.notice === null && st.result === null) return;
        uExtract({ error: null, notice: null, result: null });
      };

      // A one-shot toast belongs to "the action that just ran". Returning to
      // this tab is not that moment any more, so the toast starts from a clean
      // slate on every mount instead of resurrecting from the cache.
      //
      // EXCEPT when the last run left failed points: that list is the only way
      // back to them (the position already advanced, so "Extract" answers
      // "nothing new"), and a glance at the conversation would destroy it. It
      // also never auto-dismisses (see the effect below) and carries a close
      // link instead. The sessionId check keeps a failure list from one
      // conversation out of another one's view.
      React.useEffect(() => {
        const st = nebulaCache.extractState;
        const keepFailed = st.result !== null
          && st.result.failed.length > 0
          && (typeof st.result.sessionId !== 'string' || st.result.sessionId === sessionId);
        if (keepFailed) {
          if (st.error !== null || st.notice !== null) uExtract({ error: null, notice: null });
          return;
        }
        clearExtractToast();
        // The failures of THIS session are not part of the toast: they come back
        // from their own per-session slot, so a glance at the conversation (or a
        // detour through another session) no longer destroys the only copy of
        // points that never reached Qdrant.
        const kept = recallExtractFailures(sessionId);
        if (kept !== null && st.result === null) uExtract({ result: kept });
      }, [sessionId]);

      const loadCollection = React.useCallback(async (collectionNames, explicitLimit, opts) => {
        // A load replaces the sky, so the previous run's toast is stale by the
        // time the first chunk lands. Retire it before doing any work -- except
        // when this load is the follow-up to a successful write (opts.keepToast):
        // the result toast IS the report the user is waiting for, and the fresh
        // stars are its consequence, not a different moment.
        if (!(opts && opts.keepToast)) clearExtractToast();
        // Snapshot the sky this load is about to replace. Only a write-triggered
        // refresh needs it (a failure there must not blank the stage), and it
        // has to be taken BEFORE any chunk commit overwrites nebulaCache.data
        // with a partial cloud -- otherwise "restore the old sky" would restore
        // 32 stars of a half-finished load.
        const prevCloud = opts && opts.keepToast ? nebulaCache.data : null;
        // The connection that cloud came from, restored together with it: the
        // failure path below puts the old sky back, and its label must keep
        // pointing at the server it was actually loaded from.
        const prevCloudBaseUrl = nebulaLoadBaseUrl;
        const names = Array.isArray(collectionNames)
          ? collectionNames.filter((x) => typeof x === 'string' && x !== '')
          : (collectionNames ? [collectionNames] : []);
        if (names.length === 0) return;
        // The selection is the current truth, not "the last committed one":
        // a view that mounts after a tab switch restores sel from this value,
        // so it must be written as soon as the load starts — not only when a
        // chunk is committed (otherwise the toolbar and the cloud disagree).
        nebulaCache.name = names;
        // Remember WHICH connection this sky came from: reloadAfterWrite uses
        // it to refuse refreshing a write that landed on another server.
        nebulaLoadBaseUrl = config.baseUrl;
        // Module-level sequence: a load keeps committing into nebulaCache even
        // if the view is unmounted mid-flight, and is never mistaken for stale
        // after a remount (a fresh ref would reset to 0).
        const seq = ++nebulaLoadSeq;
        const cancelled = () => nebulaLoadSeq !== seq;
        // Kill any previous session's fill handle up front: a load that fails
        // or early-returns must not leave a live handle publishing points for
        // a collection the sky no longer shows (review rev2-regress M2).
        nebulaFillSession = null;
        // Every render-result goes through the session cache too, so the
        // cloud survives switching tabs while loading.
        // The cloud is published to the MOUNTED instance, not to the instance
        // that started the load: after a view swap the starter's setter is
        // dead and React drops the write (stars froze while the progress
        // counter kept climbing). The bridge carries the data channel, the
        // cache keeps the cloud for the next mount.
        const commit = (d) => {
          nebulaCache.data = d;
          nebulaCache.name = names;
          nebulaLoadBaseUrl = config.baseUrl;
          if (nebulaNotify && nebulaNotify.setNebulaData) {
            // Exactly one write: the bridge IS the mounted instance's setter.
            nebulaNotify.setNebulaData(d);
          } else if (aliveRef.current) {
            // No bridge registered yet, but this instance is still mounted:
            // fall back to the local setter.
            setData(d);
          }
          // No bridge and this instance is gone: cache only — the next mount
          // picks the cloud up from nebulaCache.data.
        };
        // Progress/phase mirrors in the session cache + forwarded to whatever
        // view instance is currently mounted (may be a later remount).
        const uPhase = (v) => { nebulaCache.phase = v; if (nebulaNotify) nebulaNotify.setPhase(v); };
        const uProgress = (v) => { nebulaCache.progress = v; if (nebulaNotify) nebulaNotify.setProgress(v); };
        const uStreaming = (v) => { nebulaCache.streaming = v; if (nebulaNotify) nebulaNotify.setStreaming(v); };
        const uError = (v) => { nebulaCache.error = v; if (nebulaNotify) nebulaNotify.setLoadError(v); };
        // Toolbar per-load amount. commitLimit() hands over the freshly typed
        // value explicitly: setLimit() is async, so the state snapshot in this
        // closure would still be the OLD number when the reload starts.
        const requested = (explicitLimit !== undefined && explicitLimit !== null) ? explicitLimit : limit;
        // A per-load amount of 0 (the first-open default) means "start empty":
        // reset to a clean idle state and skip the fetch entirely — the user
        // picks a count and loads when they want the sky filled.
        if (requested <= 0) {
          uPhase('idle'); uProgress(0); uStreaming(false); uError(null);
          // Clear the session cache too: the next mount must not resurrect
          // the old cloud when the user has explicitly zeroed the count.
          nebulaCache.data = null;
          setData(null); setSelected(-1); uHits(null); uSearchError(null);
          setSelectedPayload(null); setPayloadLoading(false);
          return;
        }
        uPhase('loading'); uProgress(0); uStreaming(true); uError(null);
        setData(null); setSelected(-1); uHits(null); uSearchError(null);
        setSelectedPayload(null); setPayloadLoading(false);
        try {
          // Effective per-load limit = toolbar amount clamped by the quota
          // (settings page). Quota is the max the user allows; the toolbar
          // picks how much this load actually fetches.
          const limit = Math.min(requested, clampQuota(readConfig().nebulaMaxPoints));
          // Preflight: fail fast on limits that cannot be processed in a
          // reasonable time. Vectors are not fetched, but the client still
          // samples the galaxy shape and re-runs spatial clustering per
          // chunk, so a huge count means an extremely slow load.
          if (limit > 500000) {
            throw new Error('点数上限 ' + limit + ' 过大：客户端需要逐块重算星系形状与聚类，数量过大会非常慢，无法完成加载。建议 ≤ 200000');
          }
          // One galaxy for the whole selection, shape drawn randomly from the
          // metadata set. Shape-directed rendering from the very first chunk:
          // every newly arrived batch is sampled from the same shape (fixed
          // scale, no reflow), so stars land on the galaxy as they stream in.
          const galaxyRand = mulberry32((Date.now() ^ hashStr(names.join('|') + limit)) >>> 0);
          const pref = readConfig().nebulaShape || 'barred-sbb';
          const shape = GALAXY_SHAPES.find((s) => s.id === pref) || GALAXY_SHAPES[0];
          const sampler = GALAXY_KIND_SAMPLERS[shape.kind] || GALAXY_KIND_SAMPLERS.elliptical;
          const shapeOf = {};
          for (const cn of names) shapeOf[cn] = shape.zh;
          let lastCoords = null, lastColors = null;
          // Data commits are time-batched: chunks arriving sooner than
          // NEBULA_COMMIT_MIN_MS still sample / cluster / color, only their
          // commit is skipped; the post-stream commit always lands. 0 → the
          // first chunk commits at once.
          const NEBULA_COMMIT_MIN_MS = 800;
          let lastCommitAt = 0;
          const gRaw = new Float32Array(limit * 3);
          let rawN = 0;
          // Incremental clustering state (see NEBULA_RECLUSTER_MIN): full
          // k-means runs are the exception; between them new stars join the
          // nearest surviving centroid. clusterLabels stays valid for the
          // prefix [0, clusterN) and centroids mirror the last full run.
          const clusterLabels = new Uint8Array(limit);
          let clusterN = 0;
          let centroids = null;   // Float64Array(centK * 3)
          let centK = 0;
          let newSince = 0;       // stars cheap-assigned since the last full run
          const colorsBuf = [];   // reused across chunks to avoid per-chunk allocs
          const kFor = (n) => Math.max(3, Math.min(NEBULA_PALETTE.length, Math.round(Math.sqrt(n / 3)) + 2));
          const fullCluster = (coords, n) => {
            const k = kFor(n);
            const labs = kmeansAssign(coords, n, k);
            clusterLabels.set(labs, 0);
            clusterN = n;
            // kmeansAssign returns labels only — derive centroid positions
            // from the fresh partition so the cheap path has something to
            // assign against.
            const sums = new Float64Array(k * 3);
            const counts = new Uint32Array(k);
            for (let i = 0; i < n; i++) {
              const L = labs[i];
              sums[L * 3] += coords[i * 3];
              sums[L * 3 + 1] += coords[i * 3 + 1];
              sums[L * 3 + 2] += coords[i * 3 + 2];
              counts[L]++;
            }
            centroids = new Float64Array(k * 3);
            for (let c = 0; c < k; c++) {
              if (counts[c]) {
                centroids[c * 3] = sums[c * 3] / counts[c];
                centroids[c * 3 + 1] = sums[c * 3 + 1] / counts[c];
                centroids[c * 3 + 2] = sums[c * 3 + 2] / counts[c];
              }
            }
            centK = k;
            newSince = 0;
          };
          const projectChunk = async (pts) => {
            try {
              if (cancelled()) return;
              const m = pts.length - rawN;
              if (m <= 0) return;
              const pos = sampler(shape.params, m, galaxyRand);
              for (let r = 0; r < m; r++) {
                gRaw[(rawN + r) * 3] = pos[r * 3];
                gRaw[(rawN + r) * 3 + 1] = pos[r * 3 + 1];
                gRaw[(rawN + r) * 3 + 2] = pos[r * 3 + 2];
              }
              rawN = pts.length;
              // Samples append into gRaw once and never move afterwards, so
              // the committed cloud can be a window over the same buffer —
              // the per-chunk full copy (O(n) alloc + memcpy) is gone and the
              // engine still reads exactly rawN*3 floats (S.n = length / 3).
              const coords = gRaw.subarray(0, rawN * 3);
              const k = kFor(rawN);
              // Cheap runs repaint only the newcomers: stars [0, clusterN)
              // kept their labels and centK, so their stored strings already
              // equal what a repaint would produce.
              let colorFrom = 0;
              if (!centroids || centK !== k || newSince >= Math.max(NEBULA_RECLUSTER_MIN, rawN >> 1)) {
                fullCluster(coords, rawN);
              } else {
                colorFrom = clusterN;
                // Cheap path: assign only the new stars to the nearest
                // surviving centroid (O(k) per star, no Lloyd iterations).
                for (let i = clusterN; i < rawN; i++) {
                  let best = 0, bestD = Infinity;
                  for (let c = 0; c < centK; c++) {
                    const dx = gRaw[i * 3] - centroids[c * 3];
                    const dy = gRaw[i * 3 + 1] - centroids[c * 3 + 1];
                    const dz = gRaw[i * 3 + 2] - centroids[c * 3 + 2];
                    const dd = dx * dx + dy * dy + dz * dz;
                    if (dd < bestD) { bestD = dd; best = c; }
                  }
                  clusterLabels[i] = best;
                }
                clusterN = rawN;
                newSince += m;
              }
              const colors = makeStarColors(clusterLabels, rawN, centK, colorsBuf, colorFrom);
              lastCoords = coords; lastColors = colors;
              // Progress keeps firing per chunk (the counter must not stall);
              // only the data commit is time-batched. A skipped chunk still
              // updated everything above, and the post-stream commit below
              // always lands the final state, so nothing is lost mid-batch.
              uProgress(rawN);
              const now = Date.now();
              if (now - lastCommitAt >= NEBULA_COMMIT_MIN_MS) {
                lastCommitAt = now;
                commit({ points: pts, truncated: false, coords, colors, collOf, shapeOf });
              }
              uPhase('ready');
            } catch (err) {
              // A superseded load must not overwrite the live load's status.
              if (cancelled()) return;
              // Surface streaming failures on-screen instead of dying silently.
              uStreaming(false);
              uError('渲染分块失败：' + ((err && err.message) || String(err)));
              uPhase('idle');
            }
          };
          // Fetch each collection in `names` sequentially, appending into one
          // shared points array; collOf tracks each point's origin. Since the
          // picker went single-select, `names` holds at most one entry and the
          // budget split below collapses to "the whole quota", but the loop is
          // kept generic so a future multi-source view can reuse it.
          const points = [];
          let truncated = false;
          const collOf = [];
          let budgets;
          try {
            const counts = await Promise.all(names.map(async (cn) => {
              const d = await fetchCollectionDetail(config, cn);
              return d && typeof d.points_count === 'number' ? d.points_count : 0;
            }));
            if (cancelled()) return;
            const total = counts.reduce((a, b) => a + b, 0);
            // Guarantee each selected collection a minimum budget so its
            // galaxy has enough stars for the shape to read — but the TOTAL
            // must never exceed the quota, so after the min-budget pass the
            // budgets are rescaled to sum exactly to `limit`.
            const MIN_BUDGET = 128;
            budgets = total > 0
              ? counts.map((c) => (c > 0 ? Math.max(Math.min(MIN_BUDGET, c), Math.round(limit * c / total)) : 0))
              : null;
            if (budgets) {
              const sum = budgets.reduce((a, b) => a + b, 0);
              if (sum > limit && sum > 0) {
                let acc = 0;
                budgets = budgets.map((b, i) => {
                  let v;
                  if (i === budgets.length - 1) v = Math.max(0, limit - acc);
                  else { v = Math.min(b, Math.floor(limit * b / sum)); acc += v; }
                  return v;
                });
              }
            }
          } catch { budgets = null; }
          if (!budgets) budgets = names.map(() => Math.max(1, Math.floor(limit / names.length)));
          // Hit-union fill (openspec nebula-search-hit-union): runSearch calls
          // this after the server-side search returns. Unloaded hit points are
          // retrieved by id, unhit loaded points are evicted from the tail
          // (same count → sky size never grows past the load limit), new
          // stars sample positions from THIS galaxy session (same shape/rand)
          // and join via the cheap clustering path. Extends the session:
          // superseded by a newer load → abort silently. Atomic: nothing is
          // mutated before the retrieval succeeds, and commit is the last
          // step — a failure leaves the previous sky and glow untouched.
          // hitIds: Set of String(id) for glow comparisons; rawHits: the
          // matching ORIGINAL id values. Qdrant point ids are u64 | UUID
          // (untagged): String()-ing a numeric id and sending it back fails
          // to deserialize (BUGLIST B39), so retrieve requests must carry
          // the raw values.
          const fillFromSearch = async (hitIds, rawHits) => {
            if (cancelled()) return null;
            const cur = nebulaCache.data;
            if (!cur || !cur.points || cur.points.length === 0 || !lastCoords) return null;
            const have = new Set(cur.points.map((p) => String(p.id)));
            // Cap the fill so the sky NEVER exceeds `limit`: evict exactly as
            // many unhit points as we add, and never more than limit allows
            // (review M1: an earlier version let kept + added grow past it).
            let hitsOnSky = 0;
            for (const p of cur.points) { if (hitIds.has(String(p.id))) hitsOnSky++; }
            const wanted = Math.min(rawHits.length, limit - hitsOnSky);
            if (wanted <= 0) return cur.points;
            const missingRaw = [];
            for (const raw of rawHits) { if (!have.has(String(raw))) missingRaw.push(raw); }
            if (missingRaw.length === 0) return cur.points;
            // Retrieve first (the only network step). Nothing below runs if
            // it throws, so failure still degrades atomically; before commit
            // only local buffers are touched, commit itself never throws.
            const retrieved = await apiPost(config, '/collections/' + encodeURIComponent(names[0]) + '/points',
              { ids: missingRaw, with_payload: true, with_vector: false });
            // The user may have hit "load" while we awaited above: a late
            // commit here would stomp the fresh streaming cloud (review M4).
            if (cancelled()) return null;
            const byId = {};
            for (const p of (Array.isArray(retrieved) ? retrieved : [])) byId[String(p.id)] = p;
            const gotAll = missingRaw.map((raw) => byId[String(raw)]).filter(Boolean);
            // Eviction candidates: unhit points scanned from the tail, at
            // most one per added point.
            const isHit = (p) => hitIds.has(String(p.id));
            const evict = new Set();
            for (let i = cur.points.length - 1; i >= 0 && evict.size < Math.min(gotAll.length, wanted); i--) {
              if (!isHit(cur.points[i])) evict.add(i);
            }
            if (evict.size === 0) return cur.points;
            const got = gotAll.slice(0, evict.size);
            const m = got.length;
            const keptPoints = [], keptCollOf = [];
            for (let i = 0; i < cur.points.length; i++) {
              if (evict.has(i)) continue;
              keptPoints.push(cur.points[i]);
              keptCollOf.push(cur.collOf ? cur.collOf[i] : names[0]);
            }
            const keptN = keptPoints.length;
            // keptN + m = cur.points.length <= limit (evict.size === m).
            // Compact coords/labels for the kept prefix (removed indices leave
            // holes; survivors shift left to close the gaps, order preserved).
            let w = 0;
            for (let i = 0; i < cur.points.length; i++) {
              if (evict.has(i)) continue;
              if (w !== i) {
                gRaw[w * 3] = gRaw[i * 3];
                gRaw[w * 3 + 1] = gRaw[i * 3 + 1];
                gRaw[w * 3 + 2] = gRaw[i * 3 + 2];
                clusterLabels[w] = clusterLabels[i];
              }
              w++;
            }
            clusterN = Math.min(clusterN, keptN);
            rawN = keptN;
            // Newcomers sample from the live session and cheap-join the
            // nearest surviving centroid (same quality path as streaming).
            const pos = sampler(shape.params, m, galaxyRand);
            for (let r = 0; r < m; r++) {
              gRaw[(rawN + r) * 3] = pos[r * 3];
              gRaw[(rawN + r) * 3 + 1] = pos[r * 3 + 1];
              gRaw[(rawN + r) * 3 + 2] = pos[r * 3 + 2];
            }
            rawN = keptN + m;
            const k = kFor(rawN);
            if (centroids && centK === k && newSince < Math.max(NEBULA_RECLUSTER_MIN, rawN >> 1)) {
              for (let i = clusterN; i < rawN; i++) {
                let best = 0, bestD = Infinity;
                for (let c = 0; c < centK; c++) {
                  const dx = gRaw[i * 3] - centroids[c * 3];
                  const dy = gRaw[i * 3 + 1] - centroids[c * 3 + 1];
                  const dz = gRaw[i * 3 + 2] - centroids[c * 3 + 2];
                  const dd = dx * dx + dy * dy + dz * dz;
                  if (dd < bestD) { bestD = dd; best = c; }
                }
                clusterLabels[i] = best;
              }
              clusterN = rawN;
              newSince += m;
            } else {
              fullCluster(gRaw.subarray(0, rawN * 3), rawN);
            }
            const coords = gRaw.subarray(0, rawN * 3);
            // Kept stars keep their exact previous color (their label is
            // untouched); only newcomers get colored (review finding: a full
            // re-tint made the whole sky flicker on every search).
            let colors;
            if (Array.isArray(cur.colors) && cur.colors.length >= keptN) {
              colors = cur.colors.slice(0, keptN);
              colors.length = rawN;
              makeStarColors(clusterLabels, rawN, centK, colors, keptN);
            } else {
              colors = makeStarColors(clusterLabels, rawN, centK);
            }
            lastCoords = coords; lastColors = colors;
            for (let r = 0; r < m; r++) keptCollOf.push(names[0]);
            const out = { points: keptPoints.concat(got), truncated: cur.truncated, coords, colors, collOf: keptCollOf, shapeOf: cur.shapeOf };
            if (cancelled()) return null;
            commit(out);
            // Keep the closure's arrays consistent with the committed sky.
            points.length = 0;
            for (const p of out.points) points.push(p);
            collOf.length = 0;
            for (const c of out.collOf) collOf.push(c);
            uPhase('ready');
            return out.points;
          };
          nebulaFillSession = fillFromSearch;
          for (let bi = 0; bi < names.length; bi++) {
            const cn = names[bi];
            const per = budgets[bi];
            if (per <= 0) continue;
            if (cancelled()) return;
            const startLen = points.length;
            const res = await fetchScrollAll(config, cn, per,
              (loaded) => uProgress(startLen + loaded), cancelled, (cum) => {
                points.length = startLen;
                collOf.length = startLen;
                for (let x = 0; x < cum.length; x++) { points.push(cum[x]); collOf.push(cn); }
                return projectChunk(points);
              });
            points.length = startLen;
            collOf.length = startLen;
            for (const p of res.points) { points.push(p); collOf.push(cn); }
            if (res.truncated) truncated = true;
          }
          if (cancelled()) return;
          uStreaming(false);
          if (points.length === 0) {
            // Distinguish "really empty" from "collection claims points but
            // scroll returns nothing". Probe one small page so the message
            // can say what came back.
            const probeName = names[0];
            let totalCount = null;
            let diag = '';
            try {
              const d = await fetchCollectionDetail(config, probeName);
              totalCount = d && typeof d.points_count === 'number' ? d.points_count : null;
            } catch { /* detail failure keeps the generic empty message */ }
            try {
              const probe = await apiPostTimeout(config, '/collections/' + encodeURIComponent(probeName) + '/points/scroll', { limit: 3, with_payload: false, with_vector: false }, PAGE_TIMEOUT_MS);
              const pp = (probe && probe.points) || [];
              if (pp.length === 0) diag = '探针：scroll 返回 0 点';
              else diag = '探针：scroll 返回 ' + pp.length + ' 点';
            } catch (pe) { diag = '探针失败：' + ((pe && pe.message) || String(pe)); }
            if (cancelled()) return;
            commit({ points, truncated, coords: null, colors: null, totalCount, diag, collOf });
            uPhase('ready');
            return;
          }
          uPhase('computing');
          await tick();
          // The tick is a yield, and the user may have started another load in
          // it. Committing now would put this (older) load's name / data /
          // connection back over the newer one.
          if (cancelled()) return;
          // Final layout = the streamed galaxy positions; nothing re-flows.
          // If the tail stars were cheap-assigned to stale centroids, run one
          // last full cluster so the finished galaxy gets a clean partition —
          // the same quality the old per-chunk behavior ended on, now paid
          // exactly once instead of on every chunk.
          let coords = lastCoords, finalColors = lastColors;
          if (coords && newSince > 0) {
            fullCluster(coords, points.length);
            finalColors = makeStarColors(clusterLabels, points.length, centK);
          }
          commit({ points, truncated, coords, colors: finalColors, collOf, shapeOf });
          uPhase('ready');
        } catch (e) {
          if (cancelled()) return;
          uStreaming(false);
          const base = wrapNetError(e);
          // A load started BY a write is a refresh, not a user command: the
          // write itself succeeded, and the sky it is refreshing is still in
          // the cache. Blanking the stage and printing "connection refused"
          // next to "wrote 12 points" reads as "the write failed" (BUGLIST
          // B45), so put the previous cloud back and say what actually
          // happened.
          const kept = prevCloud;
          if (kept && Array.isArray(kept.points)) {
            if (nebulaNotify && nebulaNotify.setNebulaData) nebulaNotify.setNebulaData(kept);
            else if (aliveRef.current) setData(kept);
            nebulaCache.data = kept;
            nebulaLoadBaseUrl = prevCloudBaseUrl;
            uError(new Error(xt(t, 'refreshAfterWriteFailed', {
              error: (base && base.message) || String(base),
            })));
            // The restored cloud is complete and displayable, so the sky is back
            // in a "ready" state -- not idle. Leaving it idle would trip the
            // `phase !== 'ready'` gate in reloadAfterWrite and silently disable
            // every later write-triggered refresh until a manual load.
            uPhase('ready');
          } else {
            uError(base);
            uPhase('idle');
          }
        }
      }, [config.baseUrl, config.token, limit]);

      // After a write the sky is stale: the new points only show up if the last
      // load left room in its window. `data.truncated` is the exact evidence --
      // the scroll loop sets it only when it stopped at the cap (fetchScrollAll),
      // so `false` means the last load captured the WHOLE collection, i.e.
      // limit > N. When the window was already full the new points land outside
      // it and a reload would only cost a round-trip and scramble the sky.
      //
      // Read module-level truth, never this closure's sel/limit: the write loop
      // can finish after a tab switch, on an instance that no longer owns the
      // toolbar (see the nebulaNotify notes above). nebulaCache.name is what the
      // sky currently shows; it is also what a remount restores from.
      const reloadAfterWrite = (collection, writeBaseUrl) => {
        if (typeof collection !== 'string' || collection === '') return;
        const shown = Array.isArray(nebulaCache.name) ? nebulaCache.name : [];
        // The user moved the sky elsewhere while the write was running: their
        // current view wins, do not yank it onto the collection we just wrote.
        if (shown.length !== 1 || shown[0] !== collection) return;
        // A load in flight has not published its final `truncated` yet: every
        // mid-stream commit hardcodes false, so reading the cache here would
        // take a half-filled cloud for "the whole collection fits" and restart
        // the very load the user is watching (BUGLIST B45). `phase` alone is
        // not enough -- the stream sets it back to 'ready' after every chunk,
        // so only `streaming` identifies this state.
        if (nebulaCache.streaming || nebulaCache.phase !== 'ready') return;
        // The write went to one connection; the sky may have been re-pointed
        // since (settings change + a same-named collection on the new server).
        // Refreshing through the stale closure's config would then show server
        // A's points on server B's sky, so bail out unless BOTH the connection
        // this sky was loaded from and the connection this closure would load
        // through are the one the write hit.
        if (writeBaseUrl !== undefined
          && (nebulaLoadBaseUrl !== writeBaseUrl || config.baseUrl !== writeBaseUrl)) return;
        const d = nebulaCache.data;
        // No cloud yet (limit 0 / never loaded) or a window that was full:
        // nothing new would become visible.
        if (!d || !Array.isArray(d.points) || d.truncated) return;
        // Fresh effective amount, read now: the live toolbar may belong to a
        // different instance than this render's `limit` state.
        const cfg = readConfig();
        const amount = Math.min(clampLoadPoints(cfg.nebulaPoints), clampQuota(cfg.nebulaMaxPoints));
        if (amount <= 0) return;
        // keepToast: the result (and its failed-point list, which never
        // auto-dismisses) has to survive the reload this write triggered.
        loadCollection([collection], amount, { keepToast: true });
      };

      const commitLimit = () => {
        // Deliberately does NOT clear the toast here. This runs on every blur —
        // including the blur caused by mousedown on a button inside the toast —
        // and clearing first would remove the toast before mouseup, so the
        // click never lands and the user sees "Retry did nothing". The real
        // dismissal happens inside loadCollection, which only runs when the
        // amount actually changed.
        // Toolbar value = per-load amount; it cannot exceed the quota set on
        // the settings page. Persisted (user decision): the nebula rendering
        // is cross-session, so the count follows the same lifecycle instead of
        // resetting to 0 on every new session.
        const cfg = readConfig();
        const quota = clampQuota(cfg.nebulaMaxPoints);
        const v = Math.min(clampLoadPoints(Number(limitText)), quota);
        setLimitText(String(v));
        // Persist BEFORE the equality early-return: storage may hold a stale
        // over-quota value (quota was lowered after the last save) while the
        // clamped toolbar value already equals it — skipping the write would
        // leave that stale value uncleaned forever.
        writeConfig(Object.assign(cfg, { nebulaPoints: v }));
        if (v === limit) { setLimitFlash(true); return; } // already loaded: just acknowledge
        setLimit(v);
        if (sel.length !== 0) loadCollection(sel, v);
      };

      React.useEffect(() => {
        if (!isConfigured(config)) return;
        let alive = true;
        setCollections(null);
        (async () => {
          try {
            const list = await fetchCollections(config);
            if (!alive) return;
            setCollections(list.map((c) => c.name));
          } catch (e) { if (alive) setLoadError(wrapNetError(e)); }
        })();
        return () => { alive = false; };
      }, [config.baseUrl, config.token]);

      React.useEffect(() => {
        if (collections === null || collections.length === 0) return;
        if (sel.length !== 0) {
          // Single-select: keep at most the first selection that still exists.
          const kept = sel.filter((n) => collections.includes(n));
          if (kept.length !== sel.length || kept.length > 1) {
            const next = [kept[0] || collections[0]];
            setSel(next);
            writeConfig(Object.assign(readConfig(), { nebulaCollections: next }));
            loadCollection(next);
          }
          return;
        }
        // Fresh mount with no selection: restore the cached session cloud if
        // there is one (no reload); otherwise pick a default and auto-load
        // exactly once per DSH session.
        const cached = Array.isArray(nebulaCache.name) ? nebulaCache.name : [];
        if (cached.length && collections.includes(cached[0])) {
          setSel([cached[0]]);
          return;
        }
        const remembered = readConfig().nebulaCollections;
        // Migration from the multi-select era: the stored value may still hold
        // several names. Take the first one that still exists server-side — not
        // simply the first one, which would jump to an unrelated collection
        // when the remembered top pick had been deleted.
        const first = Array.isArray(remembered) ? remembered.find((n) => collections.includes(n)) || null : null;
        const base = [first || collections[0]];
        setSel(base);
        writeConfig(Object.assign(readConfig(), { nebulaCollections: base }));
        if (!nebulaCache.autoStarted) {
          nebulaCache.autoStarted = true;
          loadCollection(base);
        }
      }, [collections, sel, loadCollection]);

      // A points-written broadcast can arrive while this view is mounted and
      // idle: one tick re-runs the stale check below (no other reaction).
      const [pointsWrittenTick, setPointsWrittenTick] = React.useState(0);
      React.useEffect(() => {
        const onData = (ev) => {
          const detail = (ev && ev.detail) || {};
          if (detail.kind === 'points-written') setPointsWrittenTick((v) => v + 1);
        };
        window.addEventListener(DATA_EVENT, onData);
        return () => window.removeEventListener(DATA_EVENT, onData);
      }, []);

      // A message-extract write may have landed for the selected collection
      // while the nebula tab was closed (or showing another session). The
      // stale mark survives until the view can act on it: consume it here —
      // on mount, on selection/load-amount change, on an idle points-written
      // broadcast, and when an in-flight load finishes (phase/streaming are
      // dependencies, while marks are kept during loading/computing/streaming
      // so no concurrent reload is started). A sky whose window was already
      // full drops the mark without a reload — only when the cached cloud is
      // confirmed to be this collection from this connection; a reload could
      // not make the new points visible either.
      React.useEffect(() => {
        if (!isConfigured(config) || sel.length !== 1) return;
        const name = sel[0];
        const key = config.baseUrl + '|' + name;
        if (!nebulaStale.has(key)) return;
        if (nebulaCache.streaming || nebulaCache.phase === 'loading' || nebulaCache.phase === 'computing') return;
        const d = nebulaCache.data;
        const shown = Array.isArray(nebulaCache.name) ? nebulaCache.name : (nebulaCache.name ? [nebulaCache.name] : []);
        const cacheMatches = shown.length === 1 && shown[0] === name && nebulaLoadBaseUrl === config.baseUrl;
        if (d && Array.isArray(d.points) && d.truncated && cacheMatches) { nebulaStale.delete(key); return; }
        const amount = Math.min(clampLoadPoints(config.nebulaPoints), clampQuota(config.nebulaMaxPoints));
        if (amount <= 0) return; // keep the mark: a real amount may come later
        nebulaStale.delete(key);
        loadCollection([name], amount);
      }, [config.baseUrl, config.nebulaPoints, config.nebulaMaxPoints, collections, sel, loadCollection, phase, streaming, pointsWrittenTick]);

      // 清空搜索框（含纯空格）= 退出搜索视图：清掉命中发光与搜索错误。
      // 任何对输入的修改都使在途搜索失效（晚到的结果不得画回空输入框），
      // 并把本地的「搜索中…」复位，让用户能马上发起新的搜索。
      const onQueryChange = (value) => {
        setQuery(value);
        nebulaSearchSeq += 1;
        setSearching(false);
        if (value.trim() === '') { uHits(null); uSearchError(null); }
      };

      const runSearch = async () => {
        // Searching paints a new glow over the sky: the extraction toast from
        // the previous action would be talking about a different moment.
        clearExtractToast();
        if (query.trim() === '' || searching || sel.length === 0) return;
        // No embedding service yet: open the wizard instead of searching.
        if (config.embUrl.trim() === '' || config.embModel.trim() === '') { setEmbWizardOpen(true); return; }
        // One generation per submit. Reading nebulaLoadSeq here (before the
        // awaits, not just before the fill) is what detects a reload that
        // happened while embedding/searching was still in flight.
        const seq = ++nebulaSearchSeq;
        const seqAtSearch = nebulaLoadSeq;
        const stale = () => seq !== nebulaSearchSeq || seqAtSearch !== nebulaLoadSeq;
        setSearching(true); uSearchError(null); uHits(null);
        try {
          const vector = await embedText(config, query);
          if (stale()) return;
          // Search the selected collection (single-select; the loop stays
          // generic in case a multi-source view comes back).
          const ids = new Set();
          const rawHits = [];
          for (const cn of sel) {
            const result = await apiPost(config, '/collections/' + encodeURIComponent(cn) + '/points/search',
              { vector, limit: 20, with_payload: false });
            if (stale()) return;
            for (const r of (result || [])) {
              const key = String(r.id);
              if (!ids.has(key)) { ids.add(key); rawHits.push(r.id); }
            }
          }
          if (stale()) return;
          if (ids.size === 0) { uSearchError(t('noResults')); return; }
          // Glow state before any fill (atomic degradation: restored verbatim
          // if the fill below fails).
          const pre = new Set();
          if (data && data.points) data.points.forEach((p, i) => { if (ids.has(String(p.id))) pre.add(i); });
          // Hit-union fill: bring unloaded hit points on-sky (evicting unhit
          // tail points), then glow over the NEW point set. Falls back to the
          // pre-fill intersection when no sky session is available.
          let finalPoints = null;
          const fill = nebulaFillSession;
          // The fill may resolve after a new load has begun (the user hit
          // "load" while we were retrieving): the new load owns glow state
          // from then on, so any outcome of this search — success, null, or
          // failure — must be dropped instead of painted onto the new sky
          // (review rev2-edge minor). stale() also covers clearing/editing the
          // query or starting a newer search while the fill is in flight.
          if (fill) {
            try {
              finalPoints = await fill(ids, rawHits, stale);
            } catch (e) {
              if (stale()) return;
              uHits(pre);
              uSearchError(t('fillFail') + ((e && e.message) || String(e)));
              return;
            }
            if (stale()) return;
          }
          if (stale()) return;
          const pts = finalPoints || (data && data.points) || [];
          const indexSet = new Set();
          pts.forEach((p, i) => { if (ids.has(String(p.id))) indexSet.add(i); });
          if (indexSet.size === 0) {
            uHits(null);
            // The server DID return matches: an empty sky means nothing is
            // loaded to glow or fill, not "no results" (review m3).
            uSearchError(pts.length === 0 ? t('skyEmpty') : t('noResults'));
            return;
          }
          uHits(indexSet);
        } catch (e) {
          if (stale()) return;
          uSearchError(e && e.message === 'NEED_EMB_CONFIG' ? t('searchNeedsEmb')
            : (e && e.message) || String(e));
        } finally {
          // Only the still-current search may drop the spinner: a superseded
          // run must not clear a newer search's "搜索中…" state.
          if (seq === nebulaSearchSeq) setSearching(false);
        }
      };

      // ---- session extraction flow (openspec nebula-session-extract) ----
      // Short flow: assembling, one model round-trip, one dialog, one serial
      // write loop. The state itself lives in `extractState` (declared next to
      // the bridge, so it can travel through nebulaNotify) -- see the comment
      // there for why it must not stay in a component-local setter.
      const { extracting, dialog: extractDialog, progress: extractProgress,
        result: extractResult, error: extractError, notice: extractNotice,
        fallback: extractFallback } = extractState;
      // Auto-dismiss for the extraction toast. Nothing here is "view state":
      // the toast reports the run that just finished, so it retires itself.
      // A retry produces a NEW result object, which re-runs this effect and
      // restarts the countdown for the fresh outcome -- that is intended.
      // Hovering pauses it (toastHover) so a sentence stays readable; leaving
      // restarts the full interval instead of resuming a partly spent one.
      //
      // Three cases get NO timer:
      //   - a result with failed points: it is a todo, not a report (the
      //     retry link lives there and the position already advanced);
      //   - a write in flight (extractProgress): the old result is about to be
      //     replaced, and a timer firing mid-retry would blink the toast out
      //     and back;
      //   - hover (above).
      const [toastHover, setToastHover] = React.useState(false);
      React.useEffect(() => {
        if (extractError === null && extractNotice === null && extractResult === null) {
          // The toast can disappear under the pointer (another action retires
          // it) without the browser firing mouseleave; clear the stale flag or
          // the NEXT toast would be pinned open.
          if (toastHover) setToastHover(false);
          return undefined;
        }
        if (toastHover || extractProgress !== null) return undefined;
        if (extractResult !== null && extractResult.failed.length > 0) return undefined;
        const ms = extractError !== null ? EXTRACT_TOAST_ERROR_MS : EXTRACT_TOAST_MS;
        const timer = setTimeout(clearExtractToast, ms);
        return () => clearTimeout(timer);
      }, [extractError, extractNotice, extractResult, extractProgress, toastHover]);
      // Message count drives the button's disabled state. Subscribing to the
      // chat source is also what ACTIVATES the target for this session
      // (conversation/assembly.ts:45): without a subscriber getSnapshot() may
      // legitimately stay undefined and the button would read "0 messages"
      // forever. Activation is one-way and lasts the session, so this costs one
      // subscription, not a re-render loop.
      //
      // null means "unknown" and deliberately does NOT disable the button: an
      // unreadable session is not an empty session, and a greyed-out button
      // would explain nothing. Only a positively counted 0 disables it; the
      // unknown case stays clickable so runExtract can say what went wrong.
      const [sessionMsgCount, setSessionMsgCount] = React.useState(null);
      React.useEffect(() => {
        setSessionMsgCount(null);
        const source = sessionChatSource(sessionId);
        if (source === null) return;
        const update = () => {
          try { setSessionMsgCount(countSessionMessages(source.getSnapshot())); }
          catch (e) { setSessionMsgCount(null); }
        };
        update();
        let unsubscribe = null;
        try { unsubscribe = source.subscribe(update); } catch (e) { unsubscribe = null; }
        return () => { if (typeof unsubscribe === 'function') unsubscribe(); };
      }, [sessionId]);

      const runExtract = async () => {
        // Guard against the SYNCHRONOUS cache, not the render snapshot: two
        // clicks in the same tick both see the same stale `extracting === false`
        // before React re-renders, which used to fire two model round-trips
        // (BUGLIST B06 family — state that must be authoritative across
        // instances lives in nebulaCache).
        const guard = nebulaCache.extractState;
        if (guard.extracting || guard.progress !== null || guard.dialog !== null
          || extracting || extractProgress !== null || extractDialog !== null || sel.length === 0) return;
        // Same guard as runSearch: no embedding service means the write half can
        // never succeed, so the wizard opens BEFORE any model call or dialog.
        if (config.embUrl.trim() === '' || config.embModel.trim() === '') { setEmbWizardOpen(true); return; }
        uExtract({ error: null, result: null, fallback: null, notice: null });
        const collection = sel[0];
        const recorded = readExtractRecord(sessionId);
        const collected = collectSessionText(sessionId, recorded);
        if (collected === null) { uExtract({ error: t('extractSessionUnreadable') }); return; }
        if (collected.total === 0) { uExtract({ error: t('extractNoMessages') }); return; }
        // A recorded position at the end of the session is the "nothing new"
        // case the spec calls out: say so instead of feeding the model an empty
        // string (which comes back as an empty or invent-a-point answer). This
        // is a normal state, not a failure, so it wears the notice channel.
        if (collected.messages.length === 0) { uExtract({ notice: t('extractNoNew') }); return; }
        const segments = segmentExtractText(collected.messages);
        // One message is never split, so a single over-long turn can exceed the
        // Host input cap. Say which limit was hit instead of letting the model
        // call fail after a long wait.
        for (let i = 0; i < segments.length; i++) {
          const bytes = utf8Bytes(segments[i]).length;
          if (bytes > EXTRACT_HOST_MAX_BYTES) {
            uExtract({ error: xt(t, 'extractTooLong', { n: bytes }) });
            return;
          }
        }
        uExtract({ extracting: true });
        try {
          const remote = extractRemote();
          if (remote === null) throw new Error('EXTRACT_NO_REMOTE');
          // Which model this run will use. Asked BEFORE the model call so the
          // dialog can show it, and asked at all so a user who just switched
          // the dropdown can confirm the switch took effect. Purely
          // informational: an older Host half without this endpoint, or any
          // failure here, must not cost the user the extraction.
          let usedRoute = null;
          if (typeof remote.route === 'function') {
            try {
              const answer = await remoteCall(() => remote.route(sessionId));
              if (answer && answer.ok === true && typeof answer.value === 'string' && answer.value !== '') {
                usedRoute = answer.value;
              }
            } catch (e) { usedRoute = null; }
          }
          const candidates = [];
          for (let i = 0; i < segments.length; i++) {
            const text = unwrapRemote(await remoteCall(() => remote.summarize(sessionId, segments[i])));
            const points = parsePoints(text);
            if (points.length === 0) throw new Error(t('extractEmpty'));
            for (let j = 0; j < points.length; j++) candidates.push(points[j]);
          }
          let points;
          if (segments.length > 1) {
            // Merging keeps the final list coherent, and the candidates are no
            // longer capped, so the merge is map-reduced over byte-sized
            // batches the Host will accept. An answered merge is authoritative
            // even when it is empty: falling back to the raw candidates would
            // resurrect exactly the duplicates the merge just rejected. Without
            // a usable Host merge a batch keeps its own points, de-duplicated
            // client-side; a real model failure stays a failure (BUGLIST B40).
            points = await mergePointsByBatches(remote, sessionId, candidates);
          } else {
            points = dedupePoints(candidates);
          }
          if (points.length === 0) { uExtract({ error: t('extractEmpty') }); return; }
          uExtract({
            dialog: {
              sessionId: sessionId,
              collection: collection,
              points: points,
              total: collected.total,
              head: collected.head,
              from: collected.from,
              newCount: collected.messages.length,
              route: usedRoute,
            },
          });
        } catch (e) {
          // A missing Host half is not a user error: the fallback hands over the
          // exact material so the points can still be produced by the assistant
          // itself. Only that one signal diverts here — a real summarize
          // failure must reach the user as an error, not as a panel that says
          // "your DSH is too old".
          if (isNoRemote(e)) {
            uExtract({ fallback: { prompt: EXTRACT_PROMPT, text: formatExtractText(collected.messages) } });
          } else {
            uExtract({ error: (e && e.message) || String(e) });
          }
        } finally {
          uExtract({ extracting: false });
        }
      };

      // Shared write loop: one embedding call plus one upsert per point, serial.
      // Both the confirm path and the retry path go through it, so a retried
      // point is written exactly the way a first attempt would be.
      const writePoints = async (collection, points, writeCfg) => {
        const failed = [];
        let ok = 0;
        uExtract({ progress: { done: 0, total: points.length } });
        // One PUT carries up to WRITE_BATCH points: a 20-point extract used to
        // cost 20 round-trips (each with its own 10s timeout window), and the
        // Qdrant upsert body takes an array anyway. Embedding stays per point —
        // that is where the time actually goes — but the write is batched.
        const batch = [];
        const flush = async () => {
          if (batch.length === 0) return;
          const pending = batch.slice();
          batch.length = 0;
          try {
            await apiRequest('PUT', writeCfg, '/collections/' + encodeURIComponent(collection) + '/points?wait=true',
              { points: pending.map((p) => p.record) });
            ok += pending.length;
          } catch (e) {
            // A batch failure is reported per point: the user has to see which
            // contents did not land, and the retry path re-writes by content.
            const message = (e && e.message) || String(e);
            for (let k = 0; k < pending.length; k++) failed.push({ content: pending[k].content, message: message });
          }
        };
        let aborted = false;
        for (let i = 0; i < points.length && !aborted; i++) {
          const point = points[i];
          try {
            const vector = await embedText(writeCfg, point);
            const id = await extractPointId(point);
            const payload = { content: point, source: 'session-extract', timestamp: new Date().toISOString() };
            batch.push({ content: point, record: { id: id, vector: vector, payload: payload } });
            if (batch.length >= EXTRACT_WRITE_BATCH) await flush();
            ok += 0; // counted at flush time
          } catch (e) {
            // The embedding service vanishing mid-write is not a per-point
            // failure: open the wizard once and mark the rest as pending,
            // instead of listing the raw sentinel code for every remaining
            // point (AGENTS.md: every embedding entry point must route to the
            // wizard).
            if (e && e.message === 'NEED_EMB_CONFIG') {
              // Flush what already succeeded before handing over to the wizard.
              await flush();
              setEmbWizardOpen(true);
              const reason = t('extractNeedsEmb');
              for (let k = i; k < points.length; k++) failed.push({ content: points[k], message: reason });
              aborted = true;
              break;
            }
            // Keep the content together with its error: a partial failure must
            // show what did not get in, otherwise the only copy is the user's
            // memory.
            failed.push({ content: point, message: (e && e.message) || String(e) });
          }
          uExtract({ progress: { done: i + 1, total: points.length } });
        }
        await flush();
        return { ok: ok, failed: failed };
      };

      const confirmExtract = async () => {
        const job = extractDialog;
        if (!job || extractProgress !== null) return;
        // Read the config once, at confirm time: the wizard's save (or a
        // settings edit while the dialog was open) must be honoured, and the
        // write must not be pinned to the config captured when the view first
        // rendered. Re-check it too — this is the moment the write starts, and
        // the entry guard ran before the model call.
        const writeCfg = readConfig();
        if (writeCfg.embUrl.trim() === '' || writeCfg.embModel.trim() === '') { setEmbWizardOpen(true); return; }
        const outcome = await writePoints(job.collection, job.points, writeCfg);
        // Spec: the position advances when the write flow ends, partial failure
        // included ("写入流程结束（含部分失败）"). Cancel and summarize failure
        // leave it untouched. A total failure (ok === 0) is the one corner the
        // spec does not name: nothing was written, so the position stays put and
        // a retry still sees the same text instead of stranding it behind a
        // "no new messages" answer. Failed points are not lost either way: the
        // result panel keeps them and offers a retry that re-writes them
        // without calling the model again.
        if (outcome.ok > 0) writeExtractPos(job.sessionId, job.total, job.head);
        // A successful write changes two surfaces that are not this one: the
        // right-bar list (its point count is now stale) and the sky itself.
        // Mark + notify before anything else can throw, so a scrolled-out
        // sidebar still learns about it on its next mount (countDirty is
        // module-level), and reload the sky only if it can actually show the
        // new points (see reloadAfterWrite).
        if (outcome.ok > 0) {
          markCountsDirty(writeCfg.baseUrl, job.collection);
          notifyDataChanged({
            kind: 'points-written', collections: [job.collection],
            baseUrl: writeCfg.baseUrl, delta: outcome.ok,
          });
        }
        const summary = {
          ok: outcome.ok, failed: outcome.failed,
          collection: job.collection, total: job.points.length,
          // The message-side bookkeeping the retry path needs: `total` above
          // is the POINT count, and writing that as the position would rewind
          // it to <= 20 (BUGLIST B40).
          msgTotal: job.total, head: job.head,
          sessionId: job.sessionId,
        };
        rememberExtractFailures(job.sessionId, summary);
        uExtract({ progress: null, dialog: null, result: summary });
        // Only an actual write can add stars; a total failure wrote nothing.
        // keepToast keeps the result toast -- failed points included -- on
        // screen through the reload (see loadCollection's third parameter).
        if (outcome.ok > 0) reloadAfterWrite(job.collection, writeCfg.baseUrl);
      };

      const retryExtract = async () => {
        const res = extractResult;
        if (!res || res.failed.length === 0 || extractProgress !== null) return;
        const writeCfg = readConfig();
        if (writeCfg.embUrl.trim() === '' || writeCfg.embModel.trim() === '') { setEmbWizardOpen(true); return; }
        const outcome = await writePoints(res.collection, res.failed.map((f) => f.content), writeCfg);
        // A retry can be the FIRST successful write: when the original attempt
        // failed on every point the position was deliberately left behind, so
        // a successful retry has to move it now — otherwise the next run
        // re-summarizes the same messages. Writing the same value twice is a
        // no-op, so the partial-failure case is covered by the same line.
        // `msgTotal`/`head` are the MESSAGE counts (job.total), never the point
        // count: mixing the two units rewinds the position (BUGLIST B40).
        if (outcome.ok > 0 && typeof res.sessionId === 'string'
          && typeof res.msgTotal === 'number') writeExtractPos(res.sessionId, res.msgTotal, res.head);
        if (outcome.ok > 0) {
          markCountsDirty(writeCfg.baseUrl, res.collection);
          notifyDataChanged({
            kind: 'points-written', collections: [res.collection],
            baseUrl: writeCfg.baseUrl, delta: outcome.ok,
          });
        }
        const next = {
          ok: res.ok + outcome.ok, failed: outcome.failed,
          collection: res.collection, total: res.total,
          msgTotal: res.msgTotal, head: res.head,
          sessionId: res.sessionId,
        };
        uExtract({
          progress: null,
          result: next,
        });
        rememberExtractFailures(res.sessionId, next);
        // A retry may be the first write that landed, so the same rule applies.
        // res.collection is the ORIGINAL target; the current sky is re-checked
        // inside reloadAfterWrite.
        if (outcome.ok > 0) reloadAfterWrite(res.collection, writeCfg.baseUrl);
      };

      const cancelExtract = () => {
        if (extractProgress !== null) return;
        // Cancel writes nothing and does not touch the position — the next run
        // has to see exactly the same messages.
        uExtract({ dialog: null });
      };

      const extractBusy = extracting || extractProgress !== null;
      // Extraction toast: a light overlay pinned over the stage (rendered
      // inside the stage div in `body`) -- deliberately NOT an in-flow block.
      // An in-flow line pushed the 100%-height canvas down and had to be closed
      // by hand; a hint about "what the last click did" should neither reflow
      // the sky nor wait for a click.
      //
      // Two regimes:
      //   - report (success / notice / error): retires itself after a few
      //     seconds, and every other action retires it too (clearExtractToast
      //     at each entry point). No close button needed.
      //   - todo (a run that left failed points): stays until dismissed. It is
      //     the only route back to those points, so it gets an explicit close
      //     link and a hover-pause. Its slices remain collapsible by scrolling,
      //     hence the capped height only in this case.
      //
      // It sits at zIndex 5, BELOW the detail bubble (6): the user may open the
      // bubble first and extract afterwards, and a passing hint must never
      // cover the thing they are actively dragging or reading. It starts at
      // top:36 so the status line (top:8, also an overlay) keeps its first row.
      // Clicking the card itself dismisses it, so a gesture aimed at the sky
      // never stays blocked by a toast the user did not mean to interact with.
      const toastIsTodo = extractResult !== null && extractResult.failed.length > 0;
      const extractToast = (extractError === null && extractNotice === null && extractResult === null) ? null : h('div', {
        onMouseEnter: () => setToastHover(true),
        onMouseLeave: () => setToastHover(false),
        // Only the card background dismisses; the retry / close links stop
        // propagation through their own click handlers below.
        onPointerDown: () => { if (!toastIsTodo) clearExtractToast(); },
        // Announced politely: the toast appears without focus moving, so a
        // screen-reader user would otherwise never learn the run finished.
        role: 'status', 'aria-live': 'polite',
        style: {
          position: 'absolute', left: 12, top: 36,
          maxWidth: toastIsTodo ? 460 : 340,
          maxHeight: toastIsTodo ? '55%' : 'none',
          overflowY: toastIsTodo ? 'auto' : 'visible',
          zIndex: 5, pointerEvents: 'auto',
          background: 'var(--dsw-alias-bg-layer-1)',
          border: '1px solid var(--dsw-alias-border-l3)',
          borderRadius: 'var(--dsw-radius-xl, 8px)',
          boxShadow: '0 4px 16px rgba(0,0,0,.18)',
          padding: '8px 10px',
          fontSize: 12, lineHeight: '17px',
          color: 'var(--dsw-alias-label-secondary)',
        },
      },
        extractError !== null
          ? h('div', { style: { color: '#d0453c' } }, extractError)
          : extractNotice !== null
            ? h('div', null, extractNotice)
            : h('div', null,
              h('div', { style: { color: extractResult.failed.length > 0 ? '#d0453c' : '#2e8b46' } },
                extractResult.failed.length > 0
                  ? xt(t, 'extractResultPartial', { ok: extractResult.ok, fail: extractResult.failed.length, name: extractResult.collection })
                  : xt(t, 'extractResultOk', { ok: extractResult.ok, name: extractResult.collection }),
                extractResult.failed.length > 0
                  ? h('button', {
                    className: 'dshq-link',
                    style: { marginLeft: 8, padding: 0, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--dsw-alias-state-business-primary)', fontSize: 12 },
                    onPointerDown: (e) => e.stopPropagation(),
                    onClick: retryExtract,
                  }, xt(t, 'extractRetry', { n: extractResult.failed.length }))
                  : null,
                // The todo toast has no timer, so it needs a way out that is
                // not "do some other action first".
                toastIsTodo
                  ? h('button', {
                    className: 'dshq-link',
                    style: { marginLeft: 8, padding: 0, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--dsw-alias-label-tertiary)', fontSize: 12 },
                    onPointerDown: (e) => e.stopPropagation(),
                    onClick: () => clearExtractToast(),
                  }, t('nebulaClose'))
                  : null),
              extractResult.failed.length > 0
                ? h('div', { style: { marginTop: 2, color: 'var(--dsw-alias-label-tertiary)' } },
                  extractResult.failed.map((f, i) => h('div', { key: i, style: { overflowWrap: 'anywhere' } }, '· ' + f.content + ' — ' + f.message)))
                : null));
      const pickRef = React.useRef(() => {});
      pickRef.current = (i, cx, cy) => {
        // Picking a star is a new focus: the previous run's toast is not about
        // the point the user is now reading.
        clearExtractToast();
        if (i === -1 || i === selected) { setSelected(-1); return; }
        setSelected(i);
        // Anchor the bubble to the CLICK position (canvas-space CSS px). The
        // old per-frame anchor reporting could land stale/wrong values, which
        // flung the bubble to the canvas edge right after appearing.
        if (typeof cx === 'number' && typeof cy === 'number') setAnchor({ x: cx, y: cy });
      };

      // Floating detail bubble: anchored to the selected point's screen
      // position, popping to the side with more room. The header drags the
      // bubble around; the corner handle resizes it.
      const BUBBLE_MIN_W = 280, BUBBLE_MAX_W = 720;
      const BUBBLE_MIN_H = 180, BUBBLE_MAX_H = 640;
      const [bubbleSize, setBubbleSize] = React.useState({ w: 440, h: 420 });
      const bubbleSizeRef = React.useRef(bubbleSize);
      bubbleSizeRef.current = bubbleSize;
      const [bubbleOffset, setBubbleOffset] = React.useState({ x: 0, y: 0 });
      // Anchor = the click position (canvas-space CSS px), set once per pick.
      const [anchor, setAnchor] = React.useState(null);
      React.useEffect(() => { if (selected === -1) setAnchor(null); }, [selected]);

      // Canvas wrap size, observed so the bubble can be clamped inside the
      // view at render time (no reliance on the engine's per-frame rect).
      const stageRef = React.useRef(null);
      const [stageSize, setStageSize] = React.useState({ w: 0, h: 0 });
      React.useEffect(() => {
        const el = stageRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return;
        const ro = new ResizeObserver(() => {
          const r = el.getBoundingClientRect();
          setStageSize({ w: r.width, h: r.height });
        });
        ro.observe(el);
        const r0 = el.getBoundingClientRect();
        setStageSize({ w: r0.width, h: r0.height });
        return () => ro.disconnect();
      }, []);

      const selectedPoint = data && data.points && selected >= 0 && selected < data.points.length
        ? data.points[selected] : null;
      const selectedId = selectedPoint ? selectedPoint.id : null;
      const selectedColl = data && data.collOf && selected >= 0 && selected < data.collOf.length
        ? data.collOf[selected]
        : (sel.length === 1 ? sel[0] : null);
      React.useEffect(() => {
        setBubbleOffset({ x: 0, y: 0 }); // a new point re-anchors the bubble
        if (selectedId === null || !selectedColl) { setSelectedPayload(null); setPayloadLoading(false); return; }
        let alive = true;
        setPayloadLoading(true); setSelectedPayload(null);
        (async () => {
          try {
            const payload = await fetchPointPayload(config, selectedColl, selectedId);
            if (alive) { setSelectedPayload(payload); setPayloadLoading(false); }
          } catch {
            if (alive) { setSelectedPayload(undefined); setPayloadLoading(false); }
          }
        })();
        return () => { alive = false; };
      }, [selectedId, selectedColl, config.baseUrl, config.token]);

      const toolbar = h('div', {
        style: {
          display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
          padding: '10px 12px', borderBottom: '1px solid var(--dsw-alias-border-l3)',
        },
      },
        h(QdrantIcon, { size: 14, color: BRAND }),
        // Single-select collection picker: a native <select>, matching the
        // galaxy-shape dropdown in this toolbar (both render through
        // InlineSelect) and the shape / distance / embedding-protocol
        // dropdowns elsewhere. The hand-drawn panel existed only to host
        // checkboxes for multi-select; native gives keyboard, Escape, screen
        // readers and an arrow that a long collection name can't clip.
        h(InlineSelect, {
          value: sel[0] || '',
          title: sel[0] || '',
          onChange: (n) => {
            // A collection switch starts a new context for the toast. Placed
            // before the same-pick guard on purpose: the guard returns without
            // ever reaching loadCollection, and even a re-pick is a deliberate
            // toolbar interaction that retires the previous run's hint.
            clearExtractToast();
            if (!n || n === (sel[0] || '')) return; // same pick: no reload
            const next = [n];
            setSel(next);
            writeConfig(Object.assign(readConfig(), { nebulaCollections: next }));
            loadCollection(next);
          },
        },
          sel.length === 0 ? h('option', { value: '' }, t('nebulaPick')) : null,
          (collections || []).map((n) => h('option', { key: n, value: n }, n))),
        h('button', {
          className: 'dshq-btn',
          style: Object.assign({}, buttonStyle, { padding: '5px 10px' }, sel.length === 0 ? { opacity: 0.5, cursor: 'default' } : null),
          // No selection: loadCollection would return silently, so show it as
          // unavailable instead of letting the click do nothing.
          disabled: sel.length === 0,
          onClick: () => loadCollection(sel),
        }, t('nebulaLoad')),
        h('label', { style: { display: 'flex', alignItems: 'center', gap: 4 } },
          h('span', { style: { fontSize: 11, color: 'var(--dsw-alias-label-tertiary)' } }, t('nebulaLimitLabel')),
          h('input', {
            className: 'dshq-field',
            style: Object.assign({}, inputStyle, { width: 72, padding: '4px 6px', fontSize: 12 }, limitFlash ? { background: 'var(--dsw-alias-interactive-bg-active)' } : null),
            value: limitText, spellCheck: false,
            title: t('nebulaLimitLabel'),
            onChange: (e) => setLimitText(e.target.value),
            onKeyDown: (e) => { if (e.key === 'Enter') commitLimit(); },
            onBlur: commitLimit,
          })),
        h('label', { style: { display: 'flex', alignItems: 'center', gap: 4 } },
          h('span', { style: { fontSize: 11, color: 'var(--dsw-alias-label-tertiary)' } }, t('nebulaShapeLabel')),
          h(InlineSelect, {
            style: { maxWidth: 220 },
            value: shapeId,
            title: t('nebulaShapeLabel'),
            onChange: (v) => {
              // Shape switch without a selection never calls loadCollection,
              // so dismiss here too; with a selection loadCollection covers it.
              clearExtractToast();
              setShapeId(v);
              writeConfig(Object.assign(readConfig(), { nebulaShape: v }));
              if (sel.length > 0) loadCollection(sel); // re-render with the chosen shape
            },
          },
            GALAXY_SHAPES.map((s) => h('option', { key: s.id, value: s.id }, s.zh)))),
        // Session extraction sits with the other left-side controls: it acts
        // on the selected collection, like Load does, and the search pair keeps
        // hugging the right edge.
        h('button', {
          className: 'dshq-btn',
          style: Object.assign({}, buttonStyle, { padding: '5px 10px' },
            (sel.length === 0 || sessionMsgCount === 0 || extractBusy || extractDialog !== null)
              ? { opacity: 0.5, cursor: 'default' } : null),
          // No collection, no messages, or a run already in flight: the click
          // would do nothing (or double-write), so show it as unavailable.
          // sessionMsgCount === null means "not readable yet" and stays
          // enabled; only a positively counted 0 disables (see helpers).
          // A dialog already on screen owns the next step (confirm/cancel), so
          // re-entering the summarize flow is blocked too — previously the
          // click was silently swallowed with the button still looking live.
          disabled: sel.length === 0 || sessionMsgCount === 0 || extractBusy || extractDialog !== null,
          title: t('extractButton'),
          onClick: runExtract,
        }, extracting ? t('extractSummarizing') : t('extractButton')),
        h('span', { style: { flex: 1 } }),
        h('input', {
          className: 'dshq-field',
          style: Object.assign({}, inputStyle, { width: 240, padding: '5px 8px', fontSize: 12 }),
          value: query, placeholder: t('searchPlaceholder'), spellCheck: false,
          onChange: (e) => onQueryChange(e.target.value),
          onKeyDown: (e) => { if (e.key === 'Enter') runSearch(); },
        }),
        h('button', {
          className: 'dshq-btn',
          style: Object.assign({}, buttonStyle, { padding: '5px 10px' }), onClick: runSearch,
        }, searching ? t('searching') : t('searchGo')));

      const statusLine = loadError !== null ? errorBox(t, loadError.message || String(loadError))
        : streaming ? h('div', { style: Object.assign({}, muted, { padding: 16 }) },
          t('nebulaLoadingPoints') + (progress > 0 ? ' ' + progress : ''))
        : phase === 'loading' ? h('div', { style: Object.assign({}, muted, { padding: 16 }) },
          t('nebulaLoadingPoints') + (progress > 0 ? ' ' + progress : ''))
        : phase === 'computing' ? h('div', { style: Object.assign({}, muted, { padding: 16 }) }, t('nebulaComputing'))
        : data && data.points.length === 0
          ? h('div', { style: Object.assign({}, muted, { padding: 16 }) },
            data.totalCount != null && data.totalCount > 0 ? t('nebulaNoData') : t('nebulaEmpty'),
            data.totalCount != null ? h('div', { style: { marginTop: 4 } }, '总点数：' + data.totalCount) : null,
            data.diag ? h('div', { style: { marginTop: 4, opacity: 0.85 } }, data.diag) : null)
        : null;

      const dragStateRef = React.useRef(null); // {mode:'move'|'resize', startX, startY, baseX, baseY, baseW, baseH}
      const onBubbleHandleDown = (mode) => (e) => {
        if (e.button !== 0) return;
        e.preventDefault(); e.stopPropagation();
        dragStateRef.current = {
          mode, startX: e.clientX, startY: e.clientY,
          baseX: bubbleOffset.x, baseY: bubbleOffset.y,
          baseW: bubbleSize.w, baseH: bubbleSize.h,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
      };
      const onBubbleHandleMove = (e) => {
        const st = dragStateRef.current;
        if (!st) return;
        const dx = e.clientX - st.startX, dy = e.clientY - st.startY;
        if (st.mode === 'move') {
          setBubbleOffset({ x: st.baseX + dx, y: st.baseY + dy });
        } else {
          setBubbleSize({
            w: Math.max(BUBBLE_MIN_W, Math.min(BUBBLE_MAX_W, st.baseW + dx)),
            h: Math.max(BUBBLE_MIN_H, Math.min(BUBBLE_MAX_H, st.baseH + dy)),
          });
        }
      };
      const onBubbleHandleUp = () => { dragStateRef.current = null; };

      const detailBubble = selectedPoint === null || anchor === null ? null : (() => {
        // Bubble hugs the star: 14px right/below of the click, clamped inside
        // the stage. Clamped again at render (stage measured via
        // ResizeObserver), so a bad anchor can never fling it to the edge.
        const bw = bubbleSize.w, bh = bubbleSize.h;
        const baseX = Math.max(8, stageSize.w > 0 ? Math.min(anchor.x + 14, stageSize.w - bw - 8) : anchor.x + 14);
        const baseY = Math.max(8, stageSize.h > 0 ? Math.min(anchor.y + 14, stageSize.h - bh - 8) : anchor.y + 14);
        return h('div', {
        style: {
          position: 'absolute',
          left: Math.max(0, baseX + bubbleOffset.x), top: Math.max(0, baseY + bubbleOffset.y),
          width: bubbleSize.w, height: bubbleSize.h,
          background: 'var(--dsw-alias-bg-layer-1)',
          border: '1px solid var(--dsw-alias-border-l3)', borderRadius: 'var(--dsw-radius-xl, 10px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          // Above the extraction toast (5) and the status line (5): the bubble
          // is what the user is actively reading/dragging, a passing hint is
          // not. An extract can be started while a bubble is open, so this
          // ordering has to hold on screen, not just in theory.
          zIndex: 6, pointerEvents: 'auto',
        },
      },
        h('div', {
          onPointerDown: onBubbleHandleDown('move'),
          onPointerMove: onBubbleHandleMove,
          onPointerUp: onBubbleHandleUp,
          style: {
            display: 'flex', alignItems: 'center', gap: 8, cursor: 'move',
            padding: '8px 10px', borderBottom: '1px solid var(--dsw-alias-border-l3)', flexShrink: 0,
            userSelect: 'none', touchAction: 'none',
          },
        },
          h('span', {
            style: { fontSize: 12, fontWeight: 600, color: 'var(--dsw-alias-label-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, pointerEvents: 'none' },
          }, 'id: ' + String(selectedPoint.id)),
          selectedColl ? h('span', {
            style: { fontSize: 11, color: 'var(--dsw-alias-label-tertiary)', flexShrink: 0, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
            title: (data && data.shapeOf && data.shapeOf[selectedColl] ? data.shapeOf[selectedColl] + ' · ' : '') + selectedColl,
          }, (data && data.shapeOf && data.shapeOf[selectedColl] ? data.shapeOf[selectedColl] + ' · ' : '') + selectedColl) : null,
          h('button', {
            className: 'dshq-btn',
            style: Object.assign({}, buttonStyle, { padding: '2px 8px' }),
            onPointerDown: (e) => e.stopPropagation(),
            onClick: () => setSelected(-1),
          }, t('nebulaClose'))),
        h('div', { style: { padding: '8px 10px', overflow: 'auto', minHeight: 0, flex: 1 } },
          payloadLoading ? h('div', { style: muted }, t('loading'))
            : selectedPayload === undefined ? h('div', { style: Object.assign({}, muted, { marginBottom: 6 }) }, t('fetchFail'))
            : h(PayloadView, { t, payload: selectedPayload })),
        h('div', {
          onPointerDown: onBubbleHandleDown('resize'),
          onPointerMove: onBubbleHandleMove,
          onPointerUp: onBubbleHandleUp,
          style: {
            position: 'absolute', right: 0, bottom: 0, width: 16, height: 16,
            cursor: 'nwse-resize', touchAction: 'none', flexShrink: 0,
          },
        },
          h('div', {
            style: {
              position: 'absolute', right: 3, bottom: 3, width: 7, height: 7,
              borderRight: '2px solid var(--dsw-alias-label-tertiary)',
              borderBottom: '2px solid var(--dsw-alias-label-tertiary)',
              borderRadius: 1, pointerEvents: 'none', opacity: 0.7,
            },
          })));
        })();

      // Inline line under the toolbar: search errors surface here (they were
      // previously only stored). The NEED_EMB_CONFIG case never reaches this
      // any more — runSearch opens the wizard directly instead.
      const nebulaSearchLine = searchError !== null
        ? h('div', { style: { fontSize: 12, color: '#d0453c', padding: '6px 12px 0' } }, searchError)
        : null;

      const body = !isConfigured(config)
        ? h('div', { style: { position: 'relative', flex: 1, minHeight: 0 } }, h(NebulaOnboard, { t }))
        : h('div', {
          style: {
            position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column',
          },
        },
          toolbar,
          nebulaSearchLine,
          h('div', { ref: stageRef, style: { position: 'relative', flex: 1, minHeight: 0 } },
            data && data.coords
              ? h(NebulaCanvas, {
                coords: data.coords, colors: data.colors, hitIds, selected,
                onPickRef: pickRef, spin: config.nebulaSpin,
              })
              : null,
            // Elliptical vignette into the host frame (same bg token the host
            // uses for its own list→composer gradient). Clear out to 75% of
            // the center→edge distance; 75%→100% is the fade band. Multi-stop
            // color-mix easing so the falloff is a smooth curve, not a ramp.
            h('div', {
              style: {
                position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
                background: 'radial-gradient(ellipse farthest-side at 50% 50%,'
                  + ' rgba(0,0,0,0) 75%,'
                  + ' color-mix(in srgb, var(--dsw-alias-bg-base) 20%, transparent) 81%,'
                  + ' color-mix(in srgb, var(--dsw-alias-bg-base) 45%, transparent) 87%,'
                  + ' color-mix(in srgb, var(--dsw-alias-bg-base) 72%, transparent) 93%,'
                  + ' color-mix(in srgb, var(--dsw-alias-bg-base) 90%, transparent) 97%,'
                  + ' var(--dsw-alias-bg-base) 100%)',
                pointerEvents: 'none', zIndex: 3,
              },
            }),
            statusLine ? h('div', {
              // Overlay, not in flow: an in-flow block would add height on
              // top of the 100%-height canvas and push/scroll the view.
              style: {
                position: 'absolute', top: 8, left: 8, right: 8,
                pointerEvents: 'none', zIndex: 5,
              },
            }, statusLine) : null,
            // Out of the flow: it must hover over the sky, not take a slice of
            // it. Sits below the bubble (see the toast's own zIndex note).
            extractToast,
            detailBubble),
          embWizardOpen ? h(EmbOnboard, { t, onDone: () => setEmbWizardOpen(false) }) : null,
          // Modal layer last so it paints above canvas, vignette and status
          // overlays (all of which sit at zIndex 3-5).
          extractDialog !== null
            ? h(ExtractDialog, {
              t, data: extractDialog, progress: extractProgress,
              onConfirm: confirmExtract, onCancel: cancelExtract,
            })
            : null,
          extractFallback !== null
            ? h(ExtractFallback, {
              t, text: extractFallback.text, prompt: extractFallback.prompt,
              onClose: () => uExtract({ fallback: null }),
            })
            : null);

      return h('div', {
        style: { width: '100%', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' },
      },
        h('div', {
          style: {
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px 0',
          },
        },
          h('span', { style: { fontSize: 13, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, t('nebulaTitle')),
          data && data.points ? h('span', { style: muted }, String(data.points.length)) : null),
        body);
    }

    // ---------------------------------------------------------------- apply
    return {
      // 'remote' is deliberately absent: nothing reads ctx.remote (the Host half
      // is reached through the connection RPC), and every entry here is an
      // activation gate -- a missing service would leave the whole plugin
      // inactive, so we only declare what is actually used.
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'sessions', 'uiConversation', 'connection', 'inputTriggers', 'commandUi'],
      apply(ctx) {
        // The extraction flow needs ctx inside a function component, and slot
        // components only ever receive props. Official packages solve this by
        // binding ctx in apply and handing the bound closures down through
        // inject (ui-chat apply.ts:237, ui-plan index.ts:79) — a third-party
        // slot owner cannot, because inject is what feeds our own props. One
        // module-level slot keeps the click-time read explicit and testable.
        moduleCtx = ctx;
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'qdrant: dictionaries');
        ctx.effect(() => {
          const inputTriggers = ctx.get('inputTriggers');
          if (!inputTriggers) return undefined;
          return inputTriggers.registerSource(qdrantSlashSource(ctx.locale.bind(NS)));
        }, 'qdrant: slash source');
        ctx.effect(() => ctx.commandUi.register(
          qdrantCommandContribution(ctx.locale.bind(NS)),
        ), 'qdrant: slash command row');
        ctx.effect(() => pinQdrantAfterIcons(ctx.get('inputTriggers')), 'qdrant: menu order');
        // Button press feedback: inline styles can't express :hover/:active,
        // so inject one tiny stylesheet for all plugin buttons.
        ctx.effect(() => {
          const st = document.createElement('style');
          // One interaction language for every control, borrowed from the
          // host's own modules: hover = background tint, press = deeper tint,
          // keyboard focus = inset ring, input focus = accent border. No
          // scale/brightness pops — the "bounce" read as a different design
          // language from the input effects sitting next to it.
          // Base paint (background/border) lives HERE, not in the shared
          // inline style objects: inline styles beat any stylesheet rule, so
          // buttonStyle/inputStyle intentionally omit those two properties.
          // Overrides that need a different look (brand-red primary buttons,
          // error borders) still set them inline — inline wins, by design.
          st.textContent = '.dshq-btn{transition:background .12s ease;border:1px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-layer-1)}'
            + '@media (hover:hover){.dshq-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}}'
            + '.dshq-btn:active{background:var(--dsw-alias-interactive-bg-active)}'
            // Disabled state: without this a blocked button looks identical to
            // an idle one and the click just does nothing (BUGLIST B40).
            + '.dshq-btn:disabled{opacity:.5;cursor:default}'
            + '.dshq-btn:disabled:hover{background:var(--dsw-alias-bg-layer-1)}'
            // Keyboard focus ring: same inset-outline language the host uses
            // (token-driven so it follows theme changes; offset -2px hugs the
            // rounded corners instead of spilling outside them).
            + '.dshq-btn:focus-visible{outline:var(--dsw-focus-ring-width,1px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}'
            // Inputs & selects: hover lifts the border one step, focus turns
            // it accent — restores the focus feedback that inline
            // `outline:'none'` on inputStyle had killed.
            + '.dshq-field{transition:border-color .12s ease,background .12s ease;border:1px solid var(--dsw-alias-border-l3)}'
            + '@media (hover:hover){.dshq-field:hover{border-color:var(--dsw-alias-label-caption)}}'
            + '.dshq-field:focus{outline:none;border-color:var(--dsw-alias-state-business-primary)}'
            // Text-ish links (real anchors, fake links, the close ×): gentle dim.
            + '.dshq-link{transition:opacity .12s ease}.dshq-link:hover{opacity:.72}.dshq-link:active{opacity:.5}'
            // Slash-search result bubble: a compact popover above the composer
            // (same anchor as the host slash menu), never a full-width panel.
            + '.dshq-bubble{position:absolute;bottom:calc(100% + 8px);left:0;z-index:100;width:min(380px,100%);max-height:min(320px,60vh);box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1);box-shadow:var(--dsw-elevation-prominent,0 10px 24px rgba(0,0,0,.16));color:var(--dsw-alias-label-primary)}'
            + '.dshq-bubble-head{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px 6px 12px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}'
            + '.dshq-bubble-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
            + '.dshq-bubble-close{flex:none;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:var(--dsw-radius-md,8px);background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:16px;line-height:1;cursor:pointer}'
            + '@media (hover:hover){.dshq-bubble-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}'
            + '.dshq-bubble-close:active{background:var(--dsw-alias-interactive-bg-active)}'
            + '.dshq-bubble-close:focus-visible{outline:var(--dsw-focus-ring-width,1px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}'
            + '.dshq-bubble-list{min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:1px;padding:0 4px 4px}'
            + '.dshq-bubble-item{display:flex;flex-direction:column;gap:3px;width:100%;box-sizing:border-box;padding:7px 8px;border:0;border-radius:var(--dsw-radius-md,8px);background:transparent;cursor:pointer;text-align:left;font:inherit;color:var(--dsw-alias-label-primary)}'
            + '@media (hover:hover){.dshq-bubble-item:hover{background:var(--dsw-alias-interactive-bg-hover)}}'
            + '.dshq-bubble-item:active{background:var(--dsw-alias-interactive-bg-active)}'
            + '.dshq-bubble-item:focus-visible{outline:var(--dsw-focus-ring-width,1px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}'
            + '.dshq-bubble-text{font-size:13px;line-height:19px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word}'
            + '.dshq-bubble-meta{display:flex;justify-content:space-between;gap:8px;font-size:11px;line-height:15px;color:var(--dsw-alias-label-tertiary)}'
            + '.dshq-bubble-empty{padding:10px 12px;font-size:12px;color:var(--dsw-alias-label-secondary)}'
            // Message-extract action icon (user / assistant action rows):
            // host-shaped 28px icon button, token-driven, with the ongoing
            // dim state MessageIconActions uses to keep hover rows visible.
            + '.dshq-msg-extract{display:inline-flex;align-items:center;justify-content:center;width:calc(28px + var(--dsh-content-font-delta,0px));height:calc(28px + var(--dsh-content-font-delta,0px));padding:6px;border:none;border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}'
            + '@media (hover:hover){.dshq-msg-extract:hover:not([aria-disabled="true"]){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}}'
            + '.dshq-msg-extract:active:not([aria-disabled="true"]){background:var(--dsw-alias-interactive-bg-active)}'
            + '.dshq-msg-extract[aria-disabled="true"]{opacity:.4;cursor:default}'
            + '.dshq-msg-extract[data-action-ongoing]{opacity:.6}'
            + '.dshq-msg-extract:focus-visible{outline:var(--dsw-focus-ring-width,1px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}';
          document.head.appendChild(st);
          return () => st.remove();
        }, 'qdrant: button feedback css');
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: TAB_ID,
          kind: KIND,
          title: () => ctx.locale.bind(NS)('tabTitle'),
          guide: [{
            id: 'open', order: 80,
            title: () => ctx.locale.bind(NS)('guideTitle'),
            description: () => ctx.locale.bind(NS)('guideDesc'),
            icon: (iconProps) => QdrantIcon(Object.assign({}, iconProps, { color: BRAND })),
          }],
        }), 'qdrant: tab type');
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register(
          { name: 'sidebar.right.pane.tab', key: TAB_ID, locale: NS }, QdrantBody,
        )), 'qdrant: tab body');
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register(
          { name: 'sidebar.right.pane.tab.title', key: TAB_ID, locale: NS }, QdrantTitle,
        )), 'qdrant: tab title');
        ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id: 'qdrant', order: 90,
          label: () => ctx.locale.bind(NS)('settingsTitle'), locale: NS,
        }, QdrantSettings)), 'qdrant: settings section');
        // Settings nav icon: the seat is keyed by section id, owner passes
        // {size, active}. No color override — QdrantIcon defaults to
        // currentColor, so it follows the nav's own active/inactive tint
        // exactly like the host's built-in glyphs.
        ctx.effect(() => ctx.slots.inject('settings.section.icon', () => ctx.slots.register(
          { name: 'settings.section.icon', id: 'qdrant' },
          (iconProps) => h(QdrantIcon, { size: iconProps?.size ?? 16 }),
        )), 'qdrant: settings section icon');
        ctx.effect(() => ctx.slots.inject('conversation.view', () => ctx.slots.register(
          {
            name: 'conversation.view', id: VIEW_ID, order: 20,
            label: () => ctx.locale.bind(NS)('nebulaTab'), locale: NS,
            // First positional arg of a session-scope inject is the session id
            // (renderer scoped-slots runInject); the result is merged into the
            // component props, which is how NebulaView learns which
            // conversation to read.
            inject: (sid) => ({ sessionId: sid }),
          },
          (viewProps) => h(NebulaBoundary, null, h(NebulaView, viewProps)),
        )), 'qdrant: nebula conversation view');
        // Slash-search result bubble: a session-scope overlay inside the
        // composer card (the host's own slash menu sits in this same slot).
        // The session's standard props supply `inputActions.insertQuote`.
        ctx.effect(() => ctx.slots.inject('conversation.input.overlay', () => ctx.slots.register({
          name: 'conversation.input.overlay', id: 'qdrant-search-bubble', order: 5, locale: NS,
          inject: (sid) => ({ sessionId: sid }),
        }, QdrantSearchBubble)), 'qdrant: slash result bubble');
        // Message-extract icon on user / assistant action rows (openspec
        // nebula-message-extract). List slots: our entry is appended after the
        // host's own actions and receives the row's { messageId } from the
        // owner; inject supplies { sessionId } (session scope supplies none by
        // itself, same as the nebula view above).
        ctx.effect(() => ctx.slots.inject('conversation.chat.user-actions', () => ctx.slots.register({
          name: 'conversation.chat.user-actions', id: 'qdrant-message-extract', locale: NS,
          inject: (sid) => ({ sessionId: sid }),
        }, QdrantMessageExtractAction)), 'qdrant: user message extract action');
        ctx.effect(() => ctx.slots.inject('conversation.chat.assistant-actions', () => ctx.slots.register({
          name: 'conversation.chat.assistant-actions', id: 'qdrant-message-extract', locale: NS,
          inject: (sid) => ({ sessionId: sid }),
        }, QdrantMessageExtractAction)), 'qdrant: assistant message extract action');
        // Progress / result card + embedding wizard, in the app-level
        // floating layer: survives chat virtualization and is visible from
        // any screen. Click-through layer — the card re-enables pointer
        // events on itself.
        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'qdrant-message-extract-overlay', locale: NS,
        }, QdrantMessageExtractOverlay)), 'qdrant: message extract overlay');
      },
    };
  },
});
