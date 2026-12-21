# BUGLIST.md — 已修复 bug 台账

> 本文件记录 dsh-qdrant 开发至今**所有明确修复成功**的 bug：现象、根因、修复方法、经验启发。
> 用法：①改动某块代码前先扫一遍相关条目，别把修过的坑再踩一遍；②修完新 bug **立即补录**（格式照旧，编号顺延）；③条目是历史记录，不是待办——开放问题不写在这里。
> 同类问题（AGENTS.md 第六节「已知坑」）是流程性规则；本文件是具体案例复盘，两者互为索引。

编号规则：`B01` 起顺延，类别分组只是导航，编号全局唯一不复用。

## 一、崩溃与报错

### B01 · 星云整页红框：IndexSizeError: The radius provided (-198.395) is negative（build 20261129-26）
- **现象**：浅色模式切到「核球主导盘星系」后，星云视图整页变成错误边界红框。
- **根因**：引擎相机 `DIST=3.2`，投影 `depth = DIST - z2` 无下限；spiral-sa 的 bulge=0.9 使核球高斯 σ=0.67，3σ 尾巴的采样点模长实测可达 3.6（其余 29 种形状最坏 z2≈2.8）。点越过相机平面 → depth 负 → pers 负 → rad 负 → `g.arc` 抛 IndexSizeError；且 setData 直调 draw() 没有 try/catch，异常直接冒泡到 React 边界。
- **修复**：投影处 depth 夹取 `if (!(depth > 0.05)) depth = 0.05;`（一个条件同时吞掉负数、零、NaN）；夹取后星点坐标飞出画布被裁掉，物理上「跑到身后即不可见」，行为正确。
- **启示**：透视投影必须给 depth 设正下限；「坐标尺度约 [-1,1]」这类注释要实测验证不能信（当时测量脚本扫了 30 形状 × 400 种子才锁定 spiral-sa）；`!(x > 0.05)` 的写法一石三鸟（负/零/NaN），比 `x < 0.05` 严格更强。

### B02 · 点一颗星整页白屏：ReferenceError: anchor is not defined
- **现象**：星云里点击任意向量点，整个视图白屏。
- **根因**：大段重写气泡尺寸代码时，把 `const [anchor, setAnchor] = React.useState(null)` 声明连同旧代码一起删了；引用处编译期不报错（JS 变量提升语义），运行期才炸。
- **修复**：补回声明；同时加 `NebulaBoundary`（class ErrorBoundary）包住整个 NebulaView（注册时包裹），PayloadView 内部也加 try/catch。
- **启示**：大段重写后先核对所有 state 声明还在；错误边界是会话视图组件的必备包裹——没有它，任何子组件异常都是整页白屏。

### B03 · 渲染进程崩溃（crash-*.log 留 `missing ) after argument list`）
- **现象**：DSH 整个客户端闪退，崩溃日志里有 client.js 半成品的语法错误，且 rev 不止一个。
- **根因**：DSH 客户端带 HMR，client.js 每次落盘立即热加载；把一次改动拆成多个 edit 分步落盘时，语法残缺的「中间态」被原样推给渲染进程，叠加大集合渲染的内存压力直接 crash renderer。
- **修复**（流程，写进 AGENTS.md 第六节）：①小改动想好完整代码一次写入；②连续多处改动先 `set_plugin include:qdrant false` 再改，改完 `node --check` 再 true；③绝不在用户拉取数据时重载。
- **启示**：没有保存时语法校验的环境里，一次落盘 = 一次危险窗口；「多次小写」不是安全，是把危险摊薄成多次。

## 二、数据与加载

### B04 · 大集合假空态：「该集合没有数据」
- **现象**：computer_science_knowledge_collection（136,003 点）加载后显示空态。
- **根因**：scroll 256 条/页还带 payload+vector，一页约 11 秒 > 10 秒全局超时——每一页都超时，结果集为空，被当成了「真没数据」。
- **修复**：分页降到 32 条/页（多轮调优终值）+ 单页超时独立放宽 `PAGE_TIMEOUT_MS=60000` + scroll 不带 payload + `loadSeqRef` 加载作废机制 + 空态探针（另发 limit=3 探针页，显示总点数和探针结果，区分真空态与每页失败）。
- **启示**：全局超时参数不要复用在长请求上；「空态」必须先区分「真没数据」和「每页都失败」，探针是区分两者的最小手段。

### B05 · 60 秒超时参数被隐藏的 10s AbortSignal 吞掉
- **现象**：用户报「向量无法读取」，服务器直连却一切正常。
- **根因**：`apiRequest` 无论 `timeoutMs` 传多少，都固定挂 `fetchTimeout()`（10 秒 AbortSignal）——Promise.race 的 60 秒裁决还没到，fetch 已经被 10 秒 signal 掐死。
- **修复**：`const extra = timeoutMs ? {} : fetchTimeout();`——长请求只靠 Promise.race 裁决。
- **启示**：超时机制要单一代数来源；Promise.race 和 AbortSignal 两套机制并存时，必须查它们对同一请求的交互，否则短的那个隐获胜。

### B06 · 切页签后进度在涨、星星不实时长，再切一次星星暴增
- **现象**：拉取中途切到对话页签再切回星云：进度数字继续涨，星星数量不动；再切一次星星一下子全冒出来。
- **根因**：星云有两条输出通道，只有一条能跨组件存活。进度类走模块级 `nebulaNotify` 桥（新实例能收到）；数据类 `commit(d)` 调的是「发起加载那个实例」的 setData——闭包绑死，组件卸载后写入被 React 丢弃。切回的新实例只在挂载时从缓存取一次快照，此后收不到新 chunk；再切一次时新实例读到了已攒满的缓存。
- **修复**：桥补 data 通道（`setNebulaData`），commit 改三原则「有桥走桥、无桥且实例存活走本地 setData、否则只写缓存」；旧实例 cleanup 只在 `nebulaNotify === mine` 时才置 null（防止旧实例的清理打死新实例刚注册的桥）。搜索结果（hits/searchError）同批接入桥。
- **启示**：异步循环写的状态，先想清楚「组件卸载之后它去哪」；跨页签状态一律「模块级桥 + 缓存」双写；清理函数不要无条件置空共享资源，先判断是不是自己的。

### B07 · 多集合预算保底泄漏，总加载量超出配额
- **现象**：用户设了配额 N，多集合加载实际拉了 N+384。
- **根因**：预算分配有「每集合至少 128 点」的保底（MIN_BUDGET），保底加在配额外。
- **修复**：分配后若总和超配额，按比例缩回 + 零头折给最后一个集合，总和恰好等于配额；保底分配改 `max(1, floor(limit/names.length))`。
- **启示**：任何「保底」「至少」类善意逻辑，最后必须回到总量约束里核一遍账。

### B08 · 2 亿点：Array buffer allocation failed
- **现象**：用户把本次加载数设到 2 亿，报英文原始错误 `Array buffer allocation failed`。
- **根因**：极限点数把 Float32Array 等分配打爆（每点即使只有 id + 坐标也是 MB 级累计），浏览器 OOM 报错直出英文堆栈。
- **修复**：`wrapNetError` 加模式 `/array buffer allocation|invalid array length/i` → 中文「内存不足：点数上限超出浏览器可用内存，请调小后重试」；`loadCollection` 预检 >500,000 直接拦截并建议 ≤200,000。
- **启示**：浏览器 OOM 类报错必须转译成人话；入口预检比事后捕获更友好，两者都要。

### B09 · commitLimit 用旧 limit 快照重载
- **现象**：改「本次加载数」后立刻重载，实际用的还是旧值。
- **根因**：`setLimit` 是异步 state 更新，紧跟着的 `loadCollection()` 读到的 state 还没变。
- **修复**：`loadCollection` 加 `explicitLimit` 形参，调用点显式传当前值，不再依赖 state 快照。
- **启示**：「setState 后立刻用」是 React 经典坑；跨函数传值用参数，不用 state。

### B10 · 服务器读向量极慢（276s → 34s → 16s）
- **现象**：星云拉取「卡死」，服务器 CPU 空闲。
- **根因**：3.6G 内存装不下 qdrant 1.1G 向量 + infinity_emb 2.6G，向量被换出 swap，读向量变成磁盘 IO；三次连测持续变快是缓存回热的指纹。
- **修复**（环境）：使用节奏「星云前 docker stop embedding、写记忆前 start embedding」；根治=升 8G 内存（给过扩 swap 命令，但 swap 只防 OOM 不提速）。
- **启示**：「变慢」先查服务器资源再查客户端；连测变快 = 缓存回热，连测不变 = 真瓶颈。

## 三、配置与存储

### B11 · readConfig 白名单吞字段：形状下拉从未生效、集合记忆永不恢复
- **现象**：星系形状下拉切了没反应（永远棒旋）、集合勾选记忆不恢复。没有报错，功能「像没写」。
- **根因**：`readConfig` parsed 分支是白名单式，只放行固定字段——`nebulaShape`/`nebulaCollections`/`nebulaSpin` 被静默丢弃；writeConfig 明明写进去了，读的时候被滤掉。
- **修复**：全部加进白名单；后续审查轮再补 `isKnownShapeId` 校验（防 localStorage 被改出未知值）、`Array.from(new Set())` 去重、`emptyConfig()` 工厂（替代共享单例，防共享数组引用）。
- **启示**：白名单式解析 = 「写入的 key 必须同时在 empty 与 parsed 放行」，加字段永远两处同步；这类 bug 没有报错，只有静默失效，靠功能验证抓。

### B12 · clampSpin 把空串/null 当 0（自转被静默冻结）
- **现象**：清空自转速度输入框，自转悄悄停了。
- **根因**：`Number('') === 0`，空字符串被解析成 0 落盘。
- **修复**：clampSpin 重写——空/null/undefined/NaN → 默认 1，负数 → 0（负数语义是「停」不是「默认」），其余 `min(4, round(n*100)/100)`；设置页保存时空串直接报错，不再静默。
- **启示**：`Number('') === 0` 是 JS 陷阱；输入框空值永远单独处理，「空」的含义是「没填」不是 0。

### B13 · nebulaShape / nebulaCollections 不校验、不去重
- **现象**：审查发现 localStorage 里改个未知形状 id 会导致「下拉显示 A、渲染 B」；重复勾选产生重复集合名。
- **修复**：`isKnownShapeId(id)` 校验（`GALAXY_SHAPES.some`）+ 集合数组 Set 去重；渲染端形状 fallback `GALAXY_SHAPES.find(...) || GALAXY_SHAPES[0]`。
- **启示**：localStorage 是用户可改的持久层，读进来的一切都要校验 + 归一。

### B34 · 多选改单选：旧数据迁移取错项，且立刻覆盖导致永久丢失（2026-12-03 修复）
- **现象**：`nebulaCollections` 从多选（`[A,B]`）改为单选后，审查发现迁移逻辑取的是 `remembered[0]`——若 A 已被删除，代码回退到 `collections[0]`（可能是无关的 C），并且**同一段代码紧接着 writeConfig 把 `[A,B]` 覆盖成 `[C]`**，用户原本选的 B 从此再也找不回来。界面不报错，只是"选了个别的集合"。
- **根因**：迁移写成了「取第一个，无效就回退列表首项」，而需求（spec R2）是「取第一个**仍有效**的项」。回退与覆盖两件事叠加，把"找不到就用默认"这种只该影响本次渲染的行为，升级成了不可逆的数据损坏。
- **修复**：`const first = Array.isArray(remembered) ? remembered.find((n) => collections.includes(n)) || null : null; const base = [first || collections[0]];`——先在旧值里找仍然存在的项，全都失效才用列表首项兜底。
- **启示**：①迁移逻辑必须是「保留信息优先」，按顺序 `旧值中仍有效的项 → 列表首项 → 空`，不能反过来；②**任何迁移之后紧跟的写盘都要问一句"这一步最坏情况会永久丢掉什么"**——读错最多是这一次显示错，写错就是永久丢失；③这类 bug 静态看起来完全合理（`remembered[0]` 多么自然），三路审查里只有专门盯 spec 对照的那一路抓到了，说明 spec 场景要逐条对着代码走。

## 四、渲染与视觉

### B14 · 「星星迅速下坠不铺开」（两次，两个根因）
- **第一次根因**：每页数据到达都整体重归一化，点云越攒越「缩」。**修复**：首帧定标冻结，maxAbs 超出 scale×1.25 才重缩放。
- **第二次根因**：加载提示条是文档流块级元素，叠在 100% 高的 canvas 之后把容器撑出滚动条，画布实际可视高度变小。**修复**：statusLine 改 `position:absolute` 悬浮层（pointerEvents:none）。
- **启示**：同一现象可能有两个叠加根因，修完第一个别急着收工；100% 高容器里插任何块级元素都会撑出滚动条。

### B15 · 气泡跳到左边（两次，两个根因）
- **第一次根因**：「星星在右半边→气泡弹左边」的翻转规则，在宽画布上意味着飞跃 454px。**修复**：改贴身定位——默认星星右侧 14px，放不下才翻左。
- **第二次根因**：气泡位置依赖引擎每帧 `onAnchor` 回报选中星屏幕坐标，该链路在宽画布上算出错误画布宽度，气泡被夹到左缘。**修复**：弃用每帧 anchor；引擎 `onUp` 点击时一次性上报 CSS 坐标 `onPick(idx, clientX-rect.left, clientY-rect.top)`，气泡钉在点击处不动（用户确认接受旋转时不跟随）。
- **启示**：「每帧回报坐标」是坐标错误的高发链路；交互定位优先用一次性事件（点击）而不是连续流，顺带消灭一整类同步 bug。

### B16 · 星云塌成一条线
- **现象**：多集合流式加载时星云压成一条细线。
- **根因**：增量 PCA 基（当时实现）用最先流式回来的 18 点小集合估协方差，样本近奇异，PC2/PC3 是噪声方向。
- **修复**：`pts.length >= 160` 才算 basis，否则 return 等数据；小集合最后走全量。（该投影方案后被星系形状采样器整体替代，教训保留。）
- **启示**：统计估计（协方差/PCA/均值）对样本量敏感，小样本先设门槛再算。

### B17 · 小集合预算只分到 1 点
- **现象**：多集合渲染时小集合几乎没有星。
- **修复**：预算保底 MIN_BUDGET=128（后纳入配额约束，见 B07）。
- **启示**：按比例分配对极小份额要有下限；但下限必须服从总量（B07）。

### B18 · 浅色模式星云几乎隐形
- **现象**：浅色主题下星云淡到看不见，用户误报「新向量不出现」——实际是流式正常、星看不见。
- **根因**：星色按深色夜空设计（恒星光谱亮色）。修复走了四次：HSL 降明度→「还是显脏」；近实色+小光晕→「依旧显脏」；去光晕星芒纯实色→用户怒斥「我只是说色系颜色太重，你直接把我的功能给改了！」；最终恢复光晕星芒画法原样、只调颜色（s<0.35→0.35 else min(0.5, s*1.2)，L=0.46）。
- **附带修复**：主题探测——getComputedStyle 读 `--dsw-alias-bg-base` 拿到的是未解析的 var() 链文本，改用 DOM 探针（临时 div 挂 background 后读解析后的 backgroundColor）。
- **启示**：DSH token 是 var() 链式定义，直接读自定义属性拿不到值，必须经 DOM 解析；**只调用户指出的参数，绝不擅自砍功能**（本条教训独立成立，见 AGENTS.md）。

### B19 · 主题色差带（两轮）
- **现象**：星云面板、详情侧板自带 `--dsw-alias-bg-layer-1` 背景，与宿主页面原生底色形成上下色差带。
- **修复**：视图整体去掉自带背景，坐在页面原生底色上；侧板去背景只留左边框（后侧板演化为浮动气泡）。
- **启示**：DSH 会话视图默认透明坐底，插件自带 bg-layer-1 会形成色差；除非刻意做「分层」视觉，别给全屏视图设背景。

## 五、交互与 UI

### B20 · 自转切后台标签页回来瞬移 600°
- **根因**：旋转相位用绝对墙钟时间计算，切页签期间时间照走，回来直接跳到「应有相位」。
- **修复**：相位改增量累加（`binPhase[b] += omega * dt`）+ dt 钳制 0.25s。
- **启示**：动画相位永远用增量 dt 累加，不用绝对时间；dt 必须钳制（后台回来第一帧 dt 是天文数字）。

### B21 · maxR 被离群点支配（自转半径分桶失真）
- **现象**：spiral 形状 n=20000 时 maxR=2.61，但 95% 的点 r≤1.02——外圈桶几乎空转。
- **修复**：改 r95 分位数归一（`S.rad.slice(0,n).sort()` 取 p95）。
- **启示**：max 对离群值零鲁棒，分位数据先；自转、缩放这类「按半径分档」的逻辑都用分位数。

### B22 · draw() 抛错杀死动画循环（画布静默冻结）
- **根因**：rAF 循环里任何一次 draw 抛异常，循环就死了，且无任何提示。
- **修复**：animLoop 内 `try { draw(t) } catch`。
- **启示**：rAF 循环必须包异常；「画布不动了」先怀疑循环被异常杀死。

### B23 · 气泡标题栏拖不动（v0.3.0 起既有缺陷）
- **根因**：标题栏只挂了 onPointerDown，没有 onPointerMove/Up——按下了但没有拖拽与释放的后续。
- **修复**：补全 onPointerMove / onPointerUp。
- **启示**：拖拽 = down + move + up 三件套，审查时把「事件对」当最小单元核对；文档吹了半年「可拖动」，实际拖不动——文档描述要与实现核对。

### B24 · SpinField 的 label 包住两个 input
- **现象**：点「星系自转」标签文字，滑杆值被静默改写。
- **根因**：`h('label', ...)` 包住滑杆 + 数字框两个控件，点击 label 合成 click 落到第一个控件（滑杆）上。
- **修复**：label 改 div，两个控件各配 aria-label。
- **启示**：一个 label 只能关联一个控件；包装结构变了要重新核对「点击落点」。

### B25 · 滑杆 0–2 与文案 0–4 矛盾
- **现象**：设置提示说「范围 0–4」，滑杆却只能拖到 2。
- **修复**：滑杆 max 改 4，与数字框 clamp、文案、校验一次对齐。
- **启示**：同一参数出现在滑杆/输入框/文案/校验四处，改任何一处要四处对齐。

### B26 · 按钮没有按压反馈
- **现象**：用户要求按钮「至少给点清淡的反应」。
- **根因**：全 inline style，表达不了 `:hover` / `:active` 伪类。
- **修复**：apply 里 ctx.effect 注入单条 `<style>`（`.dshq-btn:hover{filter:brightness(1.08)} .dshq-btn:active{transform:scale(.95);opacity:.65}`），14 处按钮加 className；卸载时样式随 effect 清理移除，类名前缀专属不碰宿主。
- **启示**：inline style 的表达边界（伪类/媒体查询/keyframes）要背下来，需要时走受控的 `<style>` 注入 + 专属前缀。

### B35 · 手搓下拉面板的三处硬伤（2026-12-03 修复）
- **现象**：星云工具栏的集合选择器换成单选后，审查提出三条：①`▾` 被拼进按钮文本，配合 `textOverflow: ellipsis`，集合名一长箭头先被截掉，下拉提示消失；②面板里的选项是裸 `div`，无 `tabIndex`、无 Esc、无 aria，键盘用户打开后被困；③已选项 `cursor: pointer` 却点不动，暗色主题下 ✓ 对比度 2.57:1 低于 3:1。
- **根因**：面板是为多选复选框手搓的，改成单选后**它存在的唯一理由（复选框）已经消失**，但结构原样留着继续还债。文件里另外三处下拉（星系形状、距离度量、Embedding 协议）本来就是原生 `<select>`。
- **修复**：整段换成原生 `<select>` + 一个 `pointer-events:none` 的绝对定位 `▾` 装饰，顺带删掉 `pickerOpen`/`pickerRef`/外部点击监听三个状态。
- **启示**：①手搓控件要问「它换来了什么」，换来复选框才值得，单选场景原生控件免费送你键盘、Esc、读屏、箭头不被截；②**删掉状态比加上健壮性补丁更省**——换原生后三行状态连同 effect 一起消失；③"统一范式"是隐性收益：同一个文件里四处下拉长得一致，用户学一次就够。

## 六、性能

### B27 · 上万点加载卡顿：每块全量 k-means O(N²)
- **现象**：万点级流式加载每块明显卡顿。
- **根因**：流式加载每 32 点一块，每块把**全部**已有点重跑一遍 k-means——1 万点 = 320 次 × 每次百万级距离运算。
- **修复**：增量聚类——新星星就近认领现有簇心（O(k)/点），攒够 `max(512, n>>1)` 个新点才整体重算（全量后从分区反推质心）；加载收尾若尾部有认领的星，补一次干净全量，最终分区质量与旧算法一致。`makeStarColors` 加第 4 参 out 复用颜色数组免每块分配。
- **验证**：假数据 4096 点 128 块对照全量参考：全量次数 128→7，最终分区 100% 一致。
- **启示**：「每块全量重算」的流式管线先找增量路径；增量算法的验收标准是「与全量参考输出一致」，不是「看起来对」。

## 七、流程与环境

### B28 · 重载插件杀掉正在进行的拉取进度
- **现象**：用户正在拉数据，我重载插件（set_plugin false→true），进度作废，用户:「为什么要取消我的拉取进度？？？」
- **根因**：重载 = 组件树重建，一切 in-flight 异步循环都丢。
- **修复**（流程规则，已进 AGENTS.md）：绝不在用户拉取数据时重载；要重载先说明。后续 B06 的桥 + 缓存机制解决了「切页签」场景，但重载仍是全量重置。
- **启示**：区分「切页签」（组件卸载重挂，桥可救）和「插件重载」（全量重置，无解）两个破坏等级，操作前先判断当前处于哪个等级。

## 八、默认值与语义

### B29 · 初次打开星云自动拉 1024 点（build 20261129-29 修复）
- **现象**：用户要求「星云界面在初次打开的时候，本次加载数默认应该设置为 0」——旧默认 1024 意味着第一次打开就自动发起一次拉取，用户还没选集合/点数就消耗了时间与流量。
- **根因**：`NEBULA_POINTS_DEFAULT = 1024`，且挂载 effect 会自动加载一次（autoStarted）；「默认值」与「自动加载」叠加成「首次打开即拉取」。
- **修复**：默认改 0 并视为合法值——①拆分校验函数 `clampQuota`（配额，非法回 20000、≥1）与 `clampLoadPoints`（本次加载数，非法/负回 0，0 合法）；②`loadCollection` 在进入 loading 状态前判 `requested <= 0`：重置到干净 idle、**清 nebulaCache.data**（下一个挂载不得复活旧云）、直接 return，不发任何请求；③空态显示专用提示 `nebulaZeroCount`（zh「本次加载数为 0：在上方设置要拉取的点数，再点加载开始」）；④用户提交过正数后照旧记忆，行为不变。
- **启示**：0 可以是合法语义（"什么都不做"），别让 `n < 1 → default` 这类夹取把它吞掉；一个默认值牵扯「初始 state / 校验函数 / 自动加载 effect / 空态文案 / 缓存清理」五处，改默认值要五处对齐；「清缓存」要和「清 state」同时做，否则下一挂载从缓存复活旧数据。

## 九、改名与包管理

### B30 · scoped 改名只改一处导致客户端 UI 全消失（2026-11-30 修复）
- **现象**：为发 npm 把 `package.json` 的 `name` 改成 `@setsunayang/dsh-qdrant`，但 cordis.patch.yml 的 insert `name` 与 client.js 的 ModuleLoader id 仍是 `dsh-qdrant`——宿主条目 active 但右侧栏/设置/星云 UI 全部消失。中途我还把 name 改回旧名想"修复"，被用户批评（名字必须与 npm 仓库一致）。
- **根因**：DSH 的宿主 patch 与客户端模块加载都按**模块名**解析；包名改了而 patch/loader 没跟上，客户端 bundle 就挂不上。三个引用点是同一契约：`package.json name` = `cordis.patch.yml insert name` = `ModuleLoader.load id`。
- **修复**：三处一次性同步为 `@setsunayang/dsh-qdrant`（yml 里带引号），重跑 `install_bundle`（pnpm 以新名 link，`application: "restart-required"`，package-moved 类变更需重启 DSH 应用而非刷新窗口）。TAB_ID / STORE_KEY / locale NS 等运行时 key 刻意不改，保用户配置兼容。
- **残留**：profile 里旧名 `dsh-qdrant` 的 link 依赖、`node_modules/dsh-qdrant` 链接、`list_plugins` 的 stale moduleName 在重启前无法清（remove_bundle 报 `bundle-in-use`）——重启后再清；两处 link 指向同一目录，功能无害。
- **启示**：①改包名是「多点契约」操作，先 grep 全部引用点再动手，一处一改必出半成品；②`install_bundle` 后 `application` 字段决定后续动作（applied=重载即可，restart-required=必须重启应用）；③宿主 active ≠ 客户端挂载成功，UI 消失先查模块名解析链。

### B31 · npm 安装报「icon must remain inside its package directory」（2026-11-30 修复）
- **现象**：用户在 DSH 里从 npm 安装插件报「包元信息错误：Plugin metadata for dsh-qdrant: Error: /Users/setsunayang/Documents/GitHub/dsh-qdrant/icon.svg: icon must remain inside its package directory」，安装整体回滚（profile 依赖里插件整个消失）。
- **根因链**（读 dsh-app-boot/src/package-meta.ts 实证）：①DSH 读插件元信息时 `barePackageName(specifier)` 决定「裸包根」——scoped 名 `@scope/name` 的 barePackageName 是**全名**，裸名 `name` 是自己；②`assertPackageOwned` 从 icon 文件逐级向上找 `package.json` 且 **`name` 字段必须等于插件 specifier 对应的包名**，找不到就报这个错；③报错时 specifier 是裸名 `dsh-qdrant` → 解析到 `node_modules/dsh-qdrant` 旧 symlink → 工程目录，而工程 package.json 已改名 `@setsunayang/dsh-qdrant` → 名字对不上 → 报错。 specifier 为什么是裸名：profile 里只要还留着旧名的可解析入口（孤儿 link / 旧依赖），安装器就可能按裸名走旧路径。
- **修复**：删掉 `node_modules/dsh-qdrant` 孤儿 symlink；安装一律用完整 scoped 名 `@setsunayang/dsh-qdrant`；三处名字契约（package.json name = cordis.patch insert name = ModuleLoader id）一致后 icon 校验即通过。
- **连带发现**：npm 上曾发布的 0.4.1 是「半成品状态」打的包（package.json 已 scoped 但 patch/loader 还是旧名）——**发 npm 前必须确认发布时点的工作区就是全链一致的终态**；版本号已发布就作废，改内容必须升版本重发（0.4.2）。
- **启示**：①改包名的残留清理不能拖——孤儿 link 不只是「无害垃圾」，它会成为裸名解析的活入口，让新名字的校验按旧名字失败；②DSH 元信息校验的隐形契约：icon 所在包的 package.json name ≡ 插件 specifier 的包名（逐级向上找）；③排查这类错先看**错误信息里的 specifier 到底是哪个名字**，它暴露了实际的解析路径；④npm 发布不可重发同版本，发布前用 `npm pack --dry-run` + 解包 tarball 核对内容是唯一保险。

### B32 · team 模式代码审查（2026-11-30，低风险修复落地）
- **做法**：三个只读审查员并行（契约一致性 / 代码质量 / i18n 文档一致性）；质量审查员两次死于 180KB 大文件，改由主 agent 定向核查（galaxy-samplers 测试全过、JSON.parse 有 try、points_count 有 countCache 并发 3 拉取）。
- **结论**：无 critical/major。契约面（模块 id/TAB_ID/KIND/STORE_KEY/NS、slot key 对齐、effect 清理、监听器清理）全部合规。
- **已修**（build 20261130-37）：①删 10 个死 locale 键（zh+en 各 10 行；nebulaZeroCount 有注释说明有意保留）；②withTimeout 超时 reject 补 `name='TimeoutError'`（isTimeout 可靠命中，不再只靠文案正则）；③en loading 补 build 号（与 zh 对称）；④storageNote 补 localStorage 风险提示（双语）；⑤en newDimLabel 统一为 "Vector dimension"。
- **有意不修**（避免引入新 bug）：①`apiGet` 与 `apiRequest` GET 分支重复——合并要动核心 fetch 路径，收益低风险高；②`QdrantSettings` 表单不监听 STORE_KEY（设置页开着时星云写盘不刷新显示）——每次保存都 `Object.assign(readConfig(),…)` 合并，无数据丢失，仅显示陈旧；③`readConfig` 引用其后定义的 const——运行时安全，属隐式时序依赖。
- **启示**：单文件超 150KB 后子代理整读会撑爆上下文，大文件审查要分段定向；审查修复遵循「只动局部、每步 node --check、字典改完跑键集合一致性校验」三件套。

### B33 · 星云多星系改造失败回滚（2026-12-01，整轮回滚）
- **现象**：为解决「点数多时星云太挤、多集合应各成独立星系且彼此距离遥远」，实现"每集合独立采样星系 + 引擎侧中心偏移 + 密度自适应 zoom0/sizeScale"（build 20261201-47/48）。用户实测报告两个破坏：①「放大的时候，星云在下坠」（缩放交互时星系整体位移/下坠感）；②功能被判定严重破坏，要求整轮回滚。
- **根因分析（回滚前审查 + 事后归纳）**：①zoom 只缩放屏幕半径 R，不改变世界坐标——中心偏移后的星系在缩放/旋转时的视差行为与单星系直觉不符，「下坠感」源于偏移后的 y 错层在投影中随 zoom 变化的相对位移；②固定针孔相机 DIST=3.2：环形布局半径 ≥1.8 时背侧星系越过相机平面（审查员 C1，未及修复用户已否决）；③zoom0 的密度公式与"放大倍率"语义方向曾出错（designer 给的公式是放大而非缩小，主 agent 手动反向）。叠加起来：改动横跨「加载采样 / 提交数据结构 / 引擎状态 / 投影内层循环 / React 效应」五层，一次重载引入太多变量，无法定位用户所见现象的具体层次。
- **修复**：`git checkout -- client.js` 整体回滚到 commit 1892136（build 20261201-46，向导功能不受影响），重载验证。
- **启示**：①「每点多一个中心偏移 + 两个自适应标量」看似最小改动，实际触了投影内层循环这个全插件最敏感的部位——星云渲染的改动必须一次只动一层，层间验证（先中心偏移、确认无感，再动缩放）；②/star 交互（拖拽/滚轮）与新增世界坐标偏移的耦合在设计期就要推演，不能只验证静态画面；③team 审查能抓住代码级问题（C1 确实是真 bug），但抓不住「用户体验方向是否正确」——大改造先做一个 30 行的效果原型给用户看，再写完整实现；④用户报告"严重破坏"时第一动作是回滚保功能，不是继续修。

### B36 · inline style 压死全部 CSS 交互反馈（2026-12-03 修复）
- **现象**：为统一交互语言给 `.dshq-btn`/`.dshq-field` 写了 hover/active/focus 的 CSS 规则（背景加深、边框提亮、focus ring），但 22 处按钮 + 9 处输入框的反馈在浏览器里全部无效果，只有 `.dshq-link` 的 opacity 和 focus-visible outline 活着。
- **根因**：CSS 规范事实——**inline style（style 属性）在级联中高于一切选择器规则（唯一例外 `!important`），`:hover/:active` 伪类只提高选择器 specificity，不越过 style 属性**。buttonStyle（`background` + `border`）与 inputStyle（`border`）恰好都把要被 hover/focus 改变的属性写成了 inline，规则 100% 被压死。两轮 team 审查都没抓到，直到用户问「效果是不是都取消了」才专项验证发现。
- **修复**：基础值搬家——buttonStyle 删 `background`/`border`、inputStyle 删 `border`，改由 `<style>` 里的类规则给（`.dshq-btn{border:…;background:…}`、`.dshq-field{border:…}`）。需要不同外观的覆盖（品牌红主按钮、删除确认红边、limitFlash 背景）仍写 inline——inline 赢类规则，正好是覆盖语义。segBtn 非 active 分支的 `background:'transparent'` 也删掉（改 undefined，React 忽略），让 hover tint 对非选中段生效。
- **连带修复**：CopyBlock 复制失败静默（`clipboard.writeText().then(done, () => {})` 空失败回调）——失败回调改走 legacy textarea 路径。
- **启示**：①「样式表 + 类名 + inline 基础值」三者混用时，凡是想让 CSS 伪类改变的属性，绝不能出现在 inline 里；②审查时「代码写对了」不等于「运行时生效」——CSS 级联这类静态审查容易漏，要用浏览器实测（或至少专项规范推演）验证视觉效果；③修复模式「基础值进类、覆盖值进 inline」天然分层：类=默认态+伪类态，inline=特例态，优先级顺序恰好等于语义顺序。
- **复审补遗（同日）**：①集合行 rowStyle 常驻 inline background 把 `:active` 也压死（挂 dshq-btn 的注释宣称失效）——非悬停分支改 `undefined`，基础 paint 落到类，按压反馈生效；②legacy 复制路径不检查 `execCommand('copy')` 返回值（失败返回 false 不抛错，会假报「已复制」）——改为检查返回值再 done()。

### B37 · link 依赖被 registry 快照顶掉，「代码被回退」假象（2026-12-04 修复）
- **现象**：v0.4.6（build 20261203-57）重载后用户截图显示旧 UI——工具栏两个下拉样式不统一（InlineSelect 统一前的样子）、设置侧栏 Qdrant 图标退回齿轮；set_plugin 重载、重启 DSH 应用均无效。磁盘上代码、git 状态、list_plugins 挂载全部正常，极易误判为「代码被回退」或「web 缓存」。
- **根因**：前一天做 npm 发布期间，profile 里的依赖被从 `link:`（指向工程目录）替换成**钉死版本的 registry 快照**——`~/.dsh/profiles/desktop/node_modules/@setsunayang/dsh-qdrant` 从软链接变成真实目录（0.4.5, build 20261203-50），profile package.json 从 `"link:..."` 变成 `"0.4.5"`。此后所有工作区改动都送不进渲染进程；重载/重启只旧快照反复上台。
- **修复**：`plugin_manager remove_bundle '@setsunayang/dsh-qdrant'` → `install_bundle`（spec=工程目录），pnpm 输出确认 `+ @setsunayang/dsh-qdrant 0.4.6 <- ../../../Documents/GitHub/dsh-qdrant`，`ls -ld` 恢复软链。注意：管理器对「同名已安装」直接报 `already-installed` 拒绝 install_bundle，必须先 remove 再 install。
- **启示**：①「代码没生效」类问题先验**部署链路**再验代码：`ls -ld` profile 里的包是不是软链、`grep '"@setsunayang/dsh-qdrant"' ~/.dsh/profiles/desktop/package.json` 是不是 `link:`，两步 10 秒定位；②npm 发布/安装类操作是 link 依赖的高危期，操作完顺手查一次；③重载+重启都无效时，答案几乎总是在磁盘部署层而不是浏览器缓存层。

### B38 · 命中填充（hit-union）首轮实现四处审查缺陷（2026-12-04 修复，build 20261204-59）
- **背景**：openspec `nebula-search-hit-union`（搜索命中未加载点→淘汰尾部未命中→检索带回渲染）实现后，team 模式三审查员（边界/规格/算法）交叉复核，确认 2 major + 2 major + 若干 minor。
- **M1 超限突破加载数限制**（规格与算法审查同时命中）：淘汰数封在「got 数」与「尾部未命中数」内，但 `keptN + got.length` 没对 limit 封顶——两轮搜索命中高度重叠时天空被撑到超限，TypedArray 越界写**静默截断**，`points.length ≠ coords.length/3` 失配不报错。修复：`wanted = min(rawHits.length, limit − hitsOnSky)`，evict 与加入数量恒相等（`got = gotAll.slice(0, evict.size)`），总量恒 = 原加载数。
- **M2 数字 id retrieve 400**：搜索结果 id 全部 `String()` 化后直接塞进 `POST /points` 的 `ids`——Qdrant `PointIdType` 是 u64|UUID untagged，数字键集合收到字符串 id 反序列化失败。修复：runSearch 同时收集原始 id 数组 `rawHits`，比较归一用 String、请求带原值。
- **M3 fill 句柄挂在组件 ref 上**：切页签卸载重挂后新实例 ref 为 null，静默退化为交集模式——恰是 B06「跨实例状态放组件闭包」的漏网状态。修复：提升为模块级 `nebulaFillSession`，旧会话句柄靠自身 `cancelled()`（nebulaLoadSeq 比对）失活，无害。
- **M4 commit 前无 seq 复检**：检索 `await` 期间用户点「加载」，晚到的填充 commit 会覆盖正在流式加载的新云，还把 phase 打成 ready。修复：await 返回后与 commit 前各补一次 `if (cancelled()) return null`。
- **顺带修复**：①保留星颜色逐星保持原值（原实现全量重刷 `makeStarColors`，因颜色依赖下标 jitter，压实后全天空换色闪烁）；②空天空搜到命中误报「没有匹配结果」→ 新 locale 键 `skyEmpty` 引导先加载；③检索原子性注释与代码对齐。
- **启示**：①「evict 与 add 等量交换保总数不变」的不等式要显式写进代码与注释（`keptN + m = cur.points.length`），靠隐式约定迟早被改破；②对外 API 的 id 归一化必须「比较用规范化形态、请求用原始形态」，双向映射不可省；③模块级会话句柄是 B06 家族的固定检查项——新增「跨页签存活的能力」先问句柄挂在哪一层；④凡是 `await` 之后写共享状态的地方，`cancelled()` 复检是标配，一处都不能省。
- **第二轮复审补遗（同日，build 20261204-60）**：rev2-edge / rev2-regress 两名复审员各抓到一个同族的并发残留——①搜索 await 期间点「加载」，fill 被 cancelled 拦下返回 null，但 runSearch 仍用旧闭包 `data.points` 算发光索引，晚到的 `uHits` 会错亮新天空的星（修法：fill 前记 `seqAtSearch = nebulaLoadSeq`，fill 返回后与 catch 内各比对一次，不一致静默 return）；②load 失败/早退后句柄仍指向死闭包，改选集合不重载就搜索会把旧集合缓存点与新集合检索点混染（修法：loadCollection 开头 seq 自增旁 `nebulaFillSession = null`）。两句合并的启示：**「能力句柄 + 序号守卫」必须成对设计——句柄要随所属会话生灭（开头置 null），句柄的每个消费结果都要再验一次序号**；且第二轮复审的价值在于它审的是「修复本身」而不是原始实现，两个新 minor 都是第一轮修 F1-F4 时引入或暴露的。
  - 另核（rev2-correct 三次未能完成，由主 agent 补验）：`limit` 在 loadCollection useCallback deps 内（`[config.baseUrl, config.token, limit]`）无陈旧捕获；fill 触碰的 gRaw/rawN/clusterLabels/clusterN/centroids/newSince 全部是 load 闭包级变量（client.js:3167-3177），cancelled 后的本地变异污染不了下一次加载；`makeStarColors(labels,n,k,out,from)` 的 `[from,n)` 循环逐下标赋值，`colors.length = rawN` 扩容不留空洞；commit 前的 cancelled 复检与 `uPhase('ready')` 之间无 await，无竞态窗口。

### B39 · Host 半没声明 inject，`ctx.llm` / `ctx.sessions` 永远读不到（2026-12-05 修复，验证不完整）
- **现象**：会话提取功能（openspec `nebula-session-extract`）的宿主服务装上后，界面侧点「提取会话」走到宿主调用就报 `cannot get property "llm" without inject`——提炼一次都没成功过。
- **根因**：cordis 的 reflect get-trap **只对 `inject` 里声明过的名字返回服务**（cordis/lib/index.js:1253-1282：未声明时走 `ctx.events.waterfall('internal/get', …)` 的兜底分支后直接抛 `cannot get property "<name>" without inject`）。宿主半是手写的零 import service（不继承官方 `TypertRemoteService`），凭直觉以为 `ctx` 上什么服务都能读到，于是没写 `static inject`。
- **实证（真运行时对照实验）**：真 Context + 两个真 service 分别提供 'llm' / 'sessions'，两种写法各跑一次——**没有 inject 声明的 fiber 读 `ctx.llm` / `ctx.sessions` 全部抛错，构造时与事后调用时都读不到；加上 `static inject = ['llm','sessions']` 后 `ctx.llm` 正常返回对象**。
- **修复**：宿主 service 类加 `static inject = ['llm', 'sessions']`（顺带让 fiber 等 LLM 运行时 `ctx.llm`（dsh-llm/src/index.ts:378）与会话存储 `ctx.sessions`（dsh-session/src/index.ts:1172）就位）。
- **同轮核实（都读的是真实源码）**：①零 import 手写 class 会被 loader 正常实例化——cordis-plugin-loader/src/config/entry.ts:233-236 → `ctx.registry.plugin(plugin, config)` → Fiber 的 `isConstructor` 分支 `new runtime.callback(ctx, config)`，**全仓 `instanceof Service` 命中 0 处**，不要求继承官方基类；②`ctx.llm.prepareCall(config, signal?, configure?)` 的 config 形状是 `{provider, model, ...controls}`（dsh-llm/src/index.ts:975-981），第三个参数可选；③`ctx.sessions.get(id)` → `Session | undefined`（dsh-session/src/index.ts:1455）、`session.requestHeader()` → `EpochHeader | undefined`（同文件:1007）、`header.config.provider/model`（types.ts:246-248、262、264）；④客户端 `ctx.connection` 由 dsh-client-connection 提供（index.ts:336 `ctx.provide('connection', handle)`），`handle.rpc` 即 `ClientConnectionRpc`（index.ts:163、289）。
- **启示**：①**手写 cordis 服务时 `inject` 不是可选的礼貌声明，而是服务可见性的开关**——没声明等于服务根本读不到，错误信息（"without inject"）也不会告诉你该补什么；②验证跨运行时契约优先用**真运行时对照实验**（真 Context + 真 service + 两种写法各跑一次），比读十遍文档可靠；③「零依赖手写官方基类」这条路可行（cordis 的符号全是 `Symbol.for` 全局注册），但必须逐条照抄基类的可见性契约（inject / provide / tracker / marker），漏一条就静默失灵。
- **状态：修复已落地，验证不完整**。补上 `static inject` 之后只做了两类验证——真 cordis 的对照实验（证明 inject 语义）、以及静态/无头冒烟（`.tmp/host-smoke.mjs` 用假 ctx 驱动 index.js，装配无异常、方法可调、错误码正确）。**没有**在真实 DSH 里点按钮跑通一次完整提炼：GUI 需认证，宿主侧 RPC 端点从外部探活返回 401，端到端仍待用户在界面里验收。也就是说「补 inject 之后宿主方法能被网关正常调用」这一条目前只有源码链路支撑（gateway:401-416 → :901-902 → :1539-1579 → Reflect.apply），没有实测。

### B40 · 会话提炼：位置单位写错导致位置倒退（2026-12-06 修复，build 20261206-64）
- **现象**：部分失败后点「重试失败的点」，重试成功、点也确实写进了 Qdrant，但下次再点「提取会话」会把几十条已经提炼过的老消息重新送进模型——同一件事换了措辞就变成两条记忆。
- **根因**：`retryExtract` 写位置时用的是 `res.total`，而 `res.total` 在 `confirmExtract` 里被赋成 **`job.points.length`（要点数，上限 20）**；正确值是 `job.total`（这次读到的消息条数）。`confirmExtract` 用的是对的，只有重试路径错。位置存储的单位是「带文本的消息条数」，写进一个 ≤20 的点数等于把进度倒退回去。三名审查员（核心逻辑 / UI 状态机 / 规格符合性）独立命中同一行，其中规格审查把它列为 23 个场景里唯一未满足的一项。
- **修复**：`result` 增 `msgTotal`（= `job.total`）与 `head`，重试路径改写 `writeExtractPos(res.sessionId, res.msgTotal, res.head)`；`total` 保持原语义（点数，UI 用它显示）。命名上把两种「总数」分开，是因为它们本来就不可互换。
- **同轮一并修的（同一处设计的连带问题）**：
  - **位置只按条数比 → 中间删/插消息会漏提炼**。可复现：`[m0..m4]` 记 pos=2，用户删掉 m1 后会话变 `[m0,m2,m3,m4]`，total=4 ≥ 2 判定位置仍有效 → 只收 m3、m4，**m2 永远提不到**。修复：位置记录从裸数字改成 `{count, head}`，`head` 存「第 count-1 条消息」的指纹（`role|text` 折叠空白后取前 80 字）；下次读的时候先验指纹，对不上就回退全量。旧版纯数字记录当作「只在 count 上有效」继续兼容，不会触发一次全量重提炼。
  - **失败列表被页签切换抹掉**：位置已经推进，失败的点只在 toast 里，`clearExtractToast()` 一执行就永久丢了。修复：按 sessionId 存进模块级 `extractFailedBySession`（LRU，最多 20 个会话），挂载时取回。
- **启示**：①**同一个名词在两条字段里指两种东西时，必须改名**——`total` 一个是要点数一个是消息数，肉眼看不出来，写进持久化存储才炸；②凡是「写进存储的进度」，值必须能在读回时被验证：只存计数等于假设会话是只增不改的，而这个假设对聊天记录根本不成立；③「唯一副本」类状态不能挂在一次性 UI 上，toast 会消失、页签会切换，得有自己的落点。

### B41 · Host 半错误码只透传了一半，用户永远只看到 gateway/internal（2026-12-06 修复，build 20261206-64）
- **现象**：会话提炼失败时，界面只有一句 `gateway/internal`——模型没配、路由缺失、超时、限流、断网，全是同一句话。而客户端明明写了「无可用路由时给一句可操作提示」的逻辑，那段文案一次都没露过面。
- **根因**：DSH 网关只在错误被判定为 RemoteError 时才透传 `code`/`message`（`dsh-api-gateway/src/index.ts:1516-1529` 的 `rpcFailure`），判定条件是**结构化**的——`isDSHRemoteError === true` 且 `code` 是字符串（`dsh-typert-protocol/src/remote-error.ts:40-49` 的 `remoteErrorOf`，不用 instanceof）。而 index.js 里 11 个错误出口只有 1 个走了 `remoteError()`，其余全是裸 `new Error`；`deadline()` 造的 abort reason 只带 `error.code`、没有标记位，`signal.throwIfAborted()` 抛出来也没有 catch 转换，于是超时与取消也一并变成 `gateway/internal`。`'qdrant-extract/call-timeout'` 那个 code 写在常量里，从头到尾是死代码。
- **修复**（index.js，裸 `throw new Error(` 现在 0 处，`throw remoteError(` 14 处）：参数校验 → `qdrant-extract/bad-argument`；无路由 → `/no-route`；超时 → `/call-timeout`；取消 → `/cancelled`；装配失败 → `/unavailable`；模型侧一切（断网、401、限流、非正常结束、空要点）→ `/model-failed` 或 `/empty-output`；`generatePoints` 的 try 补 catch，按「已是 RemoteError 原样抛 → 自己的 deadline → 调用方取消 → 兜底 model-failed」四步判定。客户端的 `unwrapRemote` 同步改：`qdrant-extract/unavailable` 才降级到手动面板，其余 `qdrant-extract/*` 直接把 Host 给的中文 message 显示出来，不再掉进英文文本正则匹配。
- **同轮顺带**：`prepareCall` 的第二个参数确实是取消信号（`dsh-llm/src/index.ts:975-979`，签名 `(config, signal?, configure?)`）；`MessageSource` 是 merge-extensible 的，`source: { kind: 'qdrant-session-extract' }` 是受支持写法（`dsh-llm/src/message.ts:103-115`）；`ctx.reflect.props` 是稳定公开字段（`dsh-typert-protocol/src/index.ts:273`、`dsh-api-gateway/src/index.ts:403/893` 都在读）；`crypto.randomUUID` 补了回退（Node 19+ 才有全局）；列表符号清洗重写成 `stripListMarker`，`1.5 倍` 不再被吃成 `5 倍`，`**1.**` / `①` / `(1)` 都能剥。
- **启示**：①**只要框架靠标记位判断错误是否「可透传」，每一个错误出口都得走同一个包装函数**——漏一处不是少一条信息，是那一条永远退化成框架的兜底码；②写死的 code 常量要和实际 throw 的数量对得上，只有声明没有调用就是「功能看起来做了其实没做」；③静态核对（读 asar 源码行号）能定死契约，但「这条路径真的透传了」只有端到端点一次才算验过——本条修复后仍需用户在界面里验收一次。

### B42 · 切模型不生效：提炼读的是「上次真正发请求的模型」而不是「当前选中的模型」（2026-12-06 修复）
- **现象**：历史会话点「提取会话」，报 429（该会话上次请求用的模型已欠费）。用户在界面把模型切到另一个有额度的模型，再点提取，**仍然用旧模型**，切多少次都不生效。重启应用、重载插件都无效——因为问题不在缓存，在读取面。
- **根因（分两段，后一段是前一段的假象）**：
  - **第一段：错误信封缺 `details`，真实错误被遮住。** 网关对 RemoteError 是原样转发三个字段（`dsh-api-gateway/src/index.ts:1519` `{ code: remote.code, message: remote.message, details: remote.details }`），而客户端的失败分支校验 `isRecord(error.details)`（`dsh-client-connection/src/client/rpc.ts:159-162`，`isRecord` = 非 null 非数组的对象）。`remoteError()` 只设了 `isDSHRemoteError` 和 `code`，`details` 是 undefined → `JSON.stringify` 把这个键整个丢掉 → 客户端拿到 `{code, message}` → 抛 `TypeError('connection: invalid server-response failure')`。用户看到的那句英文**不是真实错误**，是信封畸形的报错。影响面是**全部 13 个错误出口**，不止某一种。
  - **第二段：`requestHeader()` 天生不跟模型切换。** `Session.requestHeader()` 折叠的是 `request/header` 事件（`dsh-session/src/index.ts:994-1017`），而这个事件只在真正发请求时追加、且头没变就不写（`dsh-agent-loop/src/agent.ts:681-697`）。界面切模型写的是**另一条 log-only 事件** `model/selection`（`dsh-agent/src/types.ts:121`，注释明写 "Log-only: it never enters derived model history"；写入点 `dsh-agent/src/model-selection.ts:112-115`），永远不进那个折叠。于是「切了模型但没发消息」这个状态在 requestHeader 里根本不存在，读到的永远是上一次真正请求的模型——即那个欠费的。
- **修复**：①`remoteError(message, code, details)` 兜底 `error.details = {}`（非对象/数组一律归一成 `{}`），13 个调用点不用改；②`resolveSessionRoute` 改读会话投影 `modelSelection`——`readSelectedRoute()` 经 `ctx.reflect.get('sessionProjections')` 取服务，`snapshot(session, ['modelSelection'])` 拿 `values.modelSelection`，取 `next ?? lastUsed`（`dsh-agent/src/model-selection.ts:72-90`，`wire.view` 就是 `{ lastUsed, next: pending ?? lastUsed }`，`pending` 正是「选了还没被请求消费」的那个）。读不到（服务缺失 / key 未注册 / 版本不符 / 读取抛错）一律返回 null，退回原来的 requestHeader 路径，行为与修复前完全一致。
- **为什么用 `ctx.reflect.get` 而不是加进 `static inject`**：每个 inject 项都是整个 host 半的**激活闸门**（B39 的教训：缺任一服务则 fiber 不 ACTIVE）。`sessionProjections` 只用于一个可选增强，为它把整个功能变成「宿主必须带这个 service 才能启动」是过度耦合。`reflect.get` 是官方文档化的免 inject 读法（`cordis/src/reflect.ts:240-249`，注释 "Read a service from the store without the inject requirement"，`strict` 默认 true 只返回 active fiber 提供的实现）。
- **验证**：`node --check` 通过；用假 ctx 跑了 7 个分支的对照测试——`pending` 存在时取新模型 ✓、`next` 为 null 时回落 `lastUsed` ✓、投影服务缺失时退回 header ✓、投影读取抛错时退回 header ✓、两者都没有时抛 `no-route` ✓、会话不存在抛 `no-route` ✓、`reflect.get` 本身抛 "without inject" 时仍能退回 header ✓。
- **启示**：①**框架信封里「看起来可选」的字段，在协议另一端可能是必填的**——`remoteErrorOf` 不查 details，客户端校验器却查，两侧对同一个结构的宽容度可以完全不同，只读一侧源码会得出错误结论；②**「当前状态」和「上次行为」是两回事**：凡是读 `requestHeader` / 最后一条历史记录来推断当前配置的写法，都要先问「用户改了配置但没触发新记录」时会怎样；③诊断顺序应该是「先让错误透传，再看真实错误」——本轮第一段修完之前，所有排查都是在猜被遮住的那条信息；④同一个 bug 里可能同时存在「遮蔽层」和「真因」，只修一层就以为修完了，会把真因推到下一轮。

### B43 · 投影是「持久副本」，不是「实时选择」：切完模型立刻提取仍读旧值（2026-12-06 修复，build 20261206-66）
- **现象**：B42 修完（读 `modelSelection` 投影）之后，用户仍要求「切换模型之后，提取会话动作要能够获取到切换后的模型」。说明投影这条路在当前场景下也不够——它不是在界面切换的那一刻就写进去的，而是要等 `model/selection` 事件被追加、再被投影折叠之后才有值。
- **根因**：**投影读的是「会话里已经记录下来的事实」，而用户手里那个下拉框改的是「Agent 对象的当前选择」。** 两者的时间差就是「选择已生效、事件还没落」的那一段。`AgentModel.current()`（`dsh-agent/src/model-selection.ts:105-120`）返回 `recordedSelection() ?? 构造时的 options`，`recordedSelection()` 就是 `state.pending ?? state.lastUsed`；而 `select(selection)`（同文件 :112-115）在值相同时提前 return，否则 `session.append('model/selection', ...)`。也就是说 Agent 对象本身在 `select()` 之后立刻是新的，事件追加与投影折叠是紧随其后的副作用。**直接问 Agent 拿 `model.current()`，拿到的就是用户刚选的那个，不依赖任何事件时序。** 这就是写入方（`dsh-api-session-controller/src/commands.ts:166-195` 的 `selectModel` → `agent.model.select(selected)`）与读取方共用同一个对象的最短路径。
- **修复**：`resolveSessionRoute` 改成三级读取，强到弱：①**活着的 Agent 的 `model.current()`**（`readLiveAgentRoute`，经 `ctx.reflect.get('agents')` → `agents.get(sessionId)` → 校验 `agent.session` 归属 → `agent.model.current()`）；②**`modelSelection` 投影**（`readSelectedRoute`，Agent 已释放时仍能答）；③**`requestHeader()`**（最后真正服务过请求的路由）。三级都空才抛 `no-route`。同时新增 `route(sessionId)` 远程方法（返回 `'<provider>/<model>'`，**不调用模型**），客户端在提取前问一次并显示在确认对话框里——用户能在点「确认写入」之前看见这次到底用哪个模型，这是唯一能在界面上验证「切换生效」的手段（打不开 devtools）。
- **顺带**：`toRoute()` 统一三处校验并把 `reasoningEffort` 带进 `prepareCall` 的 config（之前丢掉了，用户显式选过的思考档位会被静默忽略）。
- **验证**：`node --check` 通过；用假 ctx 跑 8 个分支——投影有 pending 时取新模型 ✓、**Agent 就绪时优先于投影** ✓、agents 服务缺失退投影 ✓、agents 读取抛错退投影 ✓、agent 属于别的 session 时跳过 ✓、`model.current` 抛错退投影 ✓、两者都没有退 header ✓、全无时抛 no-route ✓。另外解压当前会话的 `session.v4.jsonl.zstd`（342 事件）统计：`model/selection` **0 次**、`request/header` 1 次——直接证实了「切模型后不发言，会话里没有任何模型事件」，投影与 header 都无从得知。
- **启示**：①**同一份状态有「权威源」和「副本」之分，读副本就要接受它的滞后**——用户说「我切了」的时候，唯一和下拉框同步的是那个 Agent 对象，任何经过日志/投影/事件的路都由时序决定，越绕越慢；②**能问当事人就别查档案**：写入方写的是内存对象，读取方却去翻事件日志，这种「写内存、读日志」的错配在事件溯源系统里是系统性风险，不只是这一处；③**给用户一个能看见的探针**：验证成本高的时候（要花钱调模型、要等一轮失败），一个只读的 `route()` 端点比任何文档解释都有效；④三级 fallback 的每一级都要能独立证明「它在什么条件下生效」，否则就是一堆互相掩盖的猜测。

### B44 · 写入成功之后，星云与右侧栏集合列表都不刷新（2026-12-06 修复，build 20261206-68）
- **现象**：在星云视图里点「提取会话」→「确认写入」，提示成功、Qdrant 里也确实多了点，但：①星云还是写入前那片天空，新星星不出现；②右侧栏的集合列表里，该集合的点数还是旧值。用户只能手动点「刷新」或重新加载星云。
- **根因（两处，各自独立）**：
  - **星云侧：没有任何人在写入后触发重载。** `writePoints` 成功后只做了三件事——推进提取位置、记录失败点、写结果 toast，**从没调用 `loadCollection`**。星云的数据只在用户主动改「本次加载数」或点工具栏时才会重新拉。
  - **侧栏侧：不存在跨 UI 的「数据变了」通知，且列表页签默认不保活。** `sidebarRightTabs.register` 没传 `keepMounted`（官方默认 false，`dsh-client-ui-sidebar-right/src/client/tab-registry.ts:107-108`「Lazily keep a visited body mounted through hiding … default false」），切到别的右侧页签时 `CollectionList` 真的卸载，`reload` 回到 0；重挂时 `if (reload > 0) countCache.clear()` 不成立，缓存原封不动；而 `fetchCounts` 的 worker 里 `if (!countCache.has(key))` 命中缓存就直接跳过——**既不发请求也不回调**。于是点数永远是旧的，且没有任何东西会去纠正它。`STORE_KEY` 只表达「配置变了」，`nebulaNotify` 只在 `conversation.view` 的多个实例之间转发，两者都到不了侧栏。
- **修复**：
  - **新增事件 `DATA_EVENT = 'dsh-qdrant.data'`**（与 `STORE_KEY` 并列、语义刻意分开）+ `notifyDataChanged(detail)`（`detail = {kind, collections, baseUrl, delta}`——`collections` 是数组，B45 起由单数改复数，监听端只重拉这几列）。
  - **核心不是事件，是模块级脏标记 `countDirty`**：事件只在有人挂载时有用，「此刻侧栏没挂载、下次打开要看到新点数」必须靠 `markCountsDirty(baseUrl, name)` 写进一个活得比任何组件都长的 `Set`；`fetchCounts` 的取数条件从 `!countCache.has(key)` 改成 `!countCache.has(key) || countDirty.has(key)`，settle 之后（成功或失败）清标记。**用脏标记而不是 `countCache.delete(key)`**：删 key 会让行立刻读到 `null` 并闪 `…`，保留旧值、成功后再覆盖才是真正的「安静更新」。
  - **`CollectionList` 加一个 `[]` 依赖的监听 effect**（配 `configRef` / `itemsRef` / `aliveRef` 三个 ref，避免因 state 变化反复重订阅）：`baseUrl` 不匹配直接 return；`items === null`（首屏还没拿到列表）或 `kind !== 'points-written'` 时退回 `setReload`；否则只静默 `fetchCounts` 重拉点数，**不重置 `items`**——重置会让整块列表闪一次「加载中…」只为换一个数字。
  - **星云侧 `reloadAfterWrite(collection)`**：读模块级真相而非闭包里的 `sel`/`limit`（写入可能在你切走页签后才完成，闭包已过期）——`nebulaCache.name` 必须是这一个集合（用户中途换了视图就不抢），`nebulaCache.data.truncated === false`（**这是「上次加载装下了整个集合」的精确证据**：scroll 循环只在撞上限时置 true，所以 false ⟺ `limit > N`；窗口本来就满了时新点落在窗口外，重载只是白跑一趟并把天空打乱），再取 `min(clampLoadPoints(nebulaPoints), clampQuota(nebulaMaxPoints))` 作为显式 `explicitLimit`（不传会用死实例闭包里的过期值）。
  - **`loadCollection` 加第三参数 `opts.keepToast`**：它开头第一句就是 `clearExtractToast()`，不豁免的话写入结果（含永不自动消失的失败点列表）会被自己触发的重载抹掉。只跳过这一处清理，其它入口（切集合/切形状/搜索/点星）的清理语义不变。评估过「先重载再写回 result」——正确性依赖这条同步调用恰好排在最前，一旦以后在它之前插入 `await` 就会静默失效，否决。
- **验证**：`node --check client.js && node --check index.js` 通过；`node test-galaxy-samplers.js` → ALL 9 KINDS OK。端到端待用户在界面验收（提取 → 星云应自出新星且 toast 仍在；切右侧栏 → 点数直接是新值且列表不闪）。
- **启示**：①**「界面 A 的数据变了，界面 B 要跟着变」在跨 slot 的插件里没有自动机制**，必须显式建通道；②事件不是状态——**事件解决「此刻挂载着的人」，脏标记解决「此刻没挂载的人」**，只做前者就会在「关着侧栏时写入」这条路上留下永久陈旧值；③判「窗口有没有装满」要用**上游明确给出的证据**（`truncated`），不要用调用方以为的参数（`limit` 与实际集合大小的关系要经过一轮推理，还容易在闭包里读到过期值）；④自带副作用的动作（重载会清 toast）要给它一个**显式的例外开关**，而不是指望调用顺序。

### B45 · B44 的写入后刷新在四个边角上会误伤（2026-12-06 修复，build 20261206-69）
- **现象（审查前预测，未等线上复现即修）**：B44 把「写入后自动刷新」接通了，但四条路径各有破口：①写入期间用户点「加载」，写入完成会把他正在看的那次加载打断、星系重掷种子重新长一遍；②集合点数恰好等于「本次加载数」时永远不触发重载；③写入成功但自动刷新失败时，画布被清空、红字写「请检查连接配置」，看起来像写入失败；④并发两轮点数拉取时，先发的那轮可能把后发的脏标记清掉，点数永久陈旧；⑤侧栏把失败的点数记成 `undefined`，行上永远显示 `…` 且不再重试。
- **根因（五个，独立）**：
  - N1 **流式期间 `truncated` 只是占位值**：中途 commit 硬编码 `truncated: false`，只有收尾那次带真值。`reloadAfterWrite` 却把 `truncated === false` 当作「装下了整个集合」的证据 → 半成品云通过判定 → 重载打断用户正在进行的加载。`phase` 单独不够（每块都置回 `'ready'`），必须并判 `nebulaCache.streaming`。
  - N2 **撞上限与「还有下一页」的判定顺序反了**：`if (points.length >= maxPoints) return {truncated: true}` 排在 `if (!result.next_page_offset) return {truncated: false}` 之前，于是「集合 N 条、limit 也是 N」被误判为截断。判据应是服务端游标，不是算术。
  - N3 **写后刷新失败被当成「加载失败」**：`reloadAfterWrite` 是 fire-and-forget，失败走 `uError(wrapNetError(e))`，而 `setData(null)` 已经把星星清空、`nebulaCache.data` 却没清 → 「绿 toast 写入成功 + 红字连接错误 + 空画布」同屏，用户读成写入失败。
  - D-a **脏标记没有代次**：两次 `fetchCounts` 并发时，A 的请求若在 `markCountsDirty` 之后才 settle，会先把旧值写进 `countCache`、再删掉 B 的标记，之后所有挂载都命中「有缓存且不脏」而跳过。
  - D-c **失败与「还没拿到」共用 `undefined`**：失败值在缓存里、且不脏 → 取数条件永远跳过；行上 `count === undefined ? ''` 又让它空着，与「加载中」的 `…` 无法区分。
- **修复**：
  - `fetchScrollAll`：`if (points.length >= maxPoints) return { points, truncated: more };`（`more` 由游标显式判空得出，见 B46 第一条）
  - `reloadAfterWrite(collection, writeBaseUrl)`：新增两道闸门——`if (nebulaCache.streaming || nebulaCache.phase !== 'ready') return;`（别打断进行中的加载）、`if (writeBaseUrl !== undefined && nebulaLoadBaseUrl !== writeBaseUrl) return;`（天空与写入不在同一连接时不对账）。新增模块级 `nebulaLoadBaseUrl`，在 `loadCollection` 起手和 `commit` 里都写成 `config.baseUrl`。**注意不能拿 `readConfig().baseUrl` 当参照**——配置改了之后它会跟着变，判定恒成立，等于没判。
  - `loadCollection` 的 catch：`opts.keepToast` 且缓存里还有云时，把旧云推回挂载实例，错误文案换成 `refreshAfterWriteFailed`（「已写入成功，但星云刷新失败：{error}」）。
  - `countDirty`：`Set` → `Map<key, revision>`，`markCountsDirty` 每次 `++countMarkSeq.n` 取新代次；worker 在发请求前记下 `mark`，settle 后只有 `countDirty.get(key) === mark` 才写缓存并清标记；另加一层写令牌 `countWriteToken`（每次发起取新令牌，只有仍是最新的那一轮才允许发布结果）——代次只能挡住「期间被重新标记」，挡不住「两轮都没看到标记、后发先至」，令牌补上这一格。
  - 点数缓存：新增 `COUNT_FAILED = -1` 哨兵（与 `null`「还没有数字」、数字三种态分开），行上失败显示 `—` + `countUnavailable` 提示；失败值在 `COUNT_RETRY_MS = 30000` 后才允许重试（`countFailedAt`），并新增 `countInflight` 去重 —— **被标记的 key 用 `fresh` 强制发新请求**，不能搭上一轮可能早于写入的请求。
  - 侧栏监听：事件里带上 `collections` 数组（B44 只带单个 `collection`），列表只重拉这次真正被写到的列；未知 kind 仍退回整表 reload，新 kind 必须在这里登记。
- **验证**：`node --check client.js && node --check index.js` 通过；`node test-galaxy-samplers.js` → ALL 9 KINDS OK；`npm pack --dry-run` 复跑核对文件清单。端到端待用户在界面验收（写入后星云自出新星、右侧栏点数直接是新值、刷新失败时旧云仍在且文案说明写入已成功）。
- **启示**：①**「上游给的证据」也会在中间态说谎**——`truncated` 在流式期间是占位值，读它之前先问「这个字段在任何时刻都成立吗」；②**并发标记要带代次**，`Set` 表达「脏过」，`Map<key, rev>` 才表达「这一次脏」；③**失败文案要匹配动作的所有权**：写入成功、刷新失败，错误就该说「写入成功但刷新失败」，把操作者的成功安在后来者头上会毁掉可信度；④**判据要选不会随手边改动而失效的那个**（`nebulaLoadBaseUrl` 而不是 `readConfig().baseUrl`）。

### B46 · B45 落地后的第二轮审查：七处边角（2026-12-06 修复，build 20261206-70）
- **现象（审查发现，部分可达性低但语义确定错误）**：①滚动游标为数字 `0` 时被当成「没有下一页」（`!!0 === false`），窗口恰在 id 0 收尾会提前结束，并让写后刷新把满窗口误当整集合；②点「刷新」时上一轮在飞的请求仍会写缓存，最多三行保留刷新前的点数，且服务刚恢复时那三行 30 秒内刷新无效；③某集合的点数在本次列表快照里不存在（别处新建后写入）时监听器静默 return，侧栏永远看不到这个集合；④写后刷新失败一次之后，该天空永久不再自动刷新；⑤`points_count` 为 `null`（Qdrant 合法态：集合未加载）被当成读取失败，行上显示 `—` 并提示重试；⑥「计算中」的 `await tick()` 之后没有再查一次取消，旧加载会把旧集合的名字/数据/连接盖回新加载；⑦恢复旧云时把连接标签写成当前闭包的值，而不是旧云自己的来源。
- **根因**：都是「判据取错了层」——用真值判断代替存在性判断（游标）、用取消检查的位置代替取消语义（await 之后没复查）、用「已知集合」代替「这次写入涉及的集合」、用共享的 `uPhase('idle')` 代替分支各自的终态、用 `typeof === 'number'` 代替「数值可解析」、用当前配置代替云的来源。
- **修复**：
  - `fetchScrollAll`：`const cursor = result ? result.next_page_offset : null; const more = cursor !== null && cursor !== undefined;`，两处判定都用 `more`。
  - `fetchCounts` 的 worker：`await fetchCount(...)` 之后先 `if (isCancelled()) return;`，再走令牌/代次闸门，`onProgress()` 不再单独判取消。
  - `fetchCount`：`points_count` 归一为 `Number` 后 `Number.isFinite(n) && n >= 0` 才算成功（接受数字字符串，`null`/缺字段照旧记失败）。
  - 侧栏监听：`touched.length === 0` 改为 `setReload((n) => n + 1); return;`——列表里没有这个集合时，只有整表重拉才能让它出现。
  - `loadCollection` catch：恢复旧云的分支把 `uPhase('ready')` 放进去（恢复出来的是一朵完整可看的云），`uPhase('idle')` 只留给真正的失败分支——否则 `phase !== 'ready'` 闸门会把之后所有写后刷新永久拦掉；同时恢复 `nebulaLoadBaseUrl = prevCloudBaseUrl`（在起手处与 `prevCloud` 一起快照）。
  - `uPhase('computing')` 后的 `await tick();` 之后补 `if (cancelled()) return;`。
  - `reloadAfterWrite` 的闸门补上闭包连接：`if (writeBaseUrl !== undefined && (nebulaLoadBaseUrl !== writeBaseUrl || config.baseUrl !== writeBaseUrl)) return;`。
  - `index.js` 的 `stripListMarker`：中文编号分隔符 `、．` 自己就带列表语义，无空格也要剥（`1、要点`）；ASCII 的 `.` 仍要求后跟空白，`1.5 倍` 保持原样。
- **验证**：`node --check client.js && node --check index.js` 通过；`stripListMarker` 用 13 个样例跑表（`1、要点` / `1、 要点` / `1. 要点` / `1)要点` / `(2) 要点` / `① 要点` / `1.5 倍` / `- 要点` / `1 要点` / `12．全角点` / `1．要点` / `plain text` / 加粗）逐条核对通过。
- **启示**：①**恢复不是回滚**——把旧状态推回屏幕之后，状态机也必须回到那个旧状态对应的相位，只恢复数据不恢复相位会让后续动作被自己的闸门挡住；②**取消检查要贴着每一个 await 放**，而不是只在循环顶部放一次；③**「不存在」比「失败」更该整表重拉**——重拉局部数据解决不了「列表里压根没有这一行」；④数字 `0` 是所有真值判断的陷阱。

### B47 · 右侧栏三项：显示向量是空按钮、搜索只返回 10 条、集合详情只剩三个字段（2026-12-18 修复，build 20261218-71）
- **现象**：①集合详情页点「显示向量」后按钮变成「隐藏向量」，页面回到「加载中…」，再出现时每条样例仍只有 id 和 payload 摘要，一个向量分量都看不到；②文档（README / DETAIL / AGENTS）写的语义搜索是 Top-20，实际搜出来最多 10 条；③集合详情页只显示点数、维度、状态三个数字，距离度量、优化器状态、已建索引的向量数、payload 索引字段表都看不到——做集合管理时判断「字段建没建索引、索引建完没有」没有依据。
- **根因**：①`CollectionDetail` 只在 `withVector` 切换时把 `with_vector: true` 发给 scroll，样例行渲染函数里从不读 `p.vector`，也没有截断/维度显示的代码；locale 里曾写的 `vectorsHidden` / `vectorPrefix` 因无人引用在 `b936e48` 被当死键删掉——也就是说这个按钮从 v0.1.1（`f526fb9`）引入起就只请求不渲染，不是回归；②`searchPoints` 自 `f526fb9` 引入起 `limit: 10` 从未改过，而 README / DETAIL 写的是 Top-20（星云内搜索用的是 20），文案与常量各说各话；③详情页的 statRow 只渲染 `points_count` / `vectors.size` / `status`，`GET /collections/{name}` 同一个响应里已有的 `config.params.vectors.distance`、`optimizer_status`、`indexed_vectors_count`、`payload_schema` 全被丢弃。
- **修复**（只改 client.js）：①新增 `VECTOR_PREVIEW = 8`、`shortVectorNumber`、`vectorLines`：`withVector` 打开时每条样例在 payload 摘要下方渲染向量前 8 个分量（数字最多保留 4 位小数）、超过 8 维加省略号、末尾显示「（n 维）」；命名向量（`{name: [...]}`）按名分行；`p.vector` 缺失显示「向量已省略」；开关关闭时行内容与原来一致、仍发 `with_vector: false`；1024 维不会整条进 DOM。②`searchPoints` 的 `limit` 改为 `20`（`fetchSamplePoints` 仍为 10，两者不共用一个常量）。③`CollectionDetail` 在同一份 detail 响应上只读展示：距离度量（`vectors.distance` 为字符串时）、优化器状态（字符串 `ok` 绿色，其他字符串或对象 `error` 原文红色）、向量索引进度「已建索引 indexed / total（pct%）」（两者都是有限数字且 total > 0 才显示，pct 四舍五入并截到 100），以及「payload 索引字段」表（字段名 monospace、`data_type`、`points` 为有限数字时附「n 个点」；无字段时显示空态文案）。只读，未实现建/删 payload 索引与集合配置修改；字段缺失或 `null` 时静默不显示。新增文案在 zh / en 两侧同步补齐。`BUILD` 改为 `20261218-71`，`VERSION` 仍 `0.4.8`。
- **验证**：`node --check client.js && node --check index.js` 通过；无头回归脚本 `.tmp/rightbar-check.mjs`（零依赖，vm 里用极简 React 假运行时执行 client.js 并检查渲染树）在改动前对旧代码报 FAIL、改动后 36/36 通过，覆盖 limit 20、距离/优化器/百分比的边界（`points_count: null`、total 为 0、indexed > total、`optimizer_status` 为对象、`payload_schema` 非对象或条目缺 `data_type`）、普通向量与命名向量截断后 DOM 中浮点数远少于 1024、`withVector` 关闭时不显示向量摘要、zh/en 键集合一致。端到端待用户在 GUI 刷新（build `20261218-71`）后验收。
- **启示**：①**按钮和文档写着「会做」不等于代码真的做了**——测试要断言用户可见的结果，而不只是断言发出的请求参数（旧测试若能断言「开启后屏幕出现向量」，这个空按钮活不到现在）；②**文档里的数字和代码里的常量必须有单一来源**：10 与 Top-20 各写各的，两边都能「看起来对」很久；③**同一个响应里已经有的信息被 UI 丢掉**，是只读展示类需求最便宜的切入点——不改接口、不改状态机，先看手里已经拿到了什么。

### B48 · 小集合「已建索引 0 / 18（0%）」被当成故障；payload 索引缺管理入口（2026-12-19，build 20261219-72）
- **现象**：详情页的向量索引进度对只有 18 个点的小集合显示「已建索引 0 / 18（0%）」，看起来像索引坏了；payload 索引字段表只能看不能建/删，想给过滤字段建索引没有入口。
- **根因**：0% 是 Qdrant 优化器的正常行为——向量段低于 `indexing_threshold` 时不建 HNSW 索引，直接扫描，优化器状态仍是 ok。界面只给数字不给解释。payload 索引则从来没做过写入口。
- **修复**（只改 client.js，Build `20261219-72`）：①`indexedVectorsCount === 0 && optimizer_status === 'ok'` 时把进度行换成 `indexedVectorsLow` 文案「数据量较少，暂不建向量索引，不影响搜索」，不再显示百分比；优化器非 ok 时仍显示 `0 / N（0%）`。②新增 `createPayloadIndex`（`PUT /collections/{name}/index?wait=true`，body `{field_name, field_schema}`）与 `deletePayloadIndex`（`DELETE /collections/{name}/index/{field}?wait=true`），类型限 keyword / integer / float / bool / datetime / geo / text 7 种（Qdrant 的 text 索引参数不走自定义）。③详情页 payload 索引区加：字段名输入框 + 原生 `<select>` 类型 + 「建索引」按钮；每行「删除」两击确认；`wait=true` 返回后重新拉详情刷新；失败 `wrapNetError` 写独立的 `indexError` 行内提示（不用会替换整页的 `setError`），成功写 `indexNotice`。
- **验证**：`node .tmp/rightbar-check.mjs` 44/44 通过（新增 6 项：两个 API 的请求路径/参数、7 种类型与表单提交流程、两击删除流程、HTTP 400 与网络错误提示、失败后按钮恢复）。端到端待用户在 GUI 刷新（版本号 `20261219-72`）后验收。
- **启示**：①**抽象数字要配一句能解读它的话**——0% 加「小数据量不建索引」比颜色更让人安心；②写入口要成对做清理（建/删）并刷新同一数据源，比本地改状态少一处不一致。

### B49 · 星云清空搜索框不退出搜索视图；晚到的搜索结果画错天空（2026-12-19，build 20261219-74）
- **现象**：①星云搜索命中后清空输入框（或只剩空格），命中星星的发光与搜索错误提示都不消失，必须再搜一次或重新加载才能回到普通视图；②输入文字 A 发起搜索、等待期间清空或改发新搜索，晚到的 A 结果会画到已经变了的输入/天空上（发光点与当前查询不符）；③在途搜索不结束，「搜索中…」一直亮着，用户无法马上发起新搜索。
- **根因**：①NebulaView 的输入 onChange 只 `setQuery`——命中发光（`uHits`）与错误（`uSearchError`）只在 `runSearch` 内写入，清空输入不触碰命中态；②`runSearch` 没有查询代次守卫：`embedText` → `points/search` → `nebulaFillSession` 三段 await 都可能晚于用户清空或新搜索返回，晚到结果照样写命中态；③`searching` 只在 `runSearch` 的 finally 里复位。
- **修复**（只改 client.js，Build `20261219-74`）：新增 `onQueryChange` 统一处理输入变化——`setQuery` 后立即递增模块级 `nebulaSearchSeq` 并 `setSearching(false)`（使所有在途搜索失效、按钮立刻解锁）；值 trim 后为空时 `uHits(null) + uSearchError(null)` 退出搜索视图。`runSearch` 加双层代次守卫：进入时 `seq = ++nebulaSearchSeq`、`seqAtSearch = nebulaLoadSeq`，`stale()` = `seq !== nebulaSearchSeq || seqAtSearch !== nebulaLoadSeq`，在 embedText 之后、每次 search 之后、fill 前后逐一检查，晚到结果直接丢弃不画；finally 仅在 `!stale()` 时才 `setSearching(false)`（新搜索已在跑时不得关掉它的指示）。
- **验证**：`node --check client.js && node --check index.js` 通过；`.tmp/rightbar-check.mjs` 44/44。GUI 端待用户刷新后验收。
- **附记（流程事故，修复过程本身）**：写 B49 补丁时一条 python 替换误匹配了 `CollectionDetail` 里的同名 `runSearch`，把 client.js 约 2200 行（CollectionDetail 尾部到 NebulaView 顶部）删掉，且无 Time Machine / 本地快照可回滚。恢复方式：`git show HEAD:client.js` 取回原文，把损坏文件与 HEAD 按拼接点切成 5 段素材，重建被删的 CollectionDetail 段（重放 build 71/72/73 改动），拼装后先 `node --check` 再跑 44 项回归（其间修复一处「Error 对象直接当 React 子节点导致错误文案不显示」），44/44 后单次写入工作区；内联采样器与 `galaxy-samplers.js` 逐字节核对一致。
- **启示**：①**凡是只被一个入口写入的状态，清空动作必须显式处理它**——「输入框空了」和「搜索视图退出」在旧代码里是两件事；②**每个 await 都可能晚到**：给异步 UI 结果加代次守卫要覆盖请求与填充两段，且 finally 的状态复位也要看代次；③**批量替换类脚本改核心文件前必须留退路**——先备份、单点精确匹配、改完立即语法+回归校验；无快照环境下 git HEAD + 按拼接点切分素材 + 逐功能重放 + 回归脚本兜底，是把误删救回来的唯一可靠路径。

### B50 · `/Q` 回车无响应；随后误加的 `/Q` 别名造成两条候选（2026-12-20，build 20261219-77）
- **现象**：①在输入框敲 `/Q` 后回车，什么都不发生——DSH 要求命令名完全匹配，只注册了 `/Qdrant`，`/Q` 自然不执行；②第一次修复时误把需求理解成「让 `/Q` 本身成为可执行短命令」，注册了第二条 contribution，菜单里同时出现 `/Qdrant 搜索` 与 `/Q · /Qdrant 搜索` 两行；③用户要的实际是标准斜杠菜单行为：**候选行高亮变灰、按回车把完整指令补回输入框**，而不是 `/Q` 必须补全。
- **根因**：①需求被读成了「缺一个别名」，实际缺的是「选中候选 → 补全文本」这条路径；②`ctx.commandUi.register` 的 contribution 在架构上做不到这件事——`dispatch` 一律消费 token 并立即执行 action（`dsh-client-ui-commands/src/client/service.ts:255-278`），pick 没有「只插文本」的出口。
- **修复**（只改 client.js 与 package.json）：①删除两条 `ctx.commandUi.register` 与旧的 `commandNotify` / `runQdrantCommand`（`window.prompt` 取查询的写法一并作废）；②新增自注册 inputTriggers source `qdrantSlashSource(t)`：`trigger: '/'`、`name: 'qdrant'`、`order: -1`（排在宿主 command / skill 之前，使 `/Q` 的默认高亮落在这一行）、`showGroupTitle: false`（宿主 locale 未登记 `qdrant`，否则组名会原样显示）。`candidates` 在 query 为空时返回 `[]`（不干扰默认菜单），命中 `Qdrant` 或 label 子串才返回单条；`onPick` 返回 `{ text: '/Qdrant ' }` 做纯文本补全；`matchEnter` 在无附件且 token 大小写不敏感匹配时返回 claim，`token` 用**用户实际敲的拼写**（machine 用 `argsAfter(draft, claim.token)` 剥参数，规范 token 会让其他大小写写法静默丢参数）。③新增 `runQdrantSearch(t, args)` 返回 `SubmitOutcome`，结果走 composer notice（空参数 / 未配置连接 / 未选集合 / Embedding 未配置 / 无命中 / 前 20 条命中各有文案）。④inject 末项 `'commandUi'` → `'inputTriggers'`，package.json 的 `dsh.client.inject` 移除 `@deepseek-ai/dsh-client-ui-commands`。
- **验证**：`node --check client.js && node --check index.js` 通过；孤儿扫描 `runQdrantCommand|commandNotify|commandUi` 仅剩注释一处；`plugin_manager set_plugin include:qdrant false→true` 两次均 `application: "applied"` 无 warning。端到端待用户在 GUI 刷新（build `20261219-77`）后验收：敲 `/Q` 只出现一条候选、该行高亮变灰、回车补全成 `/Qdrant ` 而非执行，随后输入查询再回车执行搜索。
- **启示**：①**先分清「补全」和「执行」**——用户说「回车没反应」时，可能是想执行，也可能是想补全，两者的实现路径完全不同，猜错方向会多写一遍再推翻；②**框架的注册形态决定了能不能表达某个行为**：contribution 的 pick 只能「消费并执行」，要「只补全」就必须换成自注册 source，先读宿主的 outcome 类型再动手；③**别用别名绕开匹配规则**——用户要的是菜单行为正常，不是多一个能敲的短命令。

### B51 · `/Qdrant` 搜索结果只是 composer notice，没法挑一条引用进上下文（2026-12-20，build 20261220-78）
- **现象**：搜索后前 20 条 `序号. id (score) payload` 拼成一大段纯文本，变成输入框下方的一条通知；没有逐条列表，想拿某条结果继续追问只能手动复制，长 payload 把通知撑得很长，占据输入区。
- **根因**：`runQdrantSearch` 把结果串成带 `text` 的 `SubmitOutcome`，machine 把 text 当一次性 composer notice；通知通道没有可选择项，也没有往草稿写内容的入口——
  想「选一条带进上下文」需要的是输入框里的引用（`inputActions.insertQuote`），而不是通知文本。
- **修复**（只改 client.js 文档另记）：①`runQdrantSearch(t, args, sessionId)` 成功时不再返回 text，把 `{seq, sessionId, name, query, hits: hits.slice(0,20)}` 写进模块级 `slashBubble` store；空命中同样弹空态气泡；错误路径保持 error 文案不变。
  ②新增 `QdrantSearchBubble`，注册到宿主 `conversation.input.overlay`（与宿主斜杠菜单同一个 composer 内绝对定位锚点）：头部集合名、最多 20 行，每行是两行截断的原文摘要 + 编号 + 相似度。
  ③点一行调 `inputActions.insertQuote(quote, summary)`：quote 是完整检索原文（会话提炼集合取 `payload.content`，其他 payload 用 JSON，空内容退到 `#id`）；summary 带「Qdrant 检索结果」标签、集合名与 id、相似度、160 字单行摘要；返回 true 才关气泡，false（只读/提交中）保留。
  ④在气泡外任何操作（点击、按键、滚轮、滚动、窗口失焦、页面隐藏）都 dismiss，气泡内部的滚动与点击不关；事件监听在 effect cleanup 中全部移除。
  ⑤气泡自身用 `position:absolute; bottom:calc(100% + 8px); left:0; width:min(380px,100%); max-height:min(320px,60vh)`，不占主视野；列表自滚动。
- **验证**：`node --check client.js && node --check index.js` 通过；新无头回归 `.tmp/slash-bubble-check.mjs` 17/17 通过（claim submit 成功无 text、空结果、截 20、渲染文本/分数/dialog 标签、跨 session 不渲染、insertQuote 精确参数、JSON/#id 兜底、false 保留、长文 summary 160 字、外部事件关闭/内部事件保留、blur/visibility、六个监听器清理）；旧 `.tmp/rightbar-check.mjs` 44/44 通过。端到端待用户在 GUI 刷新（版本号 build `20261220-78`）后验收：`/Qdrant` 搜索后输入框上方出现气泡，点一条以引用块进入草稿，在气泡外按键/点击/滚动即关闭。
- **启示**：①**「通知」与「可挑选的结果」是两种交互**——通知只负责告知，结果列表要能承载选择并把选择写回草稿；把一堆结果塞进 notice 等于逼用户手动复制。②**弹窗关闭条件要按「任何其他操作」反向枚举**：只挂 click 会漏键盘、滚轮、失焦；只挂 document click 又会误关自己内部的滚动和选择。③**跨 React 边界的桥要带 seq 与归属**：机器侧 submit 拿不到 setter，用模块级 store + 订阅；seq 防旧结果串台，sessionId 防切会话后还在。
- **验收**：2026-12-20 用户在 GUI 实测 `/Qdrant` 搜索 → 结果气泡 → 点选引用进草稿 → 发送通过。

### B52 · 右侧栏内容超出面板高度时没有滚动条，集合详情样例看不全（2026-12-20，build 20261220-79）
- **现象**：右侧栏「Qdrant」页签打开集合详情，内容比面板高时被直接裁剪，右侧不出现滚动条；样例前 10 条只能看到约 5 条，看不到也滚不到。
- **根因**：宿主把页签内容渲染在 `div.tabBody` 里，其 CSS 为 `display:flex; flex-direction:column; height:100%; min-height:0; min-width:0; overflow:hidden`，外层 dockkit `.paneBody` 是 `position:relative; flex:1 1 auto; min-height:0; overflow:auto`。因为 `.tabBody` 是 `height:100%` 加 `overflow:hidden`，插件根节点永远不会在 `.paneBody` 里溢出，宿主也就不出滚动条；而 `QdrantBody` 的根节点是裸的 `h('div', null, …)`，没有高度 / flex / overflow 约束，内容超出后直接被裁掉。
- **修复**（只改 client.js）：`QdrantBody` 三个 return 分支的根节点统一改为 `h('div', { style: scrollRoot }, …)`，`scrollRoot = { flex: '1 1 auto', minHeight: 0, minWidth: 0, overflowY: 'auto', overflowX: 'hidden' }`，让插件根节点自己成为滚动容器；子节点与顺序原样不动（`stamp` 仍在正常流末尾）。根节点挂 `ref`，`selected` 变化（列表 ↔ 详情切换）时把 `scrollTop` 归零——根 div 在两个视图间复用，不归零会从滚到一半的列表进入详情时落在页面中间。**不加 `position: 'relative'`**（`QdrantBody` 根与 `CollectionDetail` 根都不加）：`EmbOnboard` 遮罩是 `position:absolute; inset:0`，以宿主 `.paneBody` 为包含块才能盖住整个面板，一旦根节点变成定位元素，遮罩就只会盖住内容自身的高度。
- **验证**：`node --check client.js` 通过；`.tmp/rightbar-check.mjs` 44/44 通过、`.tmp/slash-bubble-check.mjs` 17/17 通过。端到端待用户在 GUI 刷新（build `20261220-79`）后验收：集合详情内容超高时右侧出现滚动条，样例 10 条可滚到底。
- **启示**：**页签内容的高度由宿主的 `.tabBody` 封顶，插件必须自己成为滚动容器**——`.tabBody` 的 `overflow:hidden` 让宿主外层永远看不到溢出，指望宿主出滚动条是不可能的；反过来给根节点加定位又会改变绝对定位子元素的包含块，改布局前先确认遮罩类元素依赖的是哪一层。
- **验收**：2026-12-20 用户在 GUI 实测通过（build `20261220-79`）。

### B53 · 集合详情样例数据展示潦草：JSON 原文挤一行，转义符裸露（2026-12-20，build 20261220-80）
- **现象**：样例每条是「UUID + JSON.stringify(payload) 截 160 字符」挤一行，`"content":"`、`\n` 等转义符直接露出，正文不可读。
- **根因**：旧渲染直接把 payload 序列化成一行文本，没有按字段结构拆分。
- **修复**（只改 client.js）：样例行改为结构化卡片——①UUID 独占一行（等宽小字、tertiary 色）；②正文取 payload 的 `content`（优先）或 `text` 字段，`whiteSpace: 'pre-wrap'` 真实换行，`-webkit-line-clamp: 3` 截断（悬停 title 看全文）；③其余字段折叠成小标签（`key: value`，最多 6 个，超出显示「另 N 个字段」）。payload 是字符串原样显示；数组按索引出标签；无文本字段显示 `sampleNoText` 文案。zh/en 各加 `sampleNoText`、`sampleMoreFields` 两条文案。
- **审查修掉的坑**：`textOf` 与 `textKey` 的字段优先级必须一致（曾一个先 `text` 一个先 `content`，两字段并存时正文与标签会重复/错位）——统一为 content 优先，与 `hitPayloadText` 一致；`WebkitLineClamp` 在宿主 React（19.3.1）的 unitlessNumbers 集合里，数值 3 不会带 `px`；旧 `summarize` 函数成为孤儿代码，删除。
- **验证**：`node --check client.js` 通过；`.tmp/rightbar-check.mjs` 44/44、`.tmp/slash-bubble-check.mjs` 17/17 通过。2026-12-20 用户在 GUI 实测认可（build `20261220-80`）。
- **启示**：**同一份数据在多处出现时，抽取逻辑只能有一份且优先级一致**——正文取哪个字段、标签排除哪个字段是同一件事的两面，写成两处就必然漂移；新写内联样式用到 `-webkit-` 前缀数值属性时，先确认宿主 React 的 unitless 集合，否则数值会被补 `px` 导致样式静默失效。

### B54 · `/Qdrant` 搜索结果气泡还没选就消失（2026-12-21，build 20261221-90）
- **现象**：用 `/Qdrant` 搜完，结果气泡刚出现，用户还没点选就自己消失了；点输入框、敲字或滚动对话时也很容易误关。
- **根因**：B51 把气泡当成会被任意交互打散的临时菜单，在 document 捕获期挂了 `pointerdown / keydown / wheel / scroll`，又在 window 挂了 `blur`、document 挂了 `visibilitychange`：输入框里任意一次按键、点击别处、滚动对话，甚至布局变化或流式消息触发的 scroll，都会把它关掉；同时没有可见的关闭入口。气泡是用户要逐条阅读和挑选的结果列表，非模态面板不该按"任何其他操作"一律关闭。
- **修复**（只改 client.js）：①关闭条件收敛为显式动作——右上角 ×、Esc、点选一条、发起新的 `/Qdrant` 搜索、离开当前会话卸载 composer；移除上述六个全局监听，只保留 Escape。②新增 `qdrantBubbleClose` 文案与 `.dshq-bubble-close` 按钮（复用主题 token，`onPointerDown preventDefault` 保 composer 焦点）。③`runQdrantSearch` 在参数校验通过、真正发请求前递增 `slashSearchSeq` 并清掉旧气泡；结果和错误返回前都检查代次，晚到的旧搜索不再覆盖新搜索、也不会复活旧结果。`BUILD=20261221-90`。
- **验证**：`node --check client.js && node --check index.js`、`git diff --check` 通过；`.tmp/slash-bubble-check.mjs` 19/19、`.tmp/rightbar-check.mjs` 44/44 通过（新增：外部点击/打字/滚轮/滚动/失焦/页面隐藏均不关闭、Esc 关闭、× 关闭、监听器清理、新搜索立即清旧气泡、旧请求晚到不覆盖新结果）。
- **启示**：非模态结果面板的关闭条件要用"用户明确结束"来定义（显式关闭 + 被新动作替代 + 离开容器），不要用"除气泡内部外的任何事件"来反向枚举——事件挂得越广，误关越多；异步结果必须有请求代次，新搜索发起即让旧请求失效。

### B55 · `/Qdrant` 以独立分组挂在 `/` 菜单顶端，不在「指令」清单里（2026-12-21，build 20261221-92）
- **现象**：在输入框敲 `/`，Qdrant 单独占一行出现在菜单最上端，和下面「添加」「指令」两个分组并列；用户希望它和 `acp` 等其他插件命令一样，出现在默认菜单的「指令」清单里。
- **根因**：B50 为挡住「补全」这个行为，把命令改成了 inputTriggers 自注册 source；宿主把每个 source 渲染成一个独立分组，我们的 source 没有 section 归属，所以只能是顶端的独立分组。默认菜单里的「指令」分段其实由 commandUi 的 `sectionRows` 生成，只有注册为 commandUi contribution 的命令才会并进「添加 / 指令」两个清单。
- **修复**（只改 client.js 与 package.json）：①新增 `qdrantCommandContribution` 注册到 commandUi：`name: 'Qdrant'`、`description`、`icon: QdrantIcon`、`available`，action 只负责把 `/Qdrant ` 补回输入框；它不带 label，避免菜单同时显示别名（显示为 `Qdrant`）。②inputTriggers source 的 `candidates` 改为恒空、`onPick` 删除，只保留 `matchEnter` 处理 `/Qdrant <查询>` 的执行；避免同一条命令既在「指令」里又在独立分组里出现两次。③commandUi 的 action 只收到 session，补全所需的 `inputActions` 只存在于 composer overlay：`QdrantSearchBubble` 在挂载时把 `inputActions.captureInsertion()` / `insertText('/Qdrant ', span)` 注册进 `slashCompleters`（按 sessionId），action 调用它的 completer 在消费 token 后的光标处插入；没有 overlay 时退回 `conversation.input.for(scope).setDraft('/Qdrant ' + ...)`。④apply 的 inject 增加 `'commandUi'`，package.json 的 `dsh.client.inject` 加回 `@deepseek-ai/dsh-client-ui-commands`；`BUILD=20261221-92`。
- **验证**：`node --check client.js && node --check index.js` 通过；`.tmp/slash-bubble-check.mjs` 22/22（含 commandUi contribution 形状、token 消费位置的 span 插入、未知 session 不写入、commandUi 注册与包依赖声明）、`.tmp/rightbar-check.mjs` 44/44 通过；`plugin_manager` 对 `include:qdrant` 先禁后启均 `application: "applied"`，fiberPhase `active`。端到端待 GUI 刷新后验收。
- **启示**：菜单「在哪里显示」和「回车怎么处理」是两个不同的注册面——行归 commandUi 才能拿到宿主的分组与同列位置，执行带参数的命令仍要 inputTriggers 的 claim；为了让一行补全，曾把整条命令从 commandUi 搬走，代价就是它失去了正式清单的位置。补全 token 的位置不能靠「重写整份草稿」，应在 token 被消费后捕获光标并用带 draftRev 的 `insertText` 写入。

### B56 · `/Qdrant` 排在无图标三方指令之后，带图标的指令被拆开（2026-12-21，build 20261221-93）
- **现象**：Qdrant 已进入默认菜单的「指令」清单，但排在最末尾，位于 `acp`、`acp-cache`、`timeline`、`find-plugin`、`mnemon` 等无图标命令之后；官方带图标的权限、模型、下载日志和 Qdrant 被无图标命令隔开。
- **根因**：`commandUi` 空查询走 `sectionRows`，顺序固定为「官方命名行 → 其余主机命令 → commandUi contribution」。`model` 是带官方图标的客户端贡献，`acp` 等是主机命令，Qdrant 是最后注册的客户端贡献；`CommandContribution` 没有 `order` 字段，因此按常规注册无法越过这些主机命令。
- **修复**（只改 client.js）：新增 `pinQdrantAfterIcons(inputTriggers)`，在 `inputTriggers.live.sources` 中找到 `/` 的 `command` source 并包装其 `candidates`：仅当 `req.query === ''` 时，把返回数组中的 `Qdrant` 行移到它之前最后一个带 `icon` 的行之后（排除 Qdrant 自己的图标）；返回新数组、不改原数组，非空查询原样返回。disposer 恢复原方法，私有结构缺失或异常时保持宿主默认顺序。apply 增加一个 effect 注册该包装。`BUILD=20261221-93`。
- **验证**：`node --check client.js && node --check index.js`、`git diff --check` 通过；`.tmp/slash-bubble-check.mjs` 23/23（新增排序、非空查询不变、原数组不变、dispose 恢复、服务缺失兜底）、`.tmp/rightbar-check.mjs` 44/44 通过；`plugin_manager` 对 `include:qdrant` 先禁后启均 `application: "applied"`，fiberPhase `active`；端到端待 GUI 刷新后确认。
- **启示**：当宿主菜单顺序由内部生成逻辑决定、注册 API 又没有排序入口时，可在受控边界内包装其返回数组；菜单高亮与键盘导航读取同一数组，因此单点重排就能保证视觉与操作顺序一致。涉及宿主私有服务的适配层必须有结构守卫、异常兜底和可恢复的 disposer，升级后最差退回默认顺序。
