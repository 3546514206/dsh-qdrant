window.__ModuleLoader__.load({
  id: 'dsh-qdrant',
  factory(require) {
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
      loading: '加载中…',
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
    };

    // ---------------------------------------------------------------- config
    function readConfig() {
      try {
        const raw = window.localStorage.getItem(STORE_KEY);
        if (!raw) return { baseUrl: '', token: '' };
        const parsed = JSON.parse(raw);
        return { baseUrl: String(parsed.baseUrl ?? ''), token: String(parsed.token ?? '') };
      } catch {
        return { baseUrl: '', token: '' };
      }
    }
    function writeConfig(config) {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(config));
      window.dispatchEvent(new CustomEvent(STORE_KEY));
    }
    function isConfigured(config) {
      return typeof config.baseUrl === 'string' && config.baseUrl.trim().length > 0;
    }

    // ------------------------------------------------------------- qdrant api
    function qdrantHeaders(config) {
      const headers = { Accept: 'application/json' };
      if (config.token && config.token.trim() !== '') headers['api-key'] = config.token.trim();
      return headers;
    }
    function qdrantBase(config) {
      return config.baseUrl.trim().replace(/\/+$/, '');
    }
    async function apiGet(config, path) {
      const response = await fetch(qdrantBase(config) + path, { headers: qdrantHeaders(config) });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error('HTTP ' + response.status + (body && body.status && body.status.error ? ': ' + body.status.error : ''));
      }
      return body && body.result;
    }
    async function apiPost(config, path, payload) {
      const response = await fetch(qdrantBase(config) + path, {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, qdrantHeaders(config)),
        body: JSON.stringify(payload),
      });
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
    async function fetchSamplePoints(config, name) {
      const result = await apiPost(config, '/collections/' + encodeURIComponent(name) + '/points/scroll', {
        limit: 10, with_payload: true, with_vector: false,
      });
      return (result && result.points) || [];
    }
    async function testConnection(config) {
      await apiGet(config, '/collections');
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
      }, t('fetchFail') + ': ' + message);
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
    function CollectionRow({ t, config, name, onOpen }) {
      const [hovered, setHovered] = React.useState(false);
      const [count, setCount] = React.useState(null);
      React.useEffect(() => {
        let alive = true;
        (async () => {
          try {
            const d = await fetchCollectionDetail(config, name);
            if (alive) setCount(d && typeof d.points_count === 'number' ? d.points_count : null);
          } catch { if (alive) setCount(undefined); }
        })();
        return () => { alive = false; };
      }, [config.baseUrl, config.token, name]);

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

    function CollectionList({ t, config, onOpen }) {
      const [items, setItems] = React.useState(null);
      const [error, setError] = React.useState(null);
      const [reload, setReload] = React.useState(0);

      React.useEffect(() => {
        let alive = true;
        setError(null); setItems(null);
        (async () => {
          try {
            const list = await fetchCollections(config);
            if (alive) setItems(list);
          } catch (e) { if (alive) setError(e); }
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
        h('button', { style: buttonStyle, onClick: () => setReload((n) => n + 1) }, t('refresh')));

      let rows;
      if (items === null) {
        rows = [h('div', { key: 'loading', style: muted }, t('loading'))];
      } else if (error !== null) {
        rows = [errorBox(t, error.message || String(error))];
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
          key: c.name, t, config, name: c.name, onOpen,
        }));
      }

      return h('div', { style: padSm },
        header,
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } }, rows));
    }

    function CollectionDetail({ t, config, name, onBack }) {
      const [detail, setDetail] = React.useState(null);
      const [sample, setSample] = React.useState(null);
      const [error, setError] = React.useState(null);

      React.useEffect(() => {
        let alive = true;
        setError(null); setDetail(null); setSample(null);
        (async () => {
          try {
            const d = await fetchCollectionDetail(config, name);
            if (!alive) return;
            setDetail(d);
            try {
              const points = await fetchSamplePoints(config, name);
              if (alive) setSample(points);
            } catch (e) { if (alive) setSample({ error: e }); }
          } catch (e) { if (alive) setError(e); }
        })();
        return () => { alive = false; };
      }, [config.baseUrl, config.token, name]);

      const vcfg = detail && detail.config && detail.config.params && detail.config.params.vectors;
      const dim = vcfg && typeof vcfg.size === 'number' ? vcfg.size
        : (vcfg && typeof vcfg === 'number' ? vcfg : null);

      let samplePart;
      if (sample === null) {
        samplePart = h('div', { style: muted }, t('loading'));
      } else if (sample.error) {
        samplePart = errorBox(t, sample.error.message || String(sample.error));
      } else if (sample.length === 0) {
        samplePart = h('div', { style: muted }, t('noSample'));
      } else {
        const cards = sample.map((p) => h('div', { key: p.id, style: cardStyle },
          h('div', { style: muted }, 'id: ' + String(p.id) + ' · ' + t('vectorsHidden')),
          p.payload !== undefined && p.payload !== null
            ? h('pre', {
              style: {
                margin: '6px 0 0', fontSize: 11, lineHeight: '16px',
                color: 'var(--dsw-alias-label-secondary)', whiteSpace: 'pre-wrap',
              },
            }, t('payload') + ': ' + JSON.stringify(p.payload, null, 1))
            : null));
        samplePart = h('div', null,
          h('div', { style: labelStyle }, t('sample')),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } }, cards));
      }

      return h('div', { style: padSm },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 } },
          h('button', { style: buttonStyle, onClick: onBack }, '← ' + t('backToList'))),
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
      return selected !== null
        ? h(CollectionDetail, { t, config, name: selected, onBack: () => setSelected(null) })
        : h(CollectionList, { t, config, onOpen: setSelected });
    }

    // ------------------------------------------------------- settings page
    function QdrantSettings({ t, close }) {
      const [baseUrl, setBaseUrl] = React.useState(() => readConfig().baseUrl);
      const [token, setToken] = React.useState(() => readConfig().token);
      const [status, setStatus] = React.useState(null); // { kind: 'ok'|'error'|'busy'|'saved', text }

      const save = () => {
        writeConfig({ baseUrl, token });
        setStatus({ kind: 'saved', text: t('saved') });
      };
      const runTest = async () => {
        if (baseUrl.trim() === '') { setStatus({ kind: 'error', text: t('enterUrl') }); return; }
        setStatus({ kind: 'busy', text: t('testing') });
        try {
          await testConnection({ baseUrl, token });
          setStatus({ kind: 'ok', text: t('testOk') });
        } catch (error) {
          setStatus({ kind: 'error', text: t('testFail') + ': ' + (error && error.message ? error.message : String(error)) });
        }
      };
      const statusColor = status === null ? undefined
        : status.kind === 'ok' || status.kind === 'saved' ? 'var(--dsw-alias-label-primary)'
        : status.kind === 'busy' ? 'var(--dsw-alias-label-tertiary)'
        : '#d0453c';

      return h('div', { style: { padding: '4px 0', maxWidth: 520 } },
        h(Field, { label: t('baseUrlLabel'), value: baseUrl, onChange: setBaseUrl, placeholder: t('baseUrlPlaceholder') }),
        h(Field, { label: t('tokenLabel'), value: token, onChange: setToken, placeholder: t('tokenPlaceholder'), type: 'password' }),
        h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 16 } },
          h('button', { style: buttonStyle, onClick: save }, t('save')),
          h('button', { style: buttonStyle, onClick: runTest }, t('test')),
          status !== null ? h('span', { style: { fontSize: 12, color: statusColor } }, status.text) : null),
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
