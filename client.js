window.__ModuleLoader__.load({
  id: 'dsh-qdrant',
  factory(require) {
    console.log('[dsh-qdrant] client build 20261128-6 (nebula view)');
    const React = require('react');
    const h = React.createElement;

    const NS = 'qdrant';
    const TAB_ID = 'dsh-qdrant';
    const VIEW_ID = 'qdrant-nebula';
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
      loading: '加载中…（build 20261128-6）',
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
      nebulaTab: '星云',
      nebulaTitle: 'Qdrant 星云',
      nebulaLoad: '加载',
      nebulaPick: '选择集合',
      nebulaLoadingPoints: '拉取向量中…',
      nebulaComputing: '计算投影中…',
      nebulaEmpty: '该集合没有数据。',
      nebulaLimitLabel: '点数上限',
      nebulaClose: '关闭',
      nebulaHits: '命中',
      nebulaNeedVector: '该集合的向量无法读取（可能是 named vectors），星云需要向量数据。',
      payloadEmpty: '该点没有 payload',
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
      nebulaTab: 'Nebula',
      nebulaTitle: 'Qdrant Nebula',
      nebulaLoad: 'Load',
      nebulaPick: 'Select collections',
      nebulaLoadingPoints: 'Fetching vectors…',
      nebulaComputing: 'Projecting…',
      nebulaEmpty: 'This collection has no points.',
      nebulaLimitLabel: 'Point limit',
      nebulaClose: 'Close',
      nebulaNeedVector: 'Vectors of this collection cannot be read (named vectors?); the nebula needs vector data.',
      payloadEmpty: 'No payload on this point',
    };

    // ---------------------------------------------------------------- config
    // Connection info lives only in client localStorage. The web client has
    // no access to host process environment variables, so there is no env
    // fallback: the user fills in Base URL / token on the settings page.
    function readConfig() {
      const empty = { baseUrl: '', token: '', embUrl: '', embModel: '', embKey: '', nebulaMaxPoints: NEBULA_POINTS_DEFAULT, nebulaCollection: '' };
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
          nebulaMaxPoints: clampMaxPoints(parsed.nebulaMaxPoints),
          nebulaCollection: String(parsed.nebulaCollection ?? ''),
        };
      } catch {
        return empty;
      }
    }
    // Star-nebula point fetch limit: default 1024, clamped to sane bounds.
    const NEBULA_POINTS_DEFAULT = 1024;
    function clampMaxPoints(value) {
      const n = Number(value);
      if (!Number.isFinite(n) || n <= 0) return NEBULA_POINTS_DEFAULT;
      return Math.max(10, Math.min(20000, Math.round(n)));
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
    function withTimeout(promise, ms) {
      const limit = ms ?? REQUEST_TIMEOUT_MS;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('请求超时（' + Math.round(limit / 1000) + ' 秒）：服务器未响应，地址或端口可能有误')), limit);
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

    // ------------------------------------------------------- nebula: layout
    // Client-side 3D layout for the conversation-view nebula. Vectors are
    // projected to 3D with a power-iteration PCA over a covariance matrix
    // estimated from a strided sample (the full n×dim sum is unnecessary —
    // the basis converges on 800 points and every point is then projected
    // with 3 dot products). Heavy steps yield to the event loop between
    // chunks so the UI never freezes.
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

    function vectorOf(point) {
      const v = point && point.vector;
      if (Array.isArray(v)) return v;
      if (v && typeof v === 'object') {
        for (const key of Object.keys(v)) if (Array.isArray(v[key])) return v[key];
      }
      return null;
    }

    async function fetchScrollAll(config, name, maxPoints, onProgress, isCancelled, onChunk) {
      // One page of vectors on a large collection can take >10s on the
      // server, so the per-request timeout is relaxed to 60s; payloads are
      // fetched per-point on click.
      const PAGE = 32;
      const PAGE_TIMEOUT_MS = 60000;
      const points = [];
      let offset = null;
      for (;;) {
        if (isCancelled()) return { points, truncated: false };
        const payload = { limit: PAGE, with_payload: false, with_vector: true };
        if (offset !== null) payload.offset = offset;
        const result = await apiPostTimeout(config, '/collections/' + encodeURIComponent(name) + '/points/scroll', payload, PAGE_TIMEOUT_MS);
        const page = (result && result.points) || [];
        for (const p of page) if (points.length < maxPoints && vectorOf(p)) points.push(p);
        if (onChunk && points.length > 0) { onChunk(points); await tick(); }
        if (points.length >= maxPoints) return { points, truncated: true };
        if (!result || !result.next_page_offset) return { points, truncated: false };
        offset = result.next_page_offset;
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

    async function computeBasis(points) {
      const n = points.length;
      const dim = vectorOf(points[0]).length;
      const mean = new Float64Array(dim);
      for (let s = 0; s < n; s++) {
        const v = vectorOf(points[s]);
        for (let i = 0; i < dim; i++) mean[i] += v[i];
      }
      for (let i = 0; i < dim; i++) mean[i] /= n;

      // Covariance from a strided sample (<= 800 rows), accumulated
      // symmetrically into the lower triangle only.
      const stride = Math.max(1, Math.ceil(n / 800));
      let sampleCount = 0;
      for (let s = 0; s < n; s += stride) sampleCount++;
      const C = new Float64Array(dim * dim);
      for (let s = 0; s < n; s += stride) {
        const v = vectorOf(points[s]);
        for (let i = 0; i < dim; i++) {
          const vi = v[i] - mean[i];
          const row = i * dim;
          for (let j = 0; j <= i; j++) C[row + j] += vi * (v[j] - mean[j]);
        }
      }
      const invN = 1 / sampleCount;
      for (let k = 0; k < C.length; k++) C[k] *= invN;
      for (let i = 0; i < dim; i++) for (let j = 0; j < i; j++) C[j * dim + i] = C[i * dim + j];
      await tick();

      // Top-3 eigenvectors via power iteration with deflation.
      const basis = [];
      let seed = 0x9e3779b9;
      const rand = () => {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        return seed / 0x7fffffff - 0.5;
      };
      for (let c = 0; c < 3; c++) {
        let b = new Float64Array(dim);
        let norm = 0;
        for (let i = 0; i < dim; i++) { b[i] = rand(); norm += b[i] * b[i]; }
        norm = Math.sqrt(norm) || 1;
        for (let i = 0; i < dim; i++) b[i] /= norm;
        let lambda = 0;
        for (let it = 0; it < 48; it++) {
          const w = new Float64Array(dim);
          for (let i = 0; i < dim; i++) {
            const row = i * dim;
            let acc = 0;
            for (let j = 0; j < dim; j++) acc += C[row + j] * b[j];
            w[i] = acc;
          }
          let wn = 0;
          for (let i = 0; i < dim; i++) wn += w[i] * w[i];
          lambda = Math.sqrt(wn);
          wn = wn || 1;
          for (let i = 0; i < dim; i++) b[i] = w[i] / Math.sqrt(wn);
          if (it % 8 === 7) await tick();
        }
        for (let i = 0; i < dim; i++) {
          const row = i * dim;
          const bi = b[i];
          for (let j = 0; j < dim; j++) C[row + j] -= lambda * bi * b[j];
        }
        basis.push(b);
        await tick();
      }
      return { basis, mean };
    }

    // Project every point with a previously computed basis, then normalize
    // into a unit-ish box. Cheap enough to run after every streamed page.
    function projectAll(points, { basis, mean }) {
      const n = points.length;
      const dim = mean.length;
      const coords = new Float32Array(n * 3);
      let maxAbs = 0;
      for (let s = 0; s < n; s++) {
        const v = vectorOf(points[s]);
        let a = 0, bb = 0, cc = 0;
        for (let i = 0; i < dim; i++) {
          const d = v[i] - mean[i];
          a += d * basis[0][i]; bb += d * basis[1][i]; cc += d * basis[2][i];
        }
        coords[s * 3] = a; coords[s * 3 + 1] = bb; coords[s * 3 + 2] = cc;
        maxAbs = Math.max(maxAbs, Math.abs(a), Math.abs(bb), Math.abs(cc));
      }
      if (maxAbs > 0) {
        const inv = 1 / maxAbs;
        for (let k = 0; k < coords.length; k++) coords[k] *= inv;
      }
      return coords;
    }

    async function computeLayout(points) {
      const layout = await computeBasis(points);
      return projectAll(points, layout);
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

    // Cached parse of the theme ring color for edge gradients.
    const ringRGBCache = { key: null, rgb: null };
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
    };
    // The currently mounted NebulaView registers its state setters here so a
    // load started on an earlier mount keeps updating the visible view.
    let nebulaNotify = null;
    let nebulaLoadSeq = 0;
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
    function makeStarColors(labels, n, k) {
      const colors = new Array(n);
      for (let i = 0; i < n; i++) {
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

    // ------------------------------------------------------- nebula: canvas
    // Tiny 3D projector: yaw/pitch rotation, perspective divide, painter's
    // order. Redraws on demand (events + data), never on a timer.
    function createNebulaEngine(canvas, onPick, onAnchor) {
      const g = canvas.getContext('2d');
      const S = {
        yaw: 0.5, pitch: -0.25, zoom: 1,
        coords: null, colors: null, n: 0,
        screen: null, hits: null, selected: -1, hover: -1,
        dragging: false, lastX: 0, lastY: 0, moved: false,
      };
      const DIST = 3.2, FOV = 2.0;
      let rafId = 0, lastAnim = 0;
      // Threads breathe and carry a travelling glimmer; the loop throttles
      // itself to ~24fps and only runs while there are threads to animate.
      const ANIM_MIN_MS = 1000 / 24;
      const animLoop = (t) => {
        if (!S.coords || !S.n) { rafId = 0; return; }
        if (t - lastAnim >= ANIM_MIN_MS) { lastAnim = t; draw(t); }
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
        draw();
      }

      function draw(nowTs) {
        const T = typeof nowTs === 'number' ? nowTs : performance.now();
        const w = canvas.width, hh = canvas.height, cx = w / 2, cy = hh / 2;
        const R = Math.min(w, hh) * 0.52 * S.zoom;
        g.clearRect(0, 0, w, hh);
        if (!S.coords) return;
        // canvas 2D can't take CSS vars — resolve the theme token once per draw
        let ringColor = '#ffffff';
        try {
          const v = getComputedStyle(canvas).getPropertyValue('--dsw-alias-label-primary').trim();
          if (v !== '') ringColor = v;
        } catch { /* keep fallback */ }
        const cosY = Math.cos(S.yaw), sinY = Math.sin(S.yaw);
        const cosP = Math.cos(S.pitch), sinP = Math.sin(S.pitch);
        const rBase = Math.max(1.2, Math.min(w, hh) / 380);
        const order = new Array(S.n);
        for (let i = 0; i < S.n; i++) {
          const x = S.coords[i * 3], y = S.coords[i * 3 + 1], z = S.coords[i * 3 + 2];
          const x1 = x * cosY + z * sinY;
          const z1 = -x * sinY + z * cosY;
          const y1 = y * cosP - z1 * sinP;
          const z2 = y * sinP + z1 * cosP;
          const depth = DIST - z2;
          const pers = FOV / depth;
          S.screen[i * 3] = cx + x1 * pers * R;
          S.screen[i * 3 + 1] = cy + y1 * pers * R;
          S.screen[i * 3 + 2] = depth;
          order[i] = i;
        }
        // gossamer threads under the points — screen coords are ready here.
        // Each thread is a bowed quadratic curve stroked in tapered segments
        // (bright mid-thread, fading tails) for the interstellar-filament
        // look; straight lines read as a graph, not a nebula.
        if (S.edges && S.edges.length) {
          // very dense thread fields animate half the threads (others stay
          // static) to keep the frame budget
          const animEvery = S.edges.length > 6000 ? 2 : 1;
          g.lineCap = 'round';
          // Gradients need rgba() strings; parse ringColor once per frame.
          if (ringRGBCache.key !== ringColor) {
            const m = /^#([0-9a-f]{6})$/i.exec(ringColor);
            ringRGBCache.key = ringColor;
            ringRGBCache.rgb = m
              ? [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)]
              : [200, 200, 210];
          }
          const cr = ringRGBCache.rgb[0], cg = ringRGBCache.rgb[1], cb = ringRGBCache.rgb[2];
          const rgba = (a) => 'rgba(' + cr + ',' + cg + ',' + cb + ',' + a.toFixed(3) + ')';
          let ei = 0;
          for (let k = 0; k < S.edges.length; k++) {
            const e = S.edges[k];
            const ax = S.screen[e.i * 3], ay = S.screen[e.i * 3 + 1];
            const bx = S.screen[e.j * 3], by = S.screen[e.j * 3 + 1];
            const da = S.screen[e.i * 3 + 2], db = S.screen[e.j * 3 + 2];
            if (da >= DIST - 0.05 || db >= DIST - 0.05) continue;
            const dx = bx - ax, dy = by - ay;
            const len2 = dx * dx + dy * dy;
            if (len2 < 1) continue;
            // gravity deflection: each thread arcs toward the denser end —
            // the control point slides along the chord toward the massive
            // hub, so lines visibly converge on dense regions
            const hsh = Math.abs(((e.i * 73856093) ^ (e.j * 19349663)) % 1000) / 1000;
            const len = Math.sqrt(len2);
            const towardJ = !S.deg || S.deg[e.j] > S.deg[e.i];
            const pull = (S.deg && S.deg[e.i] !== S.deg[e.j] ? 0.14 + 0.14 * hsh : 0) * (towardJ ? 1 : -1);
            const bow = len * (0.06 + 0.05 * hsh);
            const mx = (ax + bx) / 2 + dx * pull + (-dy / len) * bow;
            const my = (ay + by) / 2 + dy * pull + (dx / len) * bow;
            let boost = 1;
            if (S.hits !== null) boost = (S.hits.has(e.i) || S.hits.has(e.j)) ? 3 : 0.05;
            if (e.i === S.selected || e.j === S.selected) boost = Math.max(boost, 6);
            const animated = (ei++ % animEvery) === 0;
            // breathing: whole thread slowly brightens and dims; a glimmer
            // pulse travels toward the denser end (gravity), offset per thread
            const breathe = animated && T > 0 ? 0.72 + 0.28 * Math.sin(T * 0.0012 + hsh * 6.2832) : 1;
            const rawPulse = animated && T > 0 ? ((T * 0.00022 + hsh) % 1) : -1;
            const pulse = rawPulse >= 0 && S.edgeFlow && S.edgeFlow[k] === 1 ? 1 - rawPulse : rawPulse;
            // One smooth quadratic stroke per thread — no segmentation. The
            // end fade comes from a gradient along the chord; short threads
            // skip the gradient and stroke with a flat low alpha.
            const base = Math.min(0.6, e.alpha * breathe * boost);
            if (base < 0.008) continue;
            g.lineWidth = Math.max(0.5, rBase * 0.22);
            g.beginPath();
            g.moveTo(ax, ay);
            g.quadraticCurveTo(mx, my, bx, by);
            if (Math.sqrt(len2) > 60) {
              const grad = g.createLinearGradient(ax, ay, bx, by);
              grad.addColorStop(0, rgba(base * 0.1));
              grad.addColorStop(0.5, rgba(base));
              if (pulse >= 0) {
                const w = 0.045;
                if (pulse - w > 0.01) grad.addColorStop(pulse - w, rgba(base));
                grad.addColorStop(Math.min(0.99, Math.max(0.01, pulse)), rgba(Math.min(0.85, base * 2.2)));
                if (pulse + w < 0.99) grad.addColorStop(pulse + w, rgba(base));
              }
              grad.addColorStop(1, rgba(base * 0.1));
              g.strokeStyle = grad;
            } else {
              g.globalAlpha = base * 0.7;
              g.strokeStyle = ringColor;
            }
            g.stroke();
            g.globalAlpha = 1;
          }
          g.strokeStyle = ringColor;
        }
        order.sort((a, b) => S.screen[b * 3 + 2] - S.screen[a * 3 + 2]);
        for (const i of order) {
          const sx = S.screen[i * 3], sy = S.screen[i * 3 + 1];
          const pers = FOV / S.screen[i * 3 + 2];
          const isHit = S.hits ? S.hits.has(i) : null;
          const dimmed = S.hits !== null && !isHit;
          // breathing: each star slowly swells and fades on its own phase
          const phase = ((i * 2654435761) % 1000) / 1000 * 6.2832;
          const twinkle = dimmed ? 1 : 0.78 + 0.22 * Math.sin(T * 0.0016 + phase);
          const alpha = dimmed ? 0.08 : (isHit ? 0.95 : 0.72) * twinkle;
          const rad = rBase * (0.7 + 0.5 * pers) * (isHit ? 2.6 : 1) * (dimmed ? 1 : 0.88 + 0.24 * twinkle);
          g.fillStyle = S.colors[i];
          // star look: faint tight glow, a sharp bright core, and four
          // diffraction spikes (thin cross) whose length shimmers
          g.globalAlpha = alpha * 0.18;
          g.beginPath(); g.arc(sx, sy, rad * 1.7, 0, 6.2832); g.fill();
          g.globalAlpha = alpha;
          g.beginPath(); g.arc(sx, sy, rad * 0.75, 0, 6.2832); g.fill();
          const hsh2 = ((i * 40503) % 997) / 997;
          const hsh3 = ((i * 653573) % 887) / 887;
          const hsh4 = ((i * 15487429) % 769) / 769;
          // sparkle rays: filled tapered diamonds (wide at the core, sharp
          // at the tip) instead of stroked lines — lines read as road spikes
          const rot = hsh2 * 3.1416;
          const spikeBase = rad * (2.6 + 1.3 * hsh3) * (0.75 + 0.25 * twinkle) * (isHit ? 1.6 : 1);
          if (spikeBase > 2 && !dimmed) {
            const wv = Math.max(0.9, spikeBase * 0.13);
            const spark = (ang, L) => {
              const c = Math.cos(ang), s = Math.sin(ang);
              g.moveTo(sx + c * L, sy + s * L);
              g.lineTo(sx - s * wv, sy + c * wv);
              g.lineTo(sx - c * L, sy - s * L);
              g.lineTo(sx + s * wv, sy - c * wv);
              g.closePath();
            };
            g.globalAlpha = alpha * 0.45;
            g.fillStyle = S.colors[i];
            g.beginPath();
            spark(rot, spikeBase);
            spark(rot + 1.5708, spikeBase * (0.55 + 0.3 * hsh4));
            if (hsh4 > 0.55) spark(rot + 0.6 + hsh3, spikeBase * 0.45);
            g.fill();
          }
          if (i === S.selected || i === S.hover) {
            g.globalAlpha = 0.9;
            g.strokeStyle = i === S.selected ? ringColor : 'rgba(255,255,255,0.6)';
            g.lineWidth = Math.max(1, rBase * 0.6);
            g.beginPath(); g.arc(sx, sy, rad + rBase * 1.6, 0, 6.2832); g.stroke();
          }
        }
        g.globalAlpha = 1;
        // Report the selected point's anchor in CSS pixels so the detail
        // bubble can follow it; null clears the bubble.
        if (onAnchor) {
          try {
            const dpr = window.devicePixelRatio || 1;
            if (S.selected >= 0 && S.selected < S.n) {
              const rect = canvas.getBoundingClientRect();
              onAnchor(S.screen[S.selected * 3] / dpr, S.screen[S.selected * 3 + 1] / dpr, rect.width, rect.height);
            } else onAnchor(null);
          } catch { /* anchor reporting is best-effort */ }
        }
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
          draw();
        } else {
          const rect = canvas.getBoundingClientRect();
          const dpr = window.devicePixelRatio || 1;
          const i = pick((e.clientX - rect.left) * dpr, (e.clientY - rect.top) * dpr);
          const next = i >= 0 ? i : -1;
          if (next !== S.hover) { S.hover = next; draw(); }
          canvas.style.cursor = next >= 0 ? 'pointer' : 'grab';
        }
      };
      const onUp = (e) => {
        if (!S.dragging) return;
        S.dragging = false;
        if (!S.moved) {
          const rect = canvas.getBoundingClientRect();
          const dpr = window.devicePixelRatio || 1;
          onPick(pick((e.clientX - rect.left) * dpr, (e.clientY - rect.top) * dpr));
        }
      };
      const onWheel = (e) => {
        e.preventDefault();
        S.zoom = Math.max(0.3, Math.min(6, S.zoom * Math.exp(-e.deltaY * 0.0012)));
        draw();
      };
      const onLeave = () => { if (S.hover !== -1) { S.hover = -1; draw(); } };

      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointerleave', onLeave);
      canvas.addEventListener('wheel', onWheel, { passive: false });

      return {
        resize,
        setData(coords, colors, edges) {
          S.coords = coords; S.colors = colors;
          S.n = coords.length / 3;
          S.screen = new Float32Array(S.n * 3);
          S.edges = Array.isArray(edges) && edges.length ? edges : null;
          // node degree = local density → thread pulses flow "downhill"
          // toward denser regions (gravity)
          if (S.edges) {
            const deg = new Uint16Array(S.n);
            for (const e of S.edges) { deg[e.i]++; deg[e.j]++; }
            S.deg = deg;
            S.edgeFlow = new Uint8Array(S.edges.length);
            for (let k = 0; k < S.edges.length; k++) {
              const e = S.edges[k];
              S.edgeFlow[k] = deg[e.i] <= deg[e.j] ? 0 : 1; // 0: i→j, 1: j→i
            }
          } else { S.deg = null; S.edgeFlow = null; }
          S.selected = -1; S.hover = -1;
          draw();
          ensureAnim();
        },
        setHits(indices) { S.hits = indices && indices.size > 0 ? indices : null; S.selected = -1; draw(); ensureAnim(); },
        setSelected(i) { S.selected = i; draw(); ensureAnim(); },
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

    // ------------------------------------------------------- nebula: views
    // Registered as a conversation.view entry: the session header gains a
    // 「星云」 tab next to 对话/轨迹, and this component owns the whole area.
    function NebulaCanvas({ coords, colors, edges: edgesData, hitIds, selected, onPickRef, onAnchorRef }) {
      const ref = React.useRef(null);
      const engineRef = React.useRef(null);
      React.useEffect(() => {
        const canvas = ref.current;
        const engine = createNebulaEngine(canvas, (i) => onPickRef.current(i),
          (...args) => { if (onAnchorRef.current) onAnchorRef.current(args); });
        engineRef.current = engine;
        const host = canvas.parentElement;
        const ro = new ResizeObserver(() => engine.resize());
        ro.observe(host);
        engine.resize();
        return () => { ro.disconnect(); engine.detach(); engineRef.current = null; };
      }, []);
      React.useEffect(() => { if (engineRef.current) engineRef.current.setData(coords, colors, edgesData); }, [coords, colors, edgesData]);
      React.useEffect(() => { if (engineRef.current) engineRef.current.setHits(hitIds); }, [hitIds]);
      React.useEffect(() => { if (engineRef.current) engineRef.current.setSelected(selected); }, [selected]);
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

    // ------------------------------------------------------- nebula: edges
    // Faint "gossamer" links: each point connects to its K most aligned
    // neighbours in the projected space; weaker alignment → fainter line.
    // Full O(n·n) scan, chunked with tick() so big clouds don't freeze the
    // UI while the scan runs.
    async function buildEdges(coords, n, isCancelled) {
      const K = 2, TH = 0.78, MAX_EDGES = 20000;
      const CHUNK_ROWS = 256;
      const norm = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = coords[i * 3], y = coords[i * 3 + 1], z = coords[i * 3 + 2];
        norm[i] = Math.hypot(x, y, z) || 1;
      }
      const best = new Float32Array(K);
      const bestJ = new Int32Array(K);
      const edges = [];
      for (let i = 0; i < n; i++) {
        if ((i % CHUNK_ROWS) === 0) {
          await tick();
          if (isCancelled && isCancelled()) return null;
        }
        best.fill(-1); bestJ.fill(-1);
        const ix = coords[i * 3] / norm[i], iy = coords[i * 3 + 1] / norm[i], iz = coords[i * 3 + 2] / norm[i];
        for (let j = 0; j < n; j++) {
          if (j === i) continue;
          const s = ix * coords[j * 3] / norm[j] + iy * coords[j * 3 + 1] / norm[j] + iz * coords[j * 3 + 2] / norm[j];
          // insertion into the tiny top-K list
          if (s <= best[K - 1]) continue;
          let slot = K - 1;
          while (slot > 0 && best[slot - 1] < s) { best[slot] = best[slot - 1]; bestJ[slot] = bestJ[slot - 1]; slot--; }
          best[slot] = s; bestJ[slot] = j;
        }
        for (let t = 0; t < K; t++) {
          const j = bestJ[t], s = best[t];
          if (j < 0 || s < TH || j < i) continue; // j<i keeps each pair once
          edges.push({ i, j, alpha: Math.min(0.14, ((s - TH) / (1 - TH)) * 0.16 + 0.02) });
          if (edges.length >= MAX_EDGES) return edges;
        }
      }
      return edges;
    }

    function NebulaView({ t }) {
      const [config, setConfig] = React.useState(readConfig);
      const [collections, setCollections] = React.useState(null);
      const [sel, setSel] = React.useState(() => (Array.isArray(nebulaCache.name) ? nebulaCache.name : (nebulaCache.name ? [nebulaCache.name] : [])));
      const [pickerOpen, setPickerOpen] = React.useState(false);
      const pickerRef = React.useRef(null);
      React.useEffect(() => {
        if (!pickerOpen) return;
        const onDoc = (e) => {
          if (pickerRef.current && !pickerRef.current.contains(e.target)) setPickerOpen(false);
        };
        document.addEventListener('pointerdown', onDoc);
        return () => document.removeEventListener('pointerdown', onDoc);
      }, [pickerOpen]);
      const [loadError, setLoadError] = React.useState(() => nebulaCache.error);
      const [phase, setPhase] = React.useState(() => nebulaCache.phase); // idle | loading | computing | ready
      const [progress, setProgress] = React.useState(() => nebulaCache.progress);
      const [streaming, setStreaming] = React.useState(() => nebulaCache.streaming);
      const [data, setData] = React.useState(() => nebulaCache.data); // {coords, colors, points, truncated}
      const [selected, setSelected] = React.useState(-1);
      const [query, setQuery] = React.useState('');
      const [searching, setSearching] = React.useState(false);
      const [searchError, setSearchError] = React.useState(null);
      const [hitIds, setHitIds] = React.useState(null); // Set<number> of indices
      const [limit, setLimit] = React.useState(() => clampMaxPoints(config.nebulaMaxPoints));
      const [limitText, setLimitText] = React.useState(() => String(clampMaxPoints(config.nebulaMaxPoints)));
      const [selectedPayload, setSelectedPayload] = React.useState(null);
      const [payloadLoading, setPayloadLoading] = React.useState(false);

      React.useEffect(() => {
        const refresh = () => setConfig(readConfig());
        window.addEventListener(STORE_KEY, refresh);
        return () => window.removeEventListener(STORE_KEY, refresh);
      }, []);

      // Keep nebulaNotify pointing at the live view instance on every render,
      // so a load that started before a remount still drives this view's state.
      React.useEffect(() => {
        nebulaNotify = { setPhase, setProgress, setStreaming, setLoadError };
        return () => { nebulaNotify = null; };
      });

      const loadCollection = React.useCallback(async (collectionNames) => {
        const names = Array.isArray(collectionNames)
          ? collectionNames.filter((x) => typeof x === 'string' && x !== '')
          : (collectionNames ? [collectionNames] : []);
        if (names.length === 0) return;
        // Module-level sequence: a load keeps committing into nebulaCache even
        // if the view is unmounted mid-flight, and is never mistaken for stale
        // after a remount (a fresh ref would reset to 0).
        const seq = ++nebulaLoadSeq;
        const cancelled = () => nebulaLoadSeq !== seq;
        // Every render-result goes through the session cache too, so the
        // cloud survives switching tabs while loading.
        const commit = (d) => { nebulaCache.data = d; nebulaCache.name = names; setData(d); };
        // Progress/phase mirrors in the session cache + forwarded to whatever
        // view instance is currently mounted (may be a later remount).
        const uPhase = (v) => { nebulaCache.phase = v; if (nebulaNotify) nebulaNotify.setPhase(v); };
        const uProgress = (v) => { nebulaCache.progress = v; if (nebulaNotify) nebulaNotify.setProgress(v); };
        const uStreaming = (v) => { nebulaCache.streaming = v; if (nebulaNotify) nebulaNotify.setStreaming(v); };
        const uError = (v) => { nebulaCache.error = v; if (nebulaNotify) nebulaNotify.setLoadError(v); };
        uPhase('loading'); uProgress(0); uStreaming(true); uError(null);
        setData(null); setSelected(-1); setHitIds(null); setSearchError(null);
        setSelectedPayload(null); setPayloadLoading(false);
        try {
          let layout = null;
          // Streamed rendering: after each page, incrementally project the
          // newly arrived points with a basis learned from the first pages,
          // so stars appear while the rest is still downloading. Edges are
          // built once, at the end.
          let raw = null, rawN = 0, maxAbs = 0, scale = 0;
          let lastCoords = null, lastColors = null;
          const projectChunk = async (pts) => {
            // Learn the projection basis only from a decent sample: with the
            // first tiny collection (e.g. 18 points in 1024 dims) the
            // covariance is near-singular and PC2/PC3 come out as noise,
            // collapsing the whole cloud onto a line. Small collections still
            // render at the end via computeLayout.
            if (!layout && pts.length >= 160) layout = await computeBasis(pts);
            if (!layout) return;
            if (cancelled()) return;
            if (raw === null) raw = new Float32Array(limit * 3);
            const { basis, mean } = layout;
            const dim = mean.length;
            for (let s = rawN; s < pts.length; s++) {
              const v = vectorOf(pts[s]);
              let a = 0, bb = 0, cc = 0;
              for (let i = 0; i < dim; i++) {
                const d = v[i] - mean[i];
                a += d * basis[0][i]; bb += d * basis[1][i]; cc += d * basis[2][i];
              }
              raw[s * 3] = a; raw[s * 3 + 1] = bb; raw[s * 3 + 2] = cc;
              maxAbs = Math.max(maxAbs, Math.abs(a), Math.abs(bb), Math.abs(cc));
            }
            rawN = pts.length;
            // Freeze the scale on the first rendered frame; re-fit only when
            // the cloud outgrows it by >25%, so stars don't visibly collapse
            // toward the center on every page.
            if (scale === 0) scale = maxAbs;
            else if (maxAbs > scale * 1.25) scale = maxAbs;
            const coords = new Float32Array(rawN * 3);
            const inv = scale > 0 ? 1 / scale : 0;
            for (let i = 0; i < coords.length; i++) coords[i] = raw[i] * inv;
            const k = Math.max(3, Math.min(NEBULA_PALETTE.length, Math.round(Math.sqrt(rawN / 3)) + 2));
            const labels = kmeansAssign(coords, rawN, k);
            const colors = makeStarColors(labels, rawN, k);
            lastCoords = coords; lastColors = colors;
            if (rawN < 256) return; // too few stars: wait for a real cloud
            uProgress(rawN);
            commit({ points: pts, truncated: false, coords, colors, edges: null, collOf });
            uPhase('ready');
          };
          // Multi-collection: fetch each selected collection sequentially,
          // appending into one shared points array. collOf tracks each point's
          // origin. The total point budget is split proportionally to each
          // collection's actual size (fetch the counts first), so a bigger
          // collection contributes more stars; falls back to an even split
          // if the counts can't be read.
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
            budgets = total > 0
              ? counts.map((c) => (c > 0 ? Math.max(1, Math.round(limit * c / total)) : 0))
              : null;
          } catch { budgets = null; }
          if (!budgets) budgets = names.map(() => Math.max(64, Math.floor(limit / names.length)));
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
            // Distinguish "really empty" from "has points but vectors unreadable".
            // Probe one small page so the message can say what came back.
            const probeName = names[0];
            let totalCount = null;
            let diag = '';
            try {
              const d = await fetchCollectionDetail(config, probeName);
              totalCount = d && typeof d.points_count === 'number' ? d.points_count : null;
            } catch { /* detail failure keeps the generic empty message */ }
            try {
              const probe = await apiPostTimeout(config, '/collections/' + encodeURIComponent(probeName) + '/points/scroll', { limit: 3, with_payload: false, with_vector: true }, PAGE_TIMEOUT_MS);
              const pp = (probe && probe.points) || [];
              if (pp.length === 0) diag = '探针：scroll 返回 0 点';
              else {
                const v = pp[0].vector;
                const shape = Array.isArray(v) ? 'array(' + v.length + ')'
                  : v && typeof v === 'object' ? 'object(' + Object.keys(v).join(',') + ')'
                  : String(v === undefined ? 'undefined' : typeof v);
                diag = '探针：' + pp.length + ' 点，向量字段=' + shape;
              }
            } catch (pe) { diag = '探针失败：' + ((pe && pe.message) || String(pe)); }
            if (cancelled()) return;
            commit({ points, truncated, coords: null, colors: null, totalCount, diag, collOf });
            uPhase('ready');
            return;
          }
          uPhase('computing');
          await tick();
          // Final projection: with a streamed basis, reuse the last chunk's
          // projection (already covers every point); small collections
          // compute a fresh layout from everything.
          const coords = layout ? lastCoords : await computeLayout(points);
          const k = Math.max(3, Math.min(NEBULA_PALETTE.length, Math.round(Math.sqrt(points.length / 3)) + 2));
          const labels = kmeansAssign(coords, points.length, k);
          const colors = makeStarColors(labels, points.length, k);
          commit({ points, truncated, coords, colors, edges: null, collOf });
          uPhase('ready');
          const edges = await buildEdges(coords, points.length, cancelled);
          if (cancelled() || !edges) return;
          commit({ points, truncated, coords, colors, edges, collOf });
        } catch (e) {
          if (cancelled()) return;
          uStreaming(false);
          uError(wrapNetError(e));
          uPhase('idle');
        }
      }, [config.baseUrl, config.token, limit]);

      const commitLimit = () => {
        const v = clampMaxPoints(Number(limitText));
        setLimitText(String(v));
        if (v === limit) return;
        setLimit(v);
        writeConfig(Object.assign(readConfig(), { nebulaMaxPoints: v }));
        if (sel.length !== 0) loadCollection(sel);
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
          // Drop selections that vanished server-side.
          const kept = sel.filter((n) => collections.includes(n));
          if (kept.length !== sel.length) {
            const next = kept.length ? kept : [collections[0]];
            setSel(next);
            writeConfig(Object.assign(readConfig(), { nebulaCollections: next }));
            loadCollection(next);
          }
          return;
        }
        // Fresh mount with no selection: restore the cached session cloud if
        // there is one (no reload); otherwise pick defaults and auto-load
        // exactly once per DSH session.
        const cached = Array.isArray(nebulaCache.name) ? nebulaCache.name : [];
        if (cached.length && cached.every((n) => collections.includes(n))) {
          setSel(cached);
          return;
        }
        const remembered = readConfig().nebulaCollections;
        const base = Array.isArray(remembered) && remembered.length && remembered.every((n) => collections.includes(n))
          ? remembered
          : [collections[0]];
        setSel(base);
        writeConfig(Object.assign(readConfig(), { nebulaCollections: base }));
        if (!nebulaCache.autoStarted) {
          nebulaCache.autoStarted = true;
          loadCollection(base);
        }
      }, [collections, sel, loadCollection]);

      const runSearch = async () => {
        if (query.trim() === '' || searching || sel.length === 0) return;
        setSearching(true); setSearchError(null); setHitIds(null);
        try {
          const vector = await embedText(config, query);
          // Search every selected collection and merge the hits.
          const ids = new Set();
          for (const cn of sel) {
            const result = await apiPost(config, '/collections/' + encodeURIComponent(cn) + '/points/search',
              { vector, limit: 20, with_payload: false });
            for (const r of (result || [])) ids.add(String(r.id));
          }
          const indexSet = new Set();
          if (data && data.points) {
            data.points.forEach((p, i) => { if (ids.has(String(p.id))) indexSet.add(i); });
          }
          setHitIds(indexSet);
          if (indexSet.size === 0) setSearchError(t('noResults'));
        } catch (e) {
          setSearchError(e && e.message === 'NEED_EMB_CONFIG' ? t('searchNeedsEmb')
            : (e && e.message) || String(e));
        } finally {
          setSearching(false);
        }
      };

      const pickRef = React.useRef(() => {});
      pickRef.current = (i) => setSelected(i === -1 ? -1 : (selected === i ? -1 : i));

      // Floating detail bubble: anchored to the selected point's screen
      // position, popping to the side with more room. The header drags the
      // bubble around; the corner handle resizes it.
      const BUBBLE_MIN_W = 280, BUBBLE_MAX_W = 720;
      const BUBBLE_MIN_H = 180, BUBBLE_MAX_H = 640;
      const [bubbleSize, setBubbleSize] = React.useState({ w: 440, h: 420 });
      const bubbleSizeRef = React.useRef(bubbleSize);
      bubbleSizeRef.current = bubbleSize;
      const [bubbleOffset, setBubbleOffset] = React.useState({ x: 0, y: 0 });
      const [anchor, setAnchor] = React.useState(null); // {x, y} in CSS px
      const anchorRef = React.useRef(() => {});
      const prevAnchorRef = React.useRef(null);
      anchorRef.current = (pos) => {
        if (!pos) {
          if (prevAnchorRef.current !== null) { prevAnchorRef.current = null; setAnchor(null); }
          return;
        }
        const hw = pos[2] || 800, hh = pos[3] || 500;
        const bw = bubbleSizeRef.current.w, bh = bubbleSizeRef.current.h;
        // Hug the star: default to its right, flip left only when the bubble
        // would overflow the canvas edge (the old "opposite half" rule flung
        // the bubble across a wide canvas).
        let nx = pos[0] + 14;
        if (nx + bw > hw - 8) nx = Math.max(8, pos[0] - 14 - bw);
        let ny = pos[1] + 14;
        if (ny + bh > hh - 8) ny = Math.max(8, pos[1] - 14 - bh);
        const next = { x: nx, y: ny };
        const prev = prevAnchorRef.current;
        if (!prev || Math.abs(prev.x - next.x) > 0.5 || Math.abs(prev.y - next.y) > 0.5) {
          prevAnchorRef.current = next;
          setAnchor(next);
        }
      };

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
        // Multi-select collection picker: a button showing the current
        // selection opens a checkbox panel; each toggle reloads the cloud.
        h('div', { style: { position: 'relative' }, ref: pickerRef },
          h('button', {
            style: Object.assign({}, inputStyle, { width: 'auto', maxWidth: 260, padding: '5px 8px', fontSize: 12, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }),
            title: sel.join(', '),
            onClick: () => setPickerOpen(!pickerOpen),
          }, sel.length === 0 ? t('nebulaPick') : sel.join(', ')),
          pickerOpen ? h('div', {
            style: {
              position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 20,
              minWidth: 220, maxWidth: 320, maxHeight: 260, overflow: 'auto',
              background: 'var(--dsw-alias-bg-layer-1)',
              border: '1px solid var(--dsw-alias-border-l3)',
              borderRadius: 'var(--dsw-radius-xl, 10px)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)', padding: '6px 4px',
            },
          },
            (collections || []).map((n) => {
              const on = sel.includes(n);
              return h('div', {
                key: n,
                style: {
                  display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px',
                  cursor: 'pointer', fontSize: 12, color: 'var(--dsw-alias-label-primary)',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  background: on ? 'var(--dsw-alias-interactive-bg-hover)' : 'transparent',
                },
                onClick: () => {
                  const next = on ? sel.filter((x) => x !== n) : sel.concat(n);
                  setSel(next);
                  writeConfig(Object.assign(readConfig(), { nebulaCollections: next }));
                  if (next.length !== 0) loadCollection(next);
                },
              },
                // Drawn box, not a real <input type=checkbox>: a checkbox inside
                // a <label> double-forwards the click (label → input → bubbles
                // back), which toggles twice and looks like it never checks.
                h('span', {
                  style: {
                    width: 14, height: 14, flexShrink: 0, borderRadius: 3,
                    border: on ? 'none' : '1px solid var(--dsw-alias-border-l3)',
                    background: on ? BRAND : 'transparent',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontSize: 11, lineHeight: 1,
                  },
                }, on ? '✓' : null),
                h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis' } }, n));
            })) : null),
        h('button', { style: Object.assign({}, buttonStyle, { padding: '5px 10px' }), onClick: () => loadCollection(sel) }, t('nebulaLoad')),
        h('label', { style: { display: 'flex', alignItems: 'center', gap: 4 } },
          h('span', { style: { fontSize: 11, color: 'var(--dsw-alias-label-tertiary)' } }, t('nebulaLimitLabel')),
          h('input', {
            style: Object.assign({}, inputStyle, { width: 72, padding: '4px 6px', fontSize: 12 }),
            value: limitText, spellCheck: false,
            title: t('nebulaLimitLabel'),
            onChange: (e) => setLimitText(e.target.value),
            onKeyDown: (e) => { if (e.key === 'Enter') commitLimit(); },
            onBlur: commitLimit,
          })),
        h('span', { style: { flex: 1 } }),
        h('input', {
          style: Object.assign({}, inputStyle, { width: 240, padding: '5px 8px', fontSize: 12 }),
          value: query, placeholder: t('searchPlaceholder'), spellCheck: false,
          onChange: (e) => setQuery(e.target.value),
          onKeyDown: (e) => { if (e.key === 'Enter') runSearch(); },
        }),
        h('button', {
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
            data.totalCount != null && data.totalCount > 0 ? t('nebulaNeedVector') : t('nebulaEmpty'),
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

      const detailBubble = selectedPoint === null || anchor === null ? null : h('div', {
        style: {
          position: 'absolute',
          left: Math.max(0, anchor.x + bubbleOffset.x), top: Math.max(0, anchor.y + bubbleOffset.y),
          width: bubbleSize.w, height: bubbleSize.h,
          background: 'var(--dsw-alias-bg-layer-1)',
          border: '1px solid var(--dsw-alias-border-l3)', borderRadius: 'var(--dsw-radius-xl, 10px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          zIndex: 5, pointerEvents: 'auto',
        },
      },
        h('div', {
          onPointerDown: onBubbleHandleDown('move'),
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
            style: { fontSize: 11, color: 'var(--dsw-alias-label-tertiary)', flexShrink: 0, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
            title: selectedColl,
          }, selectedColl) : null,
          h('button', {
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

      const body = !isConfigured(config)
        ? h('div', { style: Object.assign({}, pad, { maxWidth: 520 }) },
          h('div', { style: { fontSize: 14, fontWeight: 600, margin: '12px 0 6px' } }, t('notConfiguredTitle')),
          h('div', { style: { fontSize: 13, lineHeight: '20px', color: 'var(--dsw-alias-label-secondary)' } }, t('notConfiguredBody')))
        : h('div', {
          style: {
            position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column',
          },
        },
          toolbar,
          h('div', { style: { position: 'relative', flex: 1, minHeight: 0 } },
            data && data.coords
              ? h(NebulaCanvas, {
                coords: data.coords, colors: data.colors, edges: data.edges, hitIds, selected,
                onPickRef: pickRef, onAnchorRef: anchorRef,
              })
              : null,
            statusLine ? h('div', {
              // Overlay, not in flow: an in-flow block would add height on
              // top of the 100%-height canvas and push/scroll the view.
              style: {
                position: 'absolute', top: 8, left: 8, right: 8,
                pointerEvents: 'none', zIndex: 5,
              },
            }, statusLine) : null,
            detailBubble));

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
        ctx.effect(() => ctx.slots.inject('conversation.view', () => ctx.slots.register(
          { name: 'conversation.view', id: VIEW_ID, order: 20, label: () => ctx.locale.bind(NS)('nebulaTab'), locale: NS },
          (viewProps) => h(NebulaBoundary, null, h(NebulaView, viewProps)),
        )), 'qdrant: nebula conversation view');
      },
    };
  },
});
