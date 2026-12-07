# 发布到 npm 与插件市场

本文是 `@setsunayang/dsh-qdrant` 的发布流程。

先说清楚一件事：**npm 的版本号一经发布就作废**。同一个版本号不允许重发，哪怕内容只差一个错别字。所以下面的顺序是「先核对、后发布」，不是「发布、出事了再补一版」。

---

## 速查：一次完整发布的全部命令

按顺序执行，每一行都不能省。细节和为什么见后面各节。

> **先 `cd` 到本工程根目录**（`dsh-qdrant/`，也就是有 `package.json` 的那一层）。`npm publish` 读的是**当前目录**下的 `package.json`，在别的目录跑会报：
>
> ```
> npm error code ENOENT
> npm error path /Users/<you>/Downloads/package.json
> npm error Could not read package.json
> ```
>
> 登录和 `npm view` 不挑目录，但发布挑。养成习惯：每条命令都在工程根目录下敲。

```bash
# ── 认证：先登录，再探活 ──────────────────────────────
npm login  --registry=https://registry.npmjs.org      # 打开打印出的地址授权，看到 Logged in as <username>
npm whoami --registry=https://registry.npmjs.org      # 返回用户名才算数；E401 = 回上一行重登

# ── 发布前核对 ───────────────────────────────────────
grep '"version"' package.json                          # 版本号要比 npm 上的新
npm view @setsunayang/dsh-qdrant version --registry=https://registry.npmjs.org
node --check client.js && node --check index.js
node test-galaxy-samplers.js
npm pack --dry-run                                     # 应为 15 个文件
git status --short                                     # 应干净

# ── 发布 ─────────────────────────────────────────────
npm publish --registry=https://registry.npmjs.org
npm view @setsunayang/dsh-qdrant dist-tags --registry=https://registry.npmjs.org   # 已是新版本

# ── 对齐 Git ─────────────────────────────────────────
git tag v<version> && git push origin v<version> && git push origin main
```

> **本机额外**：`~/.npmrc` 里 `cache=` 指向的目录在当前环境不可写，npm 会因为日志写不进去而把真实报错吞掉。在这台机器上跑上面任何一条，都补 `--cache /tmp/npmcache-dshq`。换机器则不需要。

关键点只有三条：

1. **每条命令都带 `--registry=https://registry.npmjs.org`**——本机默认源是淘宝镜像（只读，不能发包），而凭证按源 URI 分开存，带错了连登录状态都查不到。见第零节。
2. **登录是第一步，不是出事了才做的事**。`.npmrc` 里有 `_authToken` 不代表它还有效。见第二节。
3. **发出去就锁死了**，内容有任何改动都只能升版本号重发。

---


## 零、发布目标源：每条 npm 命令都要带 `--registry`

**本机的 npm 默认源指向淘宝镜像，不是官方源。**

```bash
npm config get registry
# https://registry.npm.taobao.org
```

> **本机还要额外带 `--cache /tmp/npmcache-dshq`。** `~/.npmrc` 里 `cache=/Users/setsunayang/Documents/NPM`，而沙箱里这个目录（以及 `~/.npmrc` 本身）都写不了，npm 会因为「日志写不进去」把真正的错误吞掉，只留一句 `Log files were not written`。凡是在这个环境里跑 npm 命令，都补上 `--cache /tmp/npmcache-dshq`。
>
> 只在当前机器有必要，换一台机器或出了沙箱就不用带。

淘宝镜像是只读的同步源，不能发包。裸跑 `npm publish` 会把包往镜像上推，必失败。实测（dry-run，不产生任何写入）：

```
$ npm publish --dry-run
npm notice Publishing to https://registry.npm.taobao.org with tag latest and default access (dry-run)

$ npm publish --dry-run --registry=https://registry.npmjs.org
npm notice Publishing to https://registry.npmjs.org/ with tag latest and default access (dry-run)
```

所以本文所有会碰到 registry 的命令（`npm whoami` / `npm login` / `npm publish` / `npm view`）**一律显式带**：

```
--registry=https://registry.npmjs.org
```

### 为什么镜像会赢

npm 11.9.0 的取值顺序（`lib/commands/publish.js:139` → `npm-registry-fetch/lib/index.js:191` `pickRegistry`）：

1. `@scope:registry`（本机 `@setsunayang:registry` **未设置**）
2. `registry`（本机 = 淘宝镜像）
3. 内置默认 `https://registry.npmjs.org/`

另外三条可能的覆盖路径本机也都没有：`package.json` 无 `publishConfig`、仓库根无 `.npmrc`、环境变量无 `npm_config_registry`。所以第 2 步的镜像直接生效。

### 为什么 `npm whoami` / `npm login` 也得带

**凭证是按 registry 的 URI 分开存的**（`publish.js:143` `getCredentialsByURI(registry)`）。你手里的 token 挂在官方源名下，命令一旦走镜像就找不到它。实测：

```
$ npm whoami
npm error code ENEEDAUTH        ← 看起来像没登录，其实是走错了源

$ npm whoami --registry=https://registry.npmjs.org
setsunayang                     ← 登录状态一直是好的
```

这个坑很阴：它伪装成「凭证失效」，会把你引到重新登录上去——而 `npm login` 裸跑同样会登到镜像。

### 想要一劳永逸

在 `package.json` 里加：

```json
"publishConfig": { "registry": "https://registry.npmjs.org/" }
```

`publishConfig` 会在发布时并入配置（`publish.js:268-276`），且**命令行显式给的 `--registry` 优先级更高**（不会被它覆盖）。加上之后裸跑 `npm publish` 也会去对的地方。**本工程目前没有加**，因为这会改变别人的发布行为，要不要加由你定。

---

## 一、发布前核对

四件事，缺一件都不要按下发布键。

### 1. 版本号已升

```bash
grep '"version"' package.json
npm view @setsunayang/dsh-qdrant version --registry=https://registry.npmjs.org    # 与上面不同才算升过
```

`npm view` 有网络延迟，刚发过的版本可能查不到，等一两分钟再看。裸跑（走镜像）还会再多一层同步延迟，别用它判断「我到底发没发上去」。

### 2. 三处名字完全一致

这是本工程踩过最贵的坑（见 [BUGLIST B30](../BUGLIST.md)）。宿主按包名解析，三处只要有一处是旧名，插件条目显示 active，但右侧栏、设置页、星云页签会**全部空白**，且没有任何报错。

| 位置 | 字段 |
| --- | --- |
| `package.json` | `name` |
| `cordis.patch.yml` | `insert[].name` |
| `client.js` | `__ModuleLoader__.load({ id })` |

```bash
grep '"name"' package.json
grep 'name:' cordis.patch.yml
grep -A1 '__ModuleLoader__.load' client.js
```

三行输出的包名必须逐字相同。

### 3. 语法与自测

```bash
node --check client.js
node --check index.js
node test-galaxy-samplers.js
```

本项目没有构建步骤，源码即产物，`node --check` 就是全部的编译检查。

### 4. 打包内容核对

```bash
npm pack --dry-run
```

看文件数和清单。当前应为 **15 个文件**，由两部分组成：

- **npm 固定带上的 3 个**：`package.json`、`README.md`、`LICENSE`（不在 `files` 里也会进包）
- **`files` 数组里的 12 个**：`client.js`、`index.js`、`cordis.patch.yml`、`locale/en.json`、`locale/zh.json`、`icon.svg`、`docs/DETAIL.md`、`docs/DEPLOY.md`、`docs/galaxy-shapes.json`、`docs/galaxy-samplers-selftest.txt`、`galaxy-samplers.js`、`test-galaxy-samplers.js`

新增文件后忘了加进 `package.json` 的 `files` 数组，这里就会少——用户装到的包里缺文件，报错在用户那边才出现。

**有意不进包的文件**：

- `docs/nebula-demo.gif`（约 9MB）：npm 包只需要能让插件跑起来的东西，动图是给 GitHub 看的
- `AGENTS.md`、`BUGLIST.md`、`docs/PUBLISH.md`（本文）：维护者文档，不是运行所需
- `openspec/`：变更提案工作区

---

## 二、认证（跳过这一步，后面必然失败）

### 1. 登录

```bash
npm login --registry=https://registry.npmjs.org
```

npm 11 的交互式登录不在终端里要用户名密码了，它打印一个一次性地址，让你在浏览器里完成：

```
npm notice Log in on https://registry.npmjs.org/
Login at:
https://www.npmjs.com/login?next=/login/cli/<一次性 id>
```

打开这个地址 → 登录 npm 账号（开了两步验证就要 passkey 或一次性码）→ 点授权。终端里随后出现 `Logged in as <username>`，token 已经写进 `~/.npmrc`。

**必须带 `--registry`**：凭证是按源 URI 分开存的（`publish.js:143` `getCredentialsByURI(registry)`），裸跑会登到淘宝镜像，token 挂在镜像名下，官方源照样不认。

> 命令会一直阻塞等你授权。Ctrl+C 可以取消，下次 `npm login` 会生成新的一次性地址。
> CI / 无人值守场景不要用交互式登录，改用 Automation Token：npm 网页 → Access Tokens → Generate New Token（选 Automation，绕过 2FA），然后
> `npm config set //registry.npmjs.org/:_authToken=<token> --location=user`。

### 2. 探活

```bash
npm whoami --registry=https://registry.npmjs.org
```

返回用户名 = 凭证有效，可以跳到第三节。返回 `E401 Unauthorized` 或 `ENEEDAUTH` = 没有可用凭证，回第 1 步登录。

**“`.npmrc` 里有 `_authToken`”不等于“凭证有效”。** token 会过期、会被撤销（改密码、网页上手动 revoke、安全事件强制失效）。今天的实测就是这种：

```
$ npm whoami --registry=https://registry.npmjs.org
npm error code E401
npm error 401 Unauthorized - GET https://registry.npmjs.org/-/whoami
```

`~/.npmrc` 里那行 `//registry.npmjs.org/:_authToken=…` 还在，但它已经不被官方源接受了。看到 401 不要去改配置，直接重新登录。

> 裸跑 `npm whoami` 在本机会报 `ENEEDAUTH`，那多半是走去了镜像（见第零节），与凭证是否有效无关。

### `E404` 不等于没权限

发布时如果看到：

```
npm error code E404
npm error 404 Not Found - PUT https://registry.npmjs.org/@setsunayang%2fdsh-qdrant
```

**先当成 401 处理**。包确实存在、owner 是你、名字也没写错的时候，npm 仍然可能用 404 来回应一个失效的凭证。这种情况下反复检查包名是浪费时间，直接去查 `npm whoami`。

注意这个报错里的 URL 是**官方源**——说明请求确实打到了该去的地方，源没问题，问题在凭证。反过来，如果 URL 里出现 `registry.npm.taobao.org` / `registry.npmmirror.com`，那才是走错了源。

### 登录之后，publish 还会再要一次认证（2026-12-04 / 12-06 两次实证）

`npm login` 显示 `Logged in on https://registry.npmjs.org/.` 之后，`npm publish` 仍可能直接失败：

```
npm error code EOTP
npm error This operation requires a one-time password.
npm error Open this URL in your browser to authenticate:
npm error   https://www.npmjs.com/auth/cli/<一次性 id>
npm error
npm error After authenticating, your token can be retrieved from:
npm error   https://registry.npmjs.org/-/v1/done?authId=<一次性 id>
```

这是 npm 在收紧「可绕过 2FA 的 token」：登录只证明你是谁，**发布这个动作本身还要再授权一次**，两次是独立的。

两种处理，取决于你从哪里跑命令：

- **有终端（你自己的 Terminal）**——不用管这个报错。在终端里跑 `npm publish` 时，npm 会先打印 `Authenticate your account at: <url>` 并等你按回车；回车打开浏览器授权完，publish 自动续上。这是[`lib/utils/auth.js:15-23`](https://github.com/npm/cli/blob/latest/lib/utils/auth.js) 的 `otplease` 处理路径，**只在 `stdin`/`stdout` 都是 TTY 时才走**。
- **没有 TTY（脚本、管道、CI、我这里）**——`otplease` 直接跳过，把脏错误原码抛出来，`authUrl` / `doneUrl` 被替换成 `***`。这时只能改用 Automation Token 绕开交互式 OTP。

所以看到 `EOTP` 不要怀疑凭证，`npm whoami` 此时是好的。要么回终端手动跑一次 publish，要么换成 Automation Token。

成功时最后一行是 `+ @setsunayang/dsh-qdrant@<version>`。

---

## 三、发布

```bash
npm publish --registry=https://registry.npmjs.org
```

成功后会输出包名、版本、大小、shasum。**到这一步内容就已经锁死了**，任何修改都只能升版本号重发。

发之前想再确认一次目标源对不对，用 dry-run（不产生任何网络写入）：

```bash
npm publish --dry-run --registry=https://registry.npmjs.org | grep "Publishing to"
# 期望：npm notice Publishing to https://registry.npmjs.org/ ...
```

### 立刻确认

```bash
npm view @setsunayang/dsh-qdrant dist-tags --registry=https://registry.npmjs.org
```

期望看到 `{ latest: '0.4.8' }`。

官方源自身有一两分钟的复制延迟，刚 publish 完可能还是旧版本，等一会儿再查。**别用裸 `npm view` 去判断**——镜像还要再同步一轮，它显示旧版本不代表你没发上去。版本列表：

```bash
npm view @setsunayang/dsh-qdrant versions --registry=https://registry.npmjs.org
```

### 打 tag 推 Git

npm 上有了，Git 仓库也要对上，否则从 commit 历史里看不出哪个 commit 对应哪个发布版本：

```bash
git tag v0.4.8
git push origin v0.4.8
git push origin main
```

tag 名带 `v` 前缀，版本号部分与 `package.json` 严格一致。

---

## 四、插件市场

npm 发布不等于市场可见。市面上有三条独立的市场线，各自有各的收录入口，**发一次包不等于三处都能搜到**：

| 市场 | 数据源 | 收录方式 | 本插件状态 |
| --- | --- | --- | --- |
| **DSH Plugin Market**（[dsh-plugin.shop](https://www.dsh-plugin.shop/)，也是 DSH 内置插件市场插件 `@ace-zone/dsh-market` 读的同一份数据） | 上游仓库 [losebird/dsh-plugin-market](https://github.com/losebird/dsh-plugin-market) 的 `registry/curated/*.json` → `registry/all.json` | 往 `registry/curated/<id>.json` 提 PR | PR **#119 已开**，等维护者批准 workflow 并合并 |
| **awesome-dsh-plugin** | [awesome-dsh-plugin/awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 的 `data/plugins/*.yml` | 提 PR 加 yml | **已收录**（`data/plugins/3546514206__dsh-qdrant.yml`，分类 memory，PR #19795 已合并） |
| **dshmarket.dev** | npm 包 `dsh-plugin-catalog` 的 `plugins.json`（由 awesome 那条线每日构建） | 自动收录 | **已在列表里**，但只有 10 个插件开详情页，我们不在其中 |

### 4.1 DSH Plugin Market（curated 提 PR）

这是 DSH 用户真正会打开的那个市场，**唯一收录入口是提 PR**：

1. 在自己 fork 里新建 `registry/curated/<id>.json`（id 用小写短横线，如 `dsh-qdrant`）。
2. 字段（`scripts/validate.mjs` 会逐条校验，写错 CI 直接红）：
   - 必填：`id`（`^[a-z0-9][a-z0-9._-]*$`）、`name`、`type`（`bundle` / `pack`）、`repo`（`owner/name`）、`spec`、`description`、`license`（SPDX）、`author.name`
   - 选填：`longDescription`、`tags`（≤ 8 个；别塞 `dsh` / `deepseek` / `claude-code` 这类生态噪声词，会被过滤）、`category`（白名单：`ui` `session` `agent` `tools` `dev` `comm` `auth` `skills` `market` `fun` `other`）、`author.url`（必须 https 开头）、`version`
   - **`bundle` 的 `spec` 必须是已发布的 npm 包名，或 Release 资产 `https://…tgz`**——`github:` / `git+` 形式只能展示、不能一键安装（上游 README 明确写了）。
3. **必须先发一个 GitHub Release**（tag 即版本号）。上游把「有 Release」当成上架前提，只打 tag 不发 Release 会被退回。
4. 提 PR 到上游 `registry/curated/`。**fork 的 PR 需要维护者手动批准 GitHub Actions workflow 才会跑校验**，状态栏会显示「1 workflow awaiting approval」，这是正常状态，不是坏了。
5. 合并后 `merge-curated` workflow 会在**数秒内**把条目 overlay 进 `registry/all.json`，站点和 DSH 内置市场同时可见。

合并前自检（不必等 CI）：

```bash
git clone https://github.com/losebird/dsh-plugin-market.git /tmp/market
cp registry/curated/dsh-qdrant.json /tmp/market/registry/curated/
cd /tmp/market && node scripts/validate.mjs .      # 期望：校验通过: N 个 curated 条目
node scripts/merge-curated.mjs                     # 期望：curated=N+1 merged=...，条目进了 all.json
```

### 4.2 awesome-dsh-plugin

- 收录文件：`data/plugins/3546514206__dsh-qdrant.yml`，分类 `memory`。
- **发新版后是否需要重提**：取决于 yml 里有没有钉版本号。**发版前先看一眼上游那个文件**：
  ```bash
  curl -s https://raw.githubusercontent.com/awesome-dsh-plugin/awesome-dsh-plugin/main/data/plugins/3546514206__dsh-qdrant.yml
  ```
  - yml 里只有 `spec`（包名）、没有具体版本号 → 用户装的是 npm 上的最新版，**发新版不必重提 PR**
  - yml 里写了 `version: 0.4.4` 之类的具体版本 → 需要提 PR 改版本号，否则用户从市场装到的还是旧版
- **市场的 README / 官网列表**：由上游的同步流程生成，比 yml 合并慢一个周期，合并后没立刻出现在列表里属正常。

### 4.3 怎么确认「市场到底有没有我」

```bash
# curated 条目合进上游没有（404 = 还没合并）
curl -s -o /dev/null -w "%{http_code}\n" \
  https://raw.githubusercontent.com/losebird/dsh-plugin-market/main/registry/curated/dsh-qdrant.json

# 站点总表里有没有我（合并后应能命中）
curl -s https://www.dsh-plugin.shop/registry/all.json | grep -c dsh-qdrant
```

**注意 GitHub API 会限流**：无 token 调 `api.github.com` 容易撞 `API rate limit exceeded`，这时用 `raw.githubusercontent.com` 或网页看，别把限流当成「条目不存在」。

---

## 五、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 裸 `npm whoami` 报 `ENEEDAUTH`，但你明明登录过 | 命令走的是淘宝镜像，凭证按源 URI 分开存 | 加 `--registry=https://registry.npmjs.org` |
| `npm publish` 目标成了 `registry.npm.taobao.org` / `npmmirror` | 本机默认源是镜像 | 加 `--registry=https://registry.npmjs.org`；或 `package.json` 加 `publishConfig.registry` |
| `E404` PUT 失败 | 通常是凭证失效伪装成 404 | `npm whoami --registry=…` 确认，重新 `npm login --registry=…` |
| `E403 Forbidden` | 账号无该 scope 权限，或包被他人占用 | 确认 `@setsunayang` scope 归属 |
| `You cannot publish over the previously published versions` | 忘了升版本号 | 升 `package.json` 的 version 重来 |
| `EPRIVATE` | `package.json` 里留了 `private: true` | 删掉该字段 |
| `ENOENT` / `Could not read package.json`，路径指向 Downloads 或家目录 | 在错误的目录跑 `npm publish`，它只认当前目录的 `package.json` | `cd` 到工程根目录（有 `package.json` 那层）再发 |
| `EOTP`，提示 `Open this URL in your browser to authenticate` | 账号开了 2FA，publish 需要一次浏览器授权（与 `npm login` 是两次独立的授权） | 按回车在浏览器完成，npm 会自动续上发布；非交互环境（CI、脚本）改用一个 Automation Token |
| 发布成功但用户装到旧内容 | 注册表复制延迟 | 等几分钟，`npm view --registry=…` 复查；必要时让用户清 npm 缓存 |
| 裸 `npm view` 显示的版本比刚发的旧 | 镜像同步比官方源慢一轮 | 以 `--registry=https://registry.npmjs.org` 的结果为准 |
| `npm pack` 报 `EPERM` / 缓存目录 root 所有 | 本机 npm cache 权限被污染 | `npm pack --dry-run --cache /tmp/npmcache-dshq` 绕过，或按提示 `chown` 修复 |
| 任何 npm 命令报 `Log files were not written due to an error writing to the directory`，真正的错误被吞掉 | `~/.npmrc` 里 `cache=` 指向的目录在当前环境不可写 | 该命令补 `--cache /tmp/npmcache-dshq`，再跑一次才能看到真实报错 |
| `npm whoami` 报 `E401`，但 `.npmrc` 里明明有 `_authToken` | token 过期 / 被撤销，文件里有不等于官方源认 | `npm login --registry=https://registry.npmjs.org` 重新登录 |
| `npm login` 只打印一个 `Login at: https://www.npmjs.com/login?next=/login/cli/…` 就不动了 | npm 11 的登录已改成浏览器授权，终端不再收密码 | 打开那个地址授权，终端随后输出 `Logged in as <username>`；命令会一直阻塞等你，Ctrl+C 可取消 |
| 装了插件但 UI 全空白 | 三处名字不一致（见第一节） | 逐处比对包名 |
| 市场里搜不到自己的插件 | 三条市场线各自独立：dsh-plugin.shop 只认上游 `registry/curated/*.json`；awesome-dsh-plugin 认 `data/plugins/*.yml`；dshmarket.dev 认 npm catalog | 按第 4.3 节逐条 curl 自查，先确认是哪一条线 |
| `curl api.github.com` 返回 `API rate limit exceeded` | 未认证的 GitHub API 配额用完了 | 改用 `raw.githubusercontent.com` 或网页查看；本地有 token 时带上 `Authorization` |
| curated PR 一直显示「1 workflow awaiting approval」 | fork 的 PR 必须由维护者手动批准 Actions | 正常状态，在 PR 里留言提醒维护者批准；本地可用 `node scripts/validate.mjs` 预检字段 |

---

## 六、发布检查清单

复制这几行，逐条打勾再发：

```
[ ] 版本号已升，且与 npm 上的不同（npm view 带 --registry 查）
[ ] package.json / cordis.patch.yml / client.js 三处包名逐字一致
[ ] node --check client.js && node --check index.js 通过
[ ] node test-galaxy-samplers.js 通过
[ ] npm pack --dry-run 文件数正确、无遗漏
[ ] 工作区干净（git status 无意外修改）
[ ] 本机跑 npm 命令都带 --cache /tmp/npmcache-dshq（否则报错被日志问题掩盖）
[ ] npm login --registry=https://registry.npmjs.org 已完成，终端出现 Logged in as <username>
[ ] npm whoami --registry=https://registry.npmjs.org 返回用户名（不是 E401）
[ ] npm publish --dry-run 的 "Publishing to" 是 registry.npmjs.org
[ ] npm publish --registry=https://registry.npmjs.org 成功
[ ] npm view dist-tags --registry=https://registry.npmjs.org 已是新版本
[ ] git tag + push 完成
[ ] GitHub Release 已发布（tag = 版本号；market curated 收录把它当硬前提）
[ ] 市场条目里的版本号同步到本次版本（curated json / awesome yml，看有没有钉版本号）
```

> 最后一条纪律：**发布时点的工作区必须就是终态的**。曾经在「包名已改、patch 和 loader 还没改」的半成品状态下打过一次包，0.4.1 就这么废了，只能升 0.4.2 重发（BUGLIST B30/B31）。
