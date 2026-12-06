# BUGLIST.md — 已修复 bug 台账

> 本文件记录 dsh-qdrant 开发至今**所有明确修复成功**的 bug：现象、根因、修复方法、经验启发。
> 用法：①改动某块代码前先扫一遍相关条目，别把修过的坑再踩一遍；②修完新 bug **立即补录**（格式照旧，编号顺延）；③条目是历史记录，不是待办——开放问题不写在这里。
> 同类问题（AGENTS.md 第五节「已知坑」）是流程性规则；本文件是具体案例复盘，两者互为索引。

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
- **修复**（流程，写进 AGENTS.md 第五节）：①小改动想好完整代码一次写入；②连续多处改动先 `set_plugin include:qdrant false` 再改，改完 `node --check` 再 true；③绝不在用户拉取数据时重载。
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
