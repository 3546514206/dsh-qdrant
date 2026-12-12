/**
 * Host half of the @setsunayang/dsh-qdrant bundle: the session-extract remote
 * service (openspec change: nebula-session-extract / shared task-4).
 *
 * namespace: 'qdrantExtract'
 * remote methods (all positional string params, plain multiline string returns):
 *   ping()                             -> 'pong'
 *   route(sessionId)                   -> '<provider>/<model>' the next extraction would use
 *   summarize(sessionId, text)         -> one point per line, no line-count cap
 *   mergePoints(sessionId, candidates) -> one point per line, no line-count cap
 *
 * The two data methods take a trailing `signal` parameter, which the Gateway
 * injects as the cancellation signal (it is not a business argument, so the
 * wire payload still carries exactly { sessionId, text } /
 * { sessionId, candidates }).
 *
 * ZERO-IMPORT DESIGN -- why there is no `import` statement in this file:
 * The plugin checkout is a plain directory linked into the DSH profile. Node's
 * ESM resolver follows the module's realpath and walks node_modules upward
 * from it, which reaches no @deepseek-ai package (official plugins live inside
 * the app asar's own node_modules; the profile node_modules does not contain
 * @deepseek-ai either). Everything this service needs is therefore hand-rolled
 * from tiny, evidence-verified contracts:
 *
 *   - cordis Service base           (cordis/src/service.ts:42-59):
 *       ctx / name / { associate, property: 'ctx' } tracker under the global
 *       registry symbol Symbol.for('cordis.tracker') / ctx.reflect.provide().
 *   - typert remote binding         (dsh-typert-protocol/src/index.ts:236-247):
 *       root 'invocation' accessor (:272-275) + frozen
 *       { service, serviceKey, namespace } object on `this.typertRemote`.
 *   - prototype Remote-method marker (same file :446-476): a configurable own
 *       property under the '@deepseek-ai/dsh-typert-protocol/remote-methods'
 *       key, frozen { version: 1, methods: [...] } with one frozen
 *       { method, invocation: { kind: 'direct' } } entry per endpoint.
 *   - cross-runtime coordination symbols are global-registry symbols
 *       (cordis/src/utils.ts:50-77), so plain JS objects satisfy the Gateway's
 *       source-mode discovery (dsh-api-gateway/src/index.ts:891-917) exactly
 *       like an official TypertRemoteService subclass.
 *
 * Model routing follows the active conversation, strongest source first: the
 * live Agent's own `model.current()` (the object the picker writes through, so
 * a switch counts immediately), then the durable `modelSelection` session
 * projection, then the last logged `request/header` event
 * (dsh-session/src/index.ts:1000-1016; capture pattern from
 * dsh-session-title/src/index.ts:470-471, the resolveRoute fallback of
 * dsh-session-title-llm/src/index.ts:184-195).
 *
 * Evidence: BUGLIST.md entry B39 (inject visibility, proved on the real cordis
 * runtime) and AGENTS.md section "五之二" (the host-half contract). `.tmp/` is
 * gitignored scratch space and is not part of the deliverable.
 */

// Global-registry coordination symbol; mirrors cordis/src/utils.ts (all cordis
// symbols are Symbol.for, shared across module instances).
const SYMBOL_TRACKER = Symbol.for('cordis.tracker')
// Prototype marker key; mirrors dsh-typert-protocol/src/index.ts:224.
const REMOTE_METHOD_DESCRIPTOR = '@deepseek-ai/dsh-typert-protocol/remote-methods'

const SERVICE_KEY = 'qdrantExtract'
const NAMESPACE = 'qdrantExtract'

/** End-to-end deadline for one auxiliary LLM call (session-title-llm precedent). */
const CALL_TIMEOUT_MS = 60_000
/**
 * Transport budget for one auxiliary call, NOT a content cap. How many points
 * come back is decided by the conversation itself; this only bounds what a
 * single response can carry, and a long session is chunked by the client
 * (which then calls mergePoints on the collected candidates).
 */
const MAX_OUTPUT_TOKENS = 8192
/**
 * Hard input guard, independent of the client-side 48 000-char chunking.
 * Counted in UTF-8 bytes like the official guard
 * (dsh-session-title-llm/src/index.ts:247-250 uses Buffer.byteLength): one
 * 48 000-char Chinese chunk is ~144 KB, so 200 KB leaves headroom while still
 * rejecting pathological input before it reaches the model.
 */
const MAX_INPUT_BYTES = 200_000

/** Client-visible error when no model route can be captured from the session. */
const NO_ROUTE_MESSAGE = '会话没有可用的模型路由，请在对话中先发一条消息再提取'

const SUMMARIZE_SYSTEM =
  '你是会话要点提炼器。从给定的对话片段中提取值得长期记住的信息要点。规则：' +
  '每行一条，条数不设上限：对话里实际有多少值得长期记住的独立要点就写多少；' +
  '不要为凑数编造，也不要把不同主题合并成一条；每条必须脱离上下文可独立理解；' +
  '不要编号，不要 markdown 列表符号，不要解释，不要多余空行；只输出要点本身。' +
  '输出语言必须与待提炼对话本身的语言一致（本提示词的语言不代表对话的语言）。'

const MERGE_SYSTEM =
  '你是会话要点合并器。下面给你多组候选要点，它们可能来自同一对话的不同片段，彼此可能重复。' +
  '把所有候选要点合并去重：语义相同的要点只保留一条措辞最好的。规则：' +
  '每行一条，条数不设上限：候选里实际有多少独立要点就保留多少；' +
  '不要丢失任何独立要点，也不要把不同主题合并成一条；' +
  '不要编号，不要 markdown 列表符号，不要解释，不要多余空行；只输出要点本身。' +
  '输出语言与候选要点本身的语言保持一致。'

/**
 * Validate a wire argument that must be a non-empty string. The Gateway's
 * exact-argument assertion tolerates missing `src-json` parameters, so every
 * remote method must defend its own contract here.
 */
function requireText(name, value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw remoteError(`${name} 必须是非空字符串`, 'qdrant-extract/bad-argument')
  }
  return value
}

/**
 * Build an error the Gateway can carry to the client with a stable code.
 * The Gateway's rpcFailure (dsh-api-gateway/src/index.ts:1516-1529) only
 * forwards `error.code` when the error looks like a DSH RemoteError
 * (dsh-typert-protocol/src/remote-error.ts:40-48), which requires the
 * `isDSHRemoteError` flag.
 */
function remoteError(message, code, details) {
  const error = new Error(message)
  error.isDSHRemoteError = true
  error.code = code
  // `details` is NOT optional on the wire even though remoteErrorOf() ignores it
  // here. The Gateway forwards the field verbatim
  // (dsh-api-gateway/src/index.ts:1519 `details: remote.details`), JSON drops an
  // undefined value, and the client then rejects the envelope as malformed:
  // `connection: invalid server-response failure`
  // (dsh-client-connection/src/client/rpc.ts:159-162 requires isRecord(details)).
  // Without this every coded failure would arrive as an English TypeError
  // instead of its message. Must be a plain object, never null/undefined/array.
  error.details = details !== null && typeof details === 'object' && !Array.isArray(details)
    ? details
    : {}
  return error
}

/**
 * Structural probe for an already-coded RemoteError, mirroring
 * dsh-typert-protocol/src/remote-error.ts:40-48 (marker + string code, no
 * instanceof so a class copy in another realm still matches). Used to rethrow
 * a coded error untouched instead of re-wrapping it.
 */
function remoteErrorOf(value) {
  return typeof value === 'object' && value !== null
    && value.isDSHRemoteError === true
    && typeof value.code === 'string'
    ? value
    : undefined
}

/** Fresh message id; global `crypto.randomUUID` needs Node 19+. */
function randomMessageId() {
  const uuid = globalThis.crypto?.randomUUID
  if (typeof uuid === 'function') return uuid.call(globalThis.crypto)
  return `qdrant-${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 10)}`
}

/**
 * Deadline for one auxiliary LLM call. Mirrors the official helper
 * (dsh-timeout/src/index.ts:99-121 `deadline`): the timer aborts with an
 * error carrying a stable code, the caller's signal is merged in, and the
 * timer is always released. `AbortSignal.timeout` is deliberately not used:
 * it cannot merge a caller signal, and its DOMException carries no code.
 */
function deadline(timeoutMs, code) {
  const controller = new AbortController()
  const timer = setTimeout(() => {
    // The reason is internal only: `generatePoints` converts an aborted signal
    // into a `remoteError` with a user-facing message, so the code stays a
    // structured field instead of leaking into the text the user reads.
    const error = new Error(`deadline exceeded after ${timeoutMs}ms`)
    error.code = code
    controller.abort(error)
  }, timeoutMs)
  return {
    signal: controller.signal,
    dispose() { clearTimeout(timer) },
  }
}

/**
 * Capture the model route of the active conversation, or throw the
 * client-visible NO_ROUTE_MESSAGE error.
 *
 * Three sources, strongest first. A user who switches the model in the picker
 * and sends nothing creates a state the request log cannot describe:
 * `request/header` only records models that actually SENT a request
 * (dsh-agent-loop/src/agent.ts:681-697 appends it once per epoch and skips it
 * while the header is unchanged), so `requestHeader()` still points at the
 * PREVIOUS route. `model/selection` is log-only (dsh-agent/src/types.ts:121)
 * and never reaches that fold. Hence:
 *
 *   1. the live Agent's own selection -- `ctx.agents.get(id).model.current()`.
 *      This is the same object the picker writes through
 *      (`agent.model.select()` in dsh-api-session-controller/src/commands.ts:179,
 *      read back as `pending ?? lastUsed` in
 *      dsh-agent/src/model-selection.ts:117-120), so it is correct the instant
 *      the dropdown changes, with no log or projection round-trip;
 *   2. the `modelSelection` session projection, which is the durable copy of
 *      the same fact and still answers after the Agent was released;
 *   3. `requestHeader()`, the last route that actually served a request.
 *
 * @returns `{ provider, model, reasoningEffort? }`.
 */
function resolveSessionRoute(ctx, sessionId) {
  const session = ctx.sessions.get(sessionId)
  if (session === undefined) throw remoteError(NO_ROUTE_MESSAGE, 'qdrant-extract/no-route')
  const live = readLiveAgentRoute(ctx, sessionId, session)
  if (live !== null) return live
  const selected = readSelectedRoute(ctx, session)
  if (selected !== null) return selected
  // Fallback for a session that never recorded a selection (fresh, or a log
  // predating the projection): the last request header is still the best
  // available answer, and it is exactly what this function used to return.
  const header = session.requestHeader()
  const config = header?.config
  if (config === null || typeof config !== 'object'
    || typeof config.provider !== 'string' || config.provider.length === 0
    || typeof config.model !== 'string' || config.model.length === 0) {
    throw remoteError(NO_ROUTE_MESSAGE, 'qdrant-extract/no-route')
  }
  return { provider: config.provider, model: config.model }
}

/**
 * Read the model the LIVE Agent for this session would use for its next step.
 *
 * `agent.model.current()` is the exact reader the agent loop itself uses to
 * begin step preparation (dsh-agent/src/model-selection.ts:105-110): it
 * returns `pending ?? lastUsed` from the session projection and falls back to
 * the Agent's live options. The picker writes through the same object
 * (`agent.model.select()`), so this answer is correct the moment the dropdown
 * changes -- no request has to be sent first.
 *
 * This is the strongest source and the one the user actually means by "the
 * model I just switched to". It still cannot answer for a session whose Agent
 * was released (switching conversations detaches them), which is why the
 * projection read below exists as the durable second source.
 *
 * Reached through `ctx.reflect.get` for the same reason as the projection:
 * adding 'agents' to `static inject` would make the whole host half dormant on
 * any embedder without the agent plugin, and a degraded extraction is better
 * than a plugin that never activates.
 *
 * @returns `{ provider, model, reasoningEffort? }` or null when unreadable.
 */
function readLiveAgentRoute(ctx, sessionId, session) {
  let agents
  try {
    agents = ctx.reflect.get('agents')
  } catch (ignored) {
    return null
  }
  if (agents === null || typeof agents !== 'object') return null
  if (typeof agents.get !== 'function') return null
  let agent
  try {
    agent = agents.get(sessionId)
  } catch (ignored) {
    return null
  }
  if (agent === null || typeof agent !== 'object') return null
  // Guard against a registry that answers with a different session's agent.
  const owned = agent.session
  if (owned !== undefined && owned !== session && owned?.id !== sessionId) return null
  const model = agent.model
  if (model === null || typeof model !== 'object' || typeof model.current !== 'function') return null
  let pick
  try {
    pick = model.current()
  } catch (ignored) {
    return null
  }
  return toRoute(pick)
}

/**
 * Validate one `{ provider, model }` pick and narrow it to a route.
 * @returns `{ provider, model, reasoningEffort? }` or null when incomplete.
 */
function toRoute(pick) {
  if (pick === null || typeof pick !== 'object') return null
  if (typeof pick.provider !== 'string' || pick.provider.length === 0) return null
  if (typeof pick.model !== 'string' || pick.model.length === 0) return null
  const route = { provider: pick.provider, model: pick.model }
  // Reasoning effort is part of the selection but not of the route identity:
  // carry it through when present so an explicit choice is honoured instead of
  // silently falling back to the adapter default.
  if (typeof pick.reasoningEffort === 'string' && pick.reasoningEffort.length > 0) {
    route.reasoningEffort = pick.reasoningEffort
  }
  return route
}

/**
 * Read the model the user currently has SELECTED for a session.
 *
 * Source of truth: the `modelSelection` session projection
 * (dsh-agent/src/model-selection.ts:72-90, stateVersion 3, registered by
 * dsh-agent-loop/src/index.ts:333). Its wire view is
 * `{ lastUsed, next }` where `next = pending ?? lastUsed` -- `pending` being a
 * selection appended by the picker but not yet consumed by a request, which is
 * precisely the "I just switched models" case.
 *
 * Reached through `ctx.reflect.get` rather than `ctx.sessionProjections` so the
 * service does NOT have to join `static inject`: every inject entry is an
 * activation gate for the whole host half, and this feature must keep working
 * on an embedder that ships without the projection runtime. Absent service,
 * unregistered key, older projection version or a throwing read all degrade to
 * `null`, and the caller falls back to the request header.
 *
 * @returns `{ provider, model }` when a complete selection is readable, else null.
 */
function readSelectedRoute(ctx, session) {
  let projections
  try {
    // `reflect.get` is the documented no-inject read (cordis/src/reflect.ts:240-249)
    // and returns undefined unless the providing fiber is active.
    projections = ctx.reflect.get('sessionProjections')
  } catch (ignored) {
    return null
  }
  if (projections === null || typeof projections !== 'object') return null
  if (typeof projections.snapshot !== 'function') return null
  let snapshot
  try {
    // Passing the key list keeps the read to one unit; `snapshot` is synchronous
    // and folds only what it is asked for (dsh-session-projection/src/index.ts:514-528).
    snapshot = projections.snapshot(session, ['modelSelection'])
  } catch (ignored) {
    return null
  }
  const values = snapshot?.values
  if (values === null || typeof values !== 'object') return null
  const view = values.modelSelection
  if (view === null || typeof view !== 'object') return null
  const pick = view.next ?? view.lastUsed
  return toRoute(pick)
}

/**
 * Classify the terminal finish reason of the assembled stream. Mirrors
 * dsh-session-title-llm/src/index.ts:204-219 (terminalFinish) with one relaxed
 * case: `max-tokens` is accepted because the complete lines before the cut are
 * still usable (generatePoints drops the half-written tail line), while
 * first-prompt title extraction needs a complete title.
 */
function assertTerminalFinish(finish) {
  if (finish === undefined) throw remoteError('模型响应缺少结束帧', 'qdrant-extract/model-failed')
  if (finish.kind === 'stop' || finish.kind === 'max-tokens') return
  if (finish.kind === 'tool-calls') throw remoteError('模型返回了意外的工具调用', 'qdrant-extract/model-failed')
  if (finish.kind === 'error' || finish.kind === 'aborted') {
    const failure = finish.failure ?? {}
    throw remoteError(
      failure.message ?? '模型调用失败',
      'qdrant-extract/model-failed',
    )
  }
  throw remoteError(`未知的模型结束原因 ${String(finish.kind)}`, 'qdrant-extract/model-failed')
}

/**
 * Turn raw model output into clean point lines: trim, strip leading list
 * markers (models occasionally add them despite the prompt), drop empties and
 * whitespace-insensitive duplicates.
 *
 * There is deliberately NO line-count cap here: the number of points is
 * whatever the conversation actually contains, never a fixed ceiling.
 *
 * The marker stripper covers what models actually emit in the wild: `-`, `*`,
 * `•`, `1.`, `1)`, `1、`, `(1)`, `1．`, `**1.**` and the circled digits `①`-`⑳`.
 * A leading decimal number is NOT a marker (`1.5 倍` keeps its `1`), and the
 * strip is single-shot so a point that legitimately starts with `*` survives.
 */
function normalizeLlmLines(output) {
  const seen = new Set()
  const lines = []
  for (const raw of output.split(/\r?\n/)) {
    const line = stripListMarker(raw.trim())
    if (line.length === 0) continue
    const key = line.toLowerCase().replace(/\s+/g, '')
    if (seen.has(key)) continue
    seen.add(key)
    lines.push(line)
  }
  return lines
}

/**
 * Strip ONE leading list marker and the surrounding markdown emphasis.
 * Deliberately conservative: `1.5 倍` and `*emphasised*` keep their first
 * character, because a wrong strip silently corrupts the point text (and the
 * UUIDv5 id derived from it).
 */
function stripListMarker(text) {
  let line = text
  // `**1.** foo` / `**- foo**` -> unwrap the bold first, then the marker.
  const bold = /^\*\*(.+)\*\*$/.exec(line)
  if (bold !== null) line = bold[1].trim()
  const circled = /^([①-⑳])\s*/.exec(line)
  if (circled !== null) return line.slice(circled[0].length).trim()
  // Bullet markers want a following space; numeric ones may end with `.`
  // directly before text only when a space follows (so `1.5` stays intact).
  // The CJK separators `、` and `．` carry the list meaning themselves, so
  // they must be stripped even without a space (`1、要点`); a bare `.` never
  // is, which is what keeps decimals whole.
  const bullet = /^[-*•·]\s+/.exec(line)
  if (bullet !== null) return line.slice(bullet[0].length).trim()
  const numbered = /^(?:\d{1,3}\s*[、．]|\d{1,3}[.]\s+|\d{1,3}\)\s*|\(\d{1,3}\)\s*|\d{1,3}\s+)/.exec(line)
  if (numbered !== null) return line.slice(numbered[0].length).trim()
  return line.trim()
}

/**
 * Hand-rolled cordis Service base + typert remote binding. Zero imports: the
 * service registers itself under 'qdrantExtract' and is discovered by the
 * Gateway's source-mode fallback through `this.typertRemote` and the
 * prototype marker below. Same construction-time behavior as the official
 * `class X extends TypertRemoteService` (cordis/src/service.ts:42-59 +
 * dsh-typert-protocol/src/index.ts:260-266, :272-275).
 */
export default class QdrantExtractService {
  /**
   * Required Host services.
   *
   * Cordis only resolves `ctx.<name>` for names declared in `inject`. The
   * reflect get-trap throws `cannot get property "<name>" without inject`
   * otherwise -- proved on the real cordis runtime: a fiber without this
   * declaration could not read `ctx.llm` or `ctx.sessions` at all, neither
   * at construction time nor later at call time.
   *
   * Declaring them also makes the fiber wait until the LLM runtime
   * (`ctx.llm`, dsh-llm/src/index.ts:378) and the session store
   * (`ctx.sessions`, dsh-session/src/index.ts:1172) actually exist -- and it
   * doubles as the activation gate: if either service is missing this fiber
   * never becomes ACTIVE, so the whole host half stays dormant and the client
   * gets `gateway/invocation-unavailable` rather than a hang.
   */
  static inject = ['llm', 'sessions']

  constructor(ctx, config) {
    this.ctx = ctx
    this.name = SERVICE_KEY
    /**
     * Non-null when the hand-rolled assembly below failed. The whole bundle
     * shares this entry module, so a throw here would take down the sidebar,
     * the nebula view and the settings page -- not just session extraction.
     * Failures are therefore contained: the plugin loads normally, the remote
     * service simply stays unregistered, and every endpoint reports the real
     * reason instead of hitting an undefined call site on the client.
     */
    this.assemblyError = null
    try {
      // --- cordis Service base (service.ts:42-59) ---
      Object.defineProperty(this, SYMBOL_TRACKER, {
        writable: true,
        enumerable: false,
        value: { associate: SERVICE_KEY, property: 'ctx' },
      })
      // --- typert remote binding (dsh-typert-protocol/src/index.ts:236-247) ---
      // Root 'invocation' accessor, verbatim semantics of :272-275: the first
      // Remote service in a tree makes ctx.invocation read as undefined outside
      // a Remote call instead of the reflect "cannot get property" error.
      if (!Object.hasOwn(ctx.root.reflect.props, 'invocation')) {
        ctx.root.accessor('invocation', { get: () => undefined })
      }
      this.typertRemote = Object.freeze({
        service: this,
        serviceKey: SERVICE_KEY,
        namespace: NAMESPACE,
      })
      // Register last: if anything above throws, the service must not be left
      // in the store half-registered. The Gateway only discovers services
      // whose `typertRemote.namespace` is a string, so a half-registered
      // service would be invisible and the client would only see a generic
      // "no active Remote method exports this endpoint".
      ctx.reflect.provide(SERVICE_KEY, this)
    } catch (error) {
      this.assemblyError = error
      // A degraded feature, not a broken plugin: the host log should not imply
      // otherwise. Use the host logger when available so the failure lands in
      // the structured log instead of stdout. Reading `ctx.logger` is itself
      // guarded: cordis' reflect get-trap throws for names that are not
      // injectable here, and that throw must not replace the real cause.
      let logger = null
      try {
        logger = ctx.logger
      } catch (ignored) {
        logger = null
      }
      if (logger && typeof logger.warn === 'function') {
        logger.warn('[dsh-qdrant] qdrantExtract service assembly failed:', error)
      } else {
        console.warn('[dsh-qdrant] qdrantExtract service assembly failed:', error)
      }
    }
  }

  /** Throw the recorded assembly failure, or return normally when healthy. */
  requireAssembly() {
    if (this.assemblyError !== null) {
      throw remoteError(
        `会话提炼服务装配失败（${this.assemblyError.message}）`,
        'qdrant-extract/unavailable',
      )
    }
  }

  /** Assembly self-check endpoint: zero params, returns 'pong'. */
  async ping() {
    this.requireAssembly()
    return 'pong'
  }

  /**
   * Report the model route that extraction would use right now, as
   * `'<provider>/<model>'`, without calling the model.
   *
   * This exists so the user can SEE which model the next extraction will use
   * and confirm a switch took effect before spending a round-trip (and,
   * on a metered provider, money). The dialog shows it; nothing else reads it.
   *
   * @param sessionId - active conversation id.
   * @returns provider and model joined by '/'.
   */
  async route(sessionId) {
    this.requireAssembly()
    requireText('sessionId', sessionId)
    const route = resolveSessionRoute(this.ctx, sessionId)
    return route.provider + '/' + route.model
  }

  /**
   * Extract long-term-worthy points from one conversation chunk.
   *
   * `signal` must stay the LAST parameter: the Gateway only injects the
   * cancellation signal when the parsed parameter list ends with it
   * (dsh-api-gateway/src/index.ts:926-938); a `signal` in any other position
   * is rejected as `gateway/signature-invalid`. When present it is not a
   * business argument, so the wire payload still carries exactly
   * `{ sessionId, text }`.
   *
   * @param sessionId - active conversation id (follows the client's session).
   * @param text - conversation chunk (client chunks at 48 000 characters).
   * @param signal - Gateway-injected cancellation signal (optional).
   * @returns plain multiline string, one point per line, as many as the chunk yields.
   */
  async summarize(sessionId, text, signal) {
    this.requireAssembly()
    requireText('sessionId', sessionId)
    const input = requireText('text', text)
    const lines = normalizeLlmLines(
      await this.generatePoints(sessionId, SUMMARIZE_SYSTEM, input, signal),
    )
    if (lines.length === 0) throw remoteError('模型没有返回有效要点', 'qdrant-extract/empty-output')
    return lines.join('\n')
  }

  /**
   * Merge deduplicated point candidates from all chunks of one session.
   *
   * `signal` must stay the LAST parameter -- see `summarize` for the reason.
   *
   * @param sessionId - active conversation id.
   * @param candidates - candidate points joined with '\n'.
   * @param signal - Gateway-injected cancellation signal (optional).
   * @returns plain multiline string, one point per line, as many as survive the merge.
   */
  async mergePoints(sessionId, candidates, signal) {
    this.requireAssembly()
    requireText('sessionId', sessionId)
    const input = requireText('candidates', candidates)
    const lines = normalizeLlmLines(
      await this.generatePoints(sessionId, MERGE_SYSTEM, input, signal),
    )
    if (lines.length === 0) throw remoteError('模型没有返回有效要点', 'qdrant-extract/empty-output')
    return lines.join('\n')
  }

  /**
   * One auxiliary LLM call, mirroring
   * dsh-session-title-llm/src/index.ts:236-291 (executeSessionTitleLlm):
   * route from the session's captured header, 60 s deadline, prepared call
   * with a frozen options object carrying `...call.config`, and text-only
   * stream assembly over text-delta chunks.
   *
   * Every failure leaves this method as a `remoteError` with a stable code:
   * the Gateway forwards `error.code` only for a DSH RemoteError, and anything
   * else reaches the user as `gateway/internal` -- a code that explains
   * nothing about what to do next.
   */
  async generatePoints(sessionId, system, input, callerSignal) {
    const bytes = Buffer.byteLength(input, 'utf8')
    if (bytes > MAX_INPUT_BYTES) {
      throw remoteError(`输入超过 ${MAX_INPUT_BYTES} 字节上限`, 'qdrant-extract/too-long')
    }
    const route = resolveSessionRoute(this.ctx, sessionId)
    const dl = deadline(CALL_TIMEOUT_MS, 'qdrant-extract/call-timeout')
    // Only a real AbortSignal can be merged: AbortSignal.any throws a
    // TypeError for anything else (a cross-realm wrapper, a cancel token),
    // which would escape as gateway/internal.
    const caller = callerSignal !== null
      && typeof callerSignal === 'object'
      && typeof callerSignal.addEventListener === 'function'
      ? callerSignal
      : undefined
    try {
      // The Gateway-injected cancellation signal and our own deadline are
      // merged, so closing the client side aborts the model call instead of
      // leaving it to burn the full timeout.
      const signal = caller !== undefined
        ? AbortSignal.any([caller, dl.signal])
        : dl.signal
      const call = await this.ctx.llm.prepareCall(
        {
          provider: route.provider,
          model: route.model,
          // Honour an explicit reasoning effort from the user's selection;
          // omitted means "adapter default", never inherited from the last
          // request (dsh-agent/src/model-selection.ts:57-60 makes the same
          // distinction when it folds a request header).
          ...route.reasoningEffort === undefined ? {} : { reasoningEffort: route.reasoningEffort },
          maxTokens: MAX_OUTPUT_TOKENS,
        },
        signal,
      )
      const options = Object.freeze({
        ...call.config,
        // Hand-rolled createUserMessage equivalent
        // (dsh-llm/src/message.ts:246-256): frozen user message with a fresh id.
        // `crypto.randomUUID` is a Node 19+ global; the fallback keeps the call
        // alive on an older embedder instead of failing with a ReferenceError.
        messages: [{
          role: 'user',
          id: randomMessageId(),
          content: [{ type: 'text', text: input }],
          // MessageSource kinds are a merge-extensible sum type whose own docs
          // say unknown kinds fall through consumer-side
          // (dsh-llm/src/message.ts:103-115), so a producer-owned kind is the
          // supported shape rather than a hack.
          source: { kind: 'qdrant-session-extract' },
        }],
        system,
        sessionId,
        // No `purpose`: the official purpose map
        // (dsh-llm/src/types.ts:554-558) only declares 'session-title', and an
        // undeclared custom string would be forwarded to the provider as
        // transport metadata (dsh-llm-deepseek/src/adapter.ts:124-125).
        signal,
      })
      let text = ''
      let finish
      for await (const chunk of call.stream(options)) {
        signal.throwIfAborted()
        if (chunk.type === 'text-delta') text += chunk.text
        else if (chunk.type === 'finish') finish = chunk.reason
      }
      signal.throwIfAborted()
      assertTerminalFinish(finish)
      // A max-tokens stop usually cuts the stream mid-sentence, so the last
      // line is a half-written point: drop it rather than store a truncated
      // thought. If the text already ends on a newline every line is complete,
      // so nothing is dropped. Every complete line before the cut is kept.
      if (finish.kind === 'max-tokens' && !/\n\s*$/.test(text)) {
        const body = text.replace(/\s+$/, '')
        const cut = body.lastIndexOf('\n')
        return cut === -1 ? '' : body.slice(0, cut)
      }
      return text
    } catch (error) {
      // Everything that can go wrong here -- our deadline, the caller closing
      // the panel, a provider 401 / rate limit / dropped socket -- must leave
      // as a coded RemoteError, otherwise the Gateway replaces it with
      // `gateway/internal` and the user learns nothing (index.js contract in
      // AGENTS.md 五之二, proved by BUGLIST B39-class experiments).
      if (remoteErrorOf(error) !== undefined) throw error
      if (dl.signal.aborted) {
        throw remoteError(`模型调用超时（${Math.round(CALL_TIMEOUT_MS / 1000)} 秒）`, 'qdrant-extract/call-timeout')
      }
      if (caller !== undefined && caller.aborted) {
        throw remoteError('已取消', 'qdrant-extract/cancelled')
      }
      const message = error instanceof Error ? error.message : String(error)
      throw remoteError(message === '' ? '模型调用失败' : message, 'qdrant-extract/model-failed')
    } finally {
      dl.dispose()
    }
  }
}

// Prototype Remote-method marker; verbatim shape of
// dsh-typert-protocol/src/index.ts:469-475 (mark): configurable own property,
// frozen { version: 1, methods: [...] }, one frozen entry per endpoint with
// { method, invocation: { kind: 'direct' } }. `method` equals the JS method
// name (no exportName), matching the plain-JS method declarations above.
Object.defineProperty(QdrantExtractService.prototype, REMOTE_METHOD_DESCRIPTOR, {
  configurable: true,
  value: Object.freeze({
    version: 1,
    methods: Object.freeze(
      ['ping', 'route', 'summarize', 'mergePoints'].map(method =>
        Object.freeze({ method, invocation: Object.freeze({ kind: 'direct' }) }),
      ),
    ),
  }),
})
