window.__ModuleLoader__.load({
  id: 'dsh-qdrant',
  factory(require) {
    console.log('[dsh-qdrant] client build 20261128-5 (search+vectors+filter+manage)');
    const React = require('react');
    const h = React.createElement;

    const NS = 'qdrant';
    const TAB_ID = 'dsh-qdrant';
    const KIND = 'qdrant';
    const STORE_KEY = 'dsh-qdrant.connection';
    const BRAND = '#DC244C';

    // ---------------------------------------------------------------- locale
    const zh = {
      tabTitle: 'Qdrant',
      guideTitle: 'Qdrant',
      guideDesc: '浏览 Qdrant 向量数据库的集合与数据',
      settingsTitle: 'Qdrant 设置',
      notConfiguredTitle: '尚未配置 Qdrant 连接',
      notConfiguredBody: '请打开「设置 → Qdrant 设置」，填写 Qdrant 服务器的 Base URL（及可选的 API Token）后再回来。',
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
      storageNote: '连接信息仅保存在本机的 DSH 客户端存储中。',
      collections: '集合',
      refresh: '刷新',
      loading: '加载中…（build 20261128-5）',
      empty: '服务器上还没有集合。',
      fetchFail: '加载失败',
      backToList: '返回集合列表',
      pointsCount: '点数',
      vectorDim: '向量维度',
      status: '状态',
      sample: '样例数据（前 10 条）',
      noSample: '该集合暂无数据。',
      payload: 'payload',
      vectorsHidden: '（向量已省略）',
      openDetail: '查看详情',
      corsHint: '',
      embTitle: 'Embedding 服务（向量搜索用，可选）',
      embUrlLabel: 'Embedding Base URL',
      embUrlPlaceholder: 'http://host:9997',
      embModelLabel: 'Embedding 模型名',
      embModelPlaceholder: 'bge-m3',
      embKeyLabel: 'Embedding API Token（可选）',
      embKeyPlaceholder: '留空表示匿名访问',
      embTest: '测试向量服务',
      searchTitle: '向量搜索',
      searchPlaceholder: '输入文字进行语义搜索…',
      searchGo: '搜索',
      searching: '搜索中…',
      noResults: '没有匹配结果。',
      searchNeedsEmb: '向量搜索需要先在设置页配置 Embedding 服务（Base URL + 模型名）。',
      filterLabel: 'payload 过滤（格式：字段=值，多个条件用 && 连接，留空不过滤）',
      filterPlaceholder: '例如：source=user-memory&&topic=笔记',
      showVectors: '显示向量',
      hideVectors: '隐藏向量',
      vectorPrefix: '向量',
      createTitle: '新建集合',
      newNameLabel: '集合名',
      newDimLabel: '向量维度',
      newDistanceLabel: '距离度量',
      create: '创建',
      deleteBtn: '删除集合',
      confirmDelete: '确认删除？再点一次执行，不可恢复',
      created: '集合已创建',
      deleted: '集合已删除',
      score: '相似度',
    };
    const en = {
      tabTitle: 'Qdrant',
      guideTitle: 'Qdrant',
      guideDesc: 'Browse collections and data of your Qdrant server',
      settingsTitle: 'Qdrant Settings',
      notConfiguredTitle: 'Qdrant connection is not configured yet',
      notConfiguredBody: 'Open "Settings → Qdrant Settings" and fill in the Base URL (and an optional API token) of your Qdrant server first.',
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
      storageNote: 'Connection info is stored locally in this DSH client only.',
      collections: 'Collections',
      refresh: 'Refresh',
      loading: 'Loading…',
      empty: 'No collections on this server yet.',
      fetchFail: 'Failed to load',
      backToList: 'Back to collections',
      pointsCount: 'Points',
      vectorDim: 'Vector dim',
      status: 'Status',
      sample: 'Sample (first 10 points)',
      noSample: 'This collection has no points yet.',
      payload: 'payload',
      vectorsHidden: '(vectors omitted)',
      openDetail: 'Open',
      corsHint: '',
      embTitle: 'Embedding service (for vector search, optional)',
      embUrlLabel: 'Embedding Base URL',
      embUrlPlaceholder: 'http://host:9997',
      embModelLabel: 'Embedding model name',
      embModelPlaceholder: 'bge-m3',
      embKeyLabel: 'Embedding API token (optional)',
      embKeyPlaceholder: 'Leave empty for anonymous access',
      embTest: 'Test embedding service',
      searchTitle: 'Vector search',
      searchPlaceholder: 'Type text for semantic search…',
      searchGo: 'Search',
      searching: 'Searching…',
      noResults: 'No matching results.',
      searchNeedsEmb: 'Vector search needs an embedding service configured in Settings (Base URL + model name).',
      filterLabel: 'Payload filter (key=value, join multiple with &&, empty = no filter)',
      filterPlaceholder: 'e.g. source=user-memory&&topic=notes',
      showVectors: 'Show vectors',
      hideVectors: 'Hide vectors',
      vectorPrefix: 'vector',
      createTitle: 'Create collection',
      newNameLabel: 'Collection name',
      newDimLabel: 'Vector size',
      newDistanceLabel: 'Distance',
      create: 'Create',
      deleteBtn: 'Delete collection',
      confirmDelete: 'Confirm delete? Click again — this cannot be undone',
      created: 'Collection created',
      deleted: 'Collection deleted',
      score: 'Score',
    };

    // ---------------------------------------------------------------- config
    // Connection info lives only in client localStorage. The web client has
    // no access to host process environment variables, so there is no env
    // fallback: the user fills in Base URL / token on the settings page.
    function readConfig() {
      const empty = { baseUrl: '', token: '', embUrl: '', embModel: '', embKey: '' };
      try {
        const raw = window.localStorage.getItem(STORE_KEY);
        if (!raw) return empty;
        const parsed = JSON.parse(raw);
        return {
          baseUrl: String(parsed.baseUrl ?? ''),
          token: String(parsed.token ?? ''),
          embUrl: String(parsed.embUrl ?? ''),
          embModel: String(parsed.embModel ?? ''),
          embKey: String(parsed.embKey ?? ''),
        };
      } catch {
        return empty;
      }
    }
    function writeConfig(config) {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(config));
      window.dispatchEvent(new CustomEvent(STORE_KEY));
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
    function withTimeout(promise) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('请求超时（10 秒）：服务器未响应，地址或端口可能有误')), REQUEST_TIMEOUT_MS);
        promise.then(
          (v) => { clearTimeout(timer); resolve(v); },
          (e) => { clearTimeout(timer); reject(e); });
      });
    }
    function isTimeout(error) {
      return error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    }
    function wrapNetError(e) {
      if (isTimeout(e) || /请求超时/.test(e && e.message)) return new Error('请求超时（10 秒）：服务器未响应，地址或端口可能有误');
      if (e instanceof TypeError) return new Error('请检查连接配置');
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
    async function apiRequest(method, config, path, payload) {
      const options = { method, headers: qdrantHeaders(config) };
      if (payload !== undefined) {
        options.headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers);
        options.body = JSON.stringify(payload);
      }
      let response;
      try {
        response = await withTimeout(fetch(qdrantBase(config) + path, Object.assign(options, fetchTimeout())));
      } catch (e) {
        throw wrapNetError(e);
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
    // OpenAI-compatible /embeddings on a separate service (Infinity on the
    // 91 server). Configured as its own URL/model/key triple.
    async function embedText(config, text) {
      if (config.embUrl.trim() === '' || config.embModel.trim() === '') throw new Error('NEED_EMB_CONFIG');
      const base = config.embUrl.trim().replace(/\/+$/, '');
      const headers = { 'Content-Type': 'application/json' };
      if (config.embKey.trim() !== '') headers['Authorization'] = 'Bearer ' + config.embKey.trim();
      let response;
      try {
        response = await withTimeout(fetch(base + '/embeddings', Object.assign({
          method: 'POST', headers, body: JSON.stringify({ model: config.embModel.trim(), input: [text] }),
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
      const vector = body && body.data && body.data[0] && body.data[0].embedding;
      if (!Array.isArray(vector)) throw new Error('Embedding 服务返回格式异常');
      return vector;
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
      const payload = { vector, limit: 10, with_payload: true };
      if (filter) payload.filter = filter;
      const result = await apiPost(config, '/collections/' + encodeURIComponent(name) + '/points/search', payload);
      return result || [];
    }
    async function createCollection(config, name, size, distance) {
      return apiPut(config, '/collections/' + encodeURIComponent(name), { vectors: { size, distance } });
    }
    async function deleteCollection(config, name) {
      return apiDelete(config, '/collections/' + encodeURIComponent(name));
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
      border: '1px solid var(--dsw-alias-border-l3)',
      borderRadius: 'var(--dsw-radius-xl, 8px)', outline: 'none',
    };
    const buttonStyle = {
      padding: '6px 12px', fontSize: 12, cursor: 'pointer',
      border: '1px solid var(--dsw-alias-border-l3)',
      borderRadius: 'var(--dsw-radius-xl, 8px)',
      background: 'var(--dsw-alias-bg-layer-1)',
      color: 'var(--dsw-alias-label-primary)',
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
      background: hovered ? 'var(--dsw-alias-interactive-bg-hover)' : 'var(--dsw-alias-bg-layer-1)',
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
          style: inputStyle, value, placeholder,
          type: type ?? 'text', spellCheck: false,
          onChange: (event) => onChange(event.target.value),
        }));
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
        style: rowStyle(hovered), onClick: () => onOpen(name),
        onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false),
        title: t('openDetail'),
      },
        h('span', { style: iconTile }, h(QdrantIcon, { size: 16, color: BRAND })),
        h('span', { style: { fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, name),
        h('span', { style: { flex: 1 } }),
        h('span', { style: muted }, count === null ? '…' : count === undefined ? '' : String(count)),
        h(ChevronIcon, null));
    }

    // Point counts are fetched in one batched pass (small concurrency limit)
    // and memoized per connection, instead of one uncoordinated request per
    // row. Refresh clears the cache; switching connection changes the key.
    const countCache = new Map(); // `${baseUrl}|${name}` -> number | undefined (failed)
    function countsCacheKey(config, name) {
      return config.baseUrl + '|' + name;
    }
    async function fetchCounts(config, names, onProgress, isCancelled) {
      const concurrency = 3;
      let cursor = 0;
      const worker = async () => {
        while (cursor < names.length) {
          if (isCancelled()) return;
          const name = names[cursor++];
          const key = countsCacheKey(config, name);
          if (!countCache.has(key)) {
            try {
              const d = await fetchCollectionDetail(config, name);
              countCache.set(key, d && typeof d.points_count === 'number' ? d.points_count : undefined);
            } catch {
              countCache.set(key, undefined);
            }
            if (!isCancelled()) onProgress();
          }
        }
      };
      await Promise.all(Array.from({ length: Math.min(concurrency, names.length) }, worker));
    }

    function CollectionList({ t, config, onOpen }) {
      const [items, setItems] = React.useState(null);
      const [error, setError] = React.useState(null);
      const [reload, setReload] = React.useState(0);
      const [countTick, setCountTick] = React.useState(0);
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
            style: inputStyle, value: nDistance,
            onChange: (e) => setNDistance(e.target.value),
          },
            h('option', { value: 'Cosine' }, 'Cosine'),
            h('option', { value: 'Euclid' }, 'Euclid'),
            h('option', { value: 'Dot' }, 'Dot'),
            h('option', { value: 'Manhattan' }, 'Manhattan'))),
        h('div', { style: { marginTop: 12 } },
          h('button', { style: buttonStyle, onClick: submitCreate }, t('create'))));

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
          h('button', { style: buttonStyle, onClick: () => { setNotice(null); setCreateOpen((v) => !v); } }, t('createTitle')),
          h('button', { style: buttonStyle, onClick: () => setReload((n) => n + 1) }, t('refresh'))));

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
          count: countCache.get(countsCacheKey(config, c.name)) ?? null,
          onOpen,
        }));
      }

      return h('div', { style: padSm },
        header,
        createForm,
        noticeLine,
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } }, rows));
    }

    function CollectionDetail({ t, config, name, onBack }) {
      const [detail, setDetail] = React.useState(null);
      const [sample, setSample] = React.useState(null);
      const [error, setError] = React.useState(null);
      const [withVector, setWithVector] = React.useState(false);
      const [filterText, setFilterText] = React.useState('');
      const [appliedFilter, setAppliedFilter] = React.useState(null);
      const [filterError, setFilterError] = React.useState(null);
      const [query, setQuery] = React.useState('');
      const [searching, setSearching] = React.useState(false);
      const [results, setResults] = React.useState(null);
      const [searchError, setSearchError] = React.useState(null);
      const [deleteArmed, setDeleteArmed] = React.useState(false);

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
        setError(null); setDetail(null); setSample(null);
        (async () => {
          try {
            const d = await fetchCollectionDetail(config, name);
            if (!alive) return;
            setDetail(d);
            try {
              const points = await fetchSamplePoints(config, name, withVector, appliedFilter);
              if (alive) setSample(points);
            } catch (e) { if (alive) setSample({ error: e }); }
          } catch (e) { if (alive) setError(wrapNetError(e)); }
        })();
        return () => { alive = false; };
      }, [config.baseUrl, config.token, name, withVector, appliedFilter]);

      const runSearch = async () => {
        if (query.trim() === '' || searching) return;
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

      const vcfg = detail && detail.config && detail.config.params && detail.config.params.vectors;
      const dim = vcfg && typeof vcfg.size === 'number' ? vcfg.size
        : (vcfg && typeof vcfg === 'number' ? vcfg : null);

      const embReady = config.embUrl.trim() !== '' && config.embModel.trim() !== '';

      const searchPart = h('div', { style: { marginTop: 14 } },
        h('div', { style: { display: 'flex', gap: 8 } },
          h('input', {
            style: inputStyle, value: query, placeholder: t('searchPlaceholder'),
            spellCheck: false,
            onChange: (e) => setQuery(e.target.value),
            onKeyDown: (e) => { if (e.key === 'Enter') runSearch(); },
          }),
          h('button', { style: buttonStyle, onClick: runSearch }, searching ? t('searching') : t('searchGo'))),
        !embReady ? h('div', { style: Object.assign({}, muted, { marginTop: 6 }) }, t('searchNeedsEmb')) : null,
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
          style: inputStyle, value: filterText, placeholder: t('filterLabel'),
          spellCheck: false,
          onChange: (e) => setFilterText(e.target.value),
          onKeyDown: (e) => { if (e.key === 'Enter') applyFilter(); },
          onBlur: applyFilter,
        }),
        filterError !== null ? h('div', { style: { fontSize: 12, color: '#d0453c', marginTop: 6 } }, filterError) : null);

      let samplePart;
      if (sample === null) {
        samplePart = h('div', { style: muted }, t('loading'));
      } else if (sample.error) {
        samplePart = errorBox(t, sample.error.message || String(sample.error));
      } else if (sample.length === 0) {
        samplePart = h('div', { style: muted }, t('noSample'));
      } else {
        const summarize = (p) => {
          const text = p.payload === undefined || p.payload === null ? '' : JSON.stringify(p.payload);
          return text.length > 160 ? text.slice(0, 160) + '…' : text;
        };
        const sampleRowStyle = {
          padding: '8px 12px', fontSize: 12, lineHeight: '18px',
          borderBottom: '1px solid var(--dsw-alias-border-l3)', overflowWrap: 'anywhere',
        };
        const cards = sample.map((p) => h('div', { key: p.id, style: sampleRowStyle },
          h('span', { style: { color: 'var(--dsw-alias-label-tertiary)', marginRight: 8 } }, String(p.id)),
          h('span', { style: { color: 'var(--dsw-alias-label-secondary)' }, title: p.payload ? JSON.stringify(p.payload, null, 1) : undefined },
            summarize(p))));
        samplePart = h('div', null,
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
            h('div', { style: labelStyle }, t('sample')),
            h('div', { style: { display: 'flex', gap: 8 } },
              h('button', { style: buttonStyle, onClick: () => setWithVector((v) => !v) },
                withVector ? t('hideVectors') : t('showVectors')))),
          h('div', {
            style: {
              border: '1px solid var(--dsw-alias-border-l3)',
              borderRadius: 'var(--dsw-radius-xl, 8px)', overflow: 'hidden',
              background: 'var(--dsw-alias-bg-layer-1)',
            },
          }, cards));
      }

      return h('div', { style: padSm },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 } },
          h('button', { style: buttonStyle, onClick: onBack }, '← ' + t('backToList')),
          h('span', { style: { flex: 1 } }),
          h('button', {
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
                detail.status ? stat(t('status'), detail.status) : null),
              searchPart,
              filterPart,
              samplePart));
    }

    // ------------------------------------------------------- right-bar body
    function QdrantBody({ t }) {
      const [config, setConfig] = React.useState(readConfig);
      const [selected, setSelected] = React.useState(null);
      React.useEffect(() => {
        const refresh = () => setConfig(readConfig());
        window.addEventListener(STORE_KEY, refresh);
        return () => window.removeEventListener(STORE_KEY, refresh);
      }, []);
      if (!isConfigured(config)) {
        return h('div', { style: pad },
          h('span', { style: iconTile }, h(QdrantIcon, { size: 20, color: BRAND })),
          h('div', { style: { fontSize: 14, fontWeight: 600, color: 'var(--dsw-alias-label-primary)', margin: '12px 0 6px' } }, t('notConfiguredTitle')),
          h('div', { style: { fontSize: 13, lineHeight: '20px', color: 'var(--dsw-alias-label-secondary)' } }, t('notConfiguredBody')));
      }
      const badUrl = urlProblem(config);
      if (badUrl !== '') {
        return h('div', { style: pad },
          h('div', { style: { fontSize: 14, fontWeight: 600, color: '#d0453c', margin: '12px 0 6px' } }, badUrl),
          h('div', { style: { fontSize: 13, lineHeight: '20px', color: 'var(--dsw-alias-label-secondary)' } }, t('notConfiguredBody')));
      }
      return selected !== null
        ? h(CollectionDetail, { t, config, name: selected, onBack: () => setSelected(null) })
        : h(CollectionList, { t, config, onOpen: setSelected });
    }

    // ------------------------------------------------------- settings page
    function QdrantSettings({ t, close }) {
      const initial = readConfig();
      const [baseUrl, setBaseUrl] = React.useState(() => initial.baseUrl);
      const [token, setToken] = React.useState(() => initial.token);
      const [embUrl, setEmbUrl] = React.useState(() => initial.embUrl);
      const [embModel, setEmbModel] = React.useState(() => initial.embModel);
      const [embKey, setEmbKey] = React.useState(() => initial.embKey);
      // Section-scoped status: { kind: 'ok'|'error'|'busy'|'saved', text }
      const [qStatus, setQStatus] = React.useState(null);
      const [eStatus, setEStatus] = React.useState(null);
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
        writeConfig(Object.assign(readConfig(), { embUrl, embModel, embKey }));
        setEStatus({ kind: 'saved', text: t('saved') });
      };
      const testEmb = async () => {
        if (embUrl.trim() === '' || embModel.trim() === '') { setEStatus({ kind: 'error', text: t('searchNeedsEmb') }); return; }
        setEStatus({ kind: 'busy', text: t('testing') });
        try {
          const vector = await embedText({ embUrl, embModel, embKey }, '连接测试');
          setEStatus({ kind: 'ok', text: t('testOk') + '（' + vector.length + ' 维）' });
        } catch (error) {
          setEStatus({ kind: 'error', text: t('testFail') + ': ' + (error && error.message ? error.message : String(error)) });
        }
      };

      const sectionStyle = {
        border: '1px solid var(--dsw-alias-border-l3)',
        borderRadius: 'var(--dsw-radius-xl, 8px)',
        padding: '4px 14px 14px', marginTop: 14,
      };
      const actions = (status, onSave, onTest, testLabel) => h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 16 } },
        h('button', { style: buttonStyle, onClick: onSave }, t('save')),
        h('button', { style: buttonStyle, onClick: onTest }, testLabel),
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
          h(Field, { label: t('embModelLabel'), value: embModel, onChange: setEmbModel, placeholder: t('embModelPlaceholder') }),
          h(Field, { label: t('embKeyLabel'), value: embKey, onChange: setEmbKey, placeholder: t('embKeyPlaceholder'), type: 'password' }),
          actions(eStatus, saveEmb, testEmb, t('embTest'))),
        h('div', { style: noteStyle }, t('storageNote')));
    }

    // ---------------------------------------------------------------- apply
    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'qdrant: dictionaries');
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
      },
    };
  },
});
