/**
 * Host half of the @setsunayang/dsh-qdrant bundle: the session-extract remote
 * service (openspec change: nebula-session-extract / shared task-4).
 *
 * namespace: 'qdrantExtract'
 * remote methods (all positional string params, plain multiline string returns):
 *   ping()                             -> 'pong'
 *   summarize(sessionId, text)         -> one point per line, at most 10 lines
 *   mergePoints(sessionId, candidates) -> one point per line, at most 20 lines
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
 * Model routing follows the active conversation: the session's latest logged
 * `request/header` event carries { provider, model } in `config`
 * (dsh-session/src/index.ts:1000-1016; capture pattern from
 * dsh-session-title/src/index.ts:470-471, the resolveRoute fallback of
 * dsh-session-title-llm/src/index.ts:184-195).
 *
 * Evidence: BUGLIST.md entry B39 (inject visibility, proved on the real cordis
 * runtime) and AGENTS.md section "四之二" (the host-half contract). `.tmp/` is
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
/** Output token cap for the auxiliary call; 20 short lines fit comfortably. */
const MAX_OUTPUT_TOKENS = 2048
/**
 * Hard input guard, independent of the client-side 48 000-char chunking.
 * Counted in UTF-8 bytes like the official guard
 * (dsh-session-title-llm/src/index.ts:247-250 uses Buffer.byteLength): one
 * 48 000-char Chinese chunk is ~144 KB, so 200 KB leaves headroom while still
 * rejecting pathological input before it reaches the model.
 */
const MAX_INPUT_BYTES = 200_000
const MAX_SUMMARY_POINTS = 10
const MAX_MERGED_POINTS = 20

/** Client-visible error when no model route can be captured from the session. */
const NO_ROUTE_MESSAGE = '会话没有可用的模型路由，请在对话中先发一条消息再提取'

const SUMMARIZE_SYSTEM =
  '你是会话要点提炼器。从给定的对话片段中提取值得长期记住的信息要点。规则：' +
  '每行一条，最多 10 条；每条必须脱离上下文可独立理解；' +
  '不要编号，不要 markdown 列表符号，不要解释，不要多余空行；只输出要点本身。' +
  '输出语言必须与待提炼对话本身的语言一致（本提示词的语言不代表对话的语言）。'

const MERGE_SYSTEM =
  '你是会话要点合并器。下面给你多组候选要点，它们可能来自同一对话的不同片段，彼此可能重复。' +
  '把所有候选要点合并去重：语义相同的要点只保留一条措辞最好的。规则：' +
  '每行一条，最多 20 条；' +
  '不要编号，不要 markdown 列表符号，不要解释，不要多余空行；只输出要点本身。' +
  '输出语言与候选要点本身的语言保持一致。'

/**
 * Validate a wire argument that must be a non-empty string. The Gateway's
 * exact-argument assertion tolerates missing `src-json` parameters, so every
 * remote method must defend its own contract here.
 */
function requireText(name, value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`qdrantExtract: ${name} 必须是非空字符串`)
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
function remoteError(message, code) {
  const error = new Error(message)
  error.isDSHRemoteError = true
  error.code = code
  return error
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
    const error = new Error(`${code} after ${timeoutMs}ms`)
    error.code = code
    controller.abort(error)
  }, timeoutMs)
  return {
    signal: controller.signal,
    dispose() { clearTimeout(timer) },
  }
}

/**
 * Capture the model route of the active conversation. Returns
 * `{ provider, model }` from the session's latest logged request header, or
 * throws the client-visible NO_ROUTE_MESSAGE error.
 */
function resolveSessionRoute(ctx, sessionId) {
  const session = ctx.sessions.get(sessionId)
  if (session === undefined) throw new Error(NO_ROUTE_MESSAGE)
  const header = session.requestHeader()
  const config = header?.config
  if (config === null || typeof config !== 'object'
    || typeof config.provider !== 'string' || config.provider.length === 0
    || typeof config.model !== 'string' || config.model.length === 0) {
    throw new Error(NO_ROUTE_MESSAGE)
  }
  return { provider: config.provider, model: config.model }
}

/**
 * Classify the terminal finish reason of the assembled stream. Mirrors
 * dsh-session-title-llm/src/index.ts:204-219 (terminalFinish) with one relaxed
 * case: `max-tokens` is accepted because a truncated point list is still
 * usable, while first-prompt title extraction needs a complete title.
 */
function assertTerminalFinish(finish) {
  if (finish === undefined) throw new Error('qdrantExtract: 模型响应缺少结束帧')
  if (finish.kind === 'stop' || finish.kind === 'max-tokens') return
  if (finish.kind === 'tool-calls') throw new Error('qdrantExtract: 模型返回了意外的工具调用')
  if (finish.kind === 'error' || finish.kind === 'aborted') {
    const failure = finish.failure ?? {}
    throw remoteError(
      failure.message ?? 'qdrantExtract: 模型调用失败',
      'qdrant-extract/model-failed',
    )
  }
  throw new Error(`qdrantExtract: 未知的模型结束原因 ${String(finish.kind)}`)
}

/**
 * Turn raw model output into clean point lines: trim, strip leading list
 * markers (models occasionally add them despite the prompt), drop empties,
 * drop whitespace-insensitive duplicates, and cap the line count.
 */
function normalizeLlmLines(output, maxLines) {
  const seen = new Set()
  const lines = []
  for (const raw of output.split(/\r?\n/)) {
    let line = raw.trim()
    if (line.length === 0) continue
    line = line.replace(/^\d+[.、)．]\s*/, '').replace(/^[-*•]\s+/, '').trim()
    if (line.length === 0) continue
    const key = line.toLowerCase().replace(/\s+/g, '')
    if (seen.has(key)) continue
    seen.add(key)
    lines.push(line)
    if (lines.length >= maxLines) break
  }
  return lines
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
      throw new Error(`qdrantExtract: 服务装配失败（${this.assemblyError.message}）`)
    }
  }

  /** Assembly self-check endpoint: zero params, returns 'pong'. */
  async ping() {
    this.requireAssembly()
    return 'pong'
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
   * @returns plain multiline string, one point per line, at most 10 lines.
   */
  async summarize(sessionId, text, signal) {
    this.requireAssembly()
    requireText('sessionId', sessionId)
    const input = requireText('text', text)
    const lines = normalizeLlmLines(
      await this.generatePoints(sessionId, SUMMARIZE_SYSTEM, input, signal),
      MAX_SUMMARY_POINTS,
    )
    if (lines.length === 0) throw new Error('qdrantExtract: 模型没有返回有效要点')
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
   * @returns plain multiline string, one point per line, at most 20 lines.
   */
  async mergePoints(sessionId, candidates, signal) {
    this.requireAssembly()
    requireText('sessionId', sessionId)
    const input = requireText('candidates', candidates)
    const lines = normalizeLlmLines(
      await this.generatePoints(sessionId, MERGE_SYSTEM, input, signal),
      MAX_MERGED_POINTS,
    )
    if (lines.length === 0) throw new Error('qdrantExtract: 模型没有返回有效要点')
    return lines.join('\n')
  }

  /**
   * One auxiliary LLM call, mirroring
   * dsh-session-title-llm/src/index.ts:236-291 (executeSessionTitleLlm):
   * route from the session's captured header, 60 s deadline, prepared call
   * with a frozen options object carrying `...call.config`, and text-only
   * stream assembly over text-delta chunks.
   */
  async generatePoints(sessionId, system, input, callerSignal) {
    const bytes = Buffer.byteLength(input, 'utf8')
    if (bytes > MAX_INPUT_BYTES) {
      throw new Error(`qdrantExtract: 输入超过 ${MAX_INPUT_BYTES} 字节上限`)
    }
    const route = resolveSessionRoute(this.ctx, sessionId)
    const dl = deadline(CALL_TIMEOUT_MS, 'qdrant-extract/call-timeout')
    try {
      // The Gateway-injected cancellation signal and our own deadline are
      // merged, so closing the client side aborts the model call instead of
      // leaving it to burn the full timeout.
      const signal = callerSignal
        ? AbortSignal.any([callerSignal, dl.signal])
        : dl.signal
      const call = await this.ctx.llm.prepareCall(
        { provider: route.provider, model: route.model, maxTokens: MAX_OUTPUT_TOKENS },
        signal,
      )
      const options = Object.freeze({
        ...call.config,
        // Hand-rolled createUserMessage equivalent
        // (dsh-llm/src/message.ts:246-256): frozen user message with a fresh id.
        messages: [{
          role: 'user',
          id: crypto.randomUUID(),
          content: [{ type: 'text', text: input }],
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
      return text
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
      ['ping', 'summarize', 'mergePoints'].map(method =>
        Object.freeze({ method, invocation: Object.freeze({ kind: 'direct' }) }),
      ),
    ),
  }),
})
