# 更新日志

本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。条目按*影响面*排序，不按提交顺序。

## [1.4.0] — 2026-12-25

### 变更

- **末段上界抬到 `<0.5.0-0`，并登记 `0.4.0-alpha.1` 代次**（issue #49，镜像 dsh-later #277/#279 的同一条路）：`engines.dsh` 与三枚 kernel-scoped peer 的尾条款从 `>=0.3.0-rc.1 <0.4.0-0` 放宽到 `>=0.3.0-rc.1 <0.5.0-0`，并各追加 `|| >=0.4.0-alpha.1 <0.5.0-0`。semver 里 `0.4.0-alpha.1 > 0.4.0-0`，旧上界恰好把 0.4 线的第一个预发布关在门外。两条条款并存不是冗余：0.3 条款的锚点是 `0.3.0`、0.4 条款的锚点是 `0.4.0`，semver 默认不放行「tuple 与任何比较子都不同」的预发布——dsh-later #279 给 `foldSegmentClauses` 补同 tuple 前置条件，防的就是把 0.4 那条折进 0.3 那条；本仓的串是手写的、不存在折叠，但「dev 钉版必须落在末条款里」的守卫天然钉住了这个形状：末条款换成 0.4 之后，旧钉版 `0.3.0-rc.2` 就不落在里面了。

- **dev 内核线跟上 `0.4.0-alpha.1`**：四枚 `@deepseek-ai/dsh-*`（`dsh-agent` / `dsh-client-ui-primitives` / `dsh-session` / `dsh-settings`）从 `0.3.0-rc.2` 升到 `0.4.0-alpha.1`（npm `alpha` 通道指向它，`latest` 仍是 `0.3.0-rc.4`、`next` 是 `0.3.0-rc.5`）。`schemastery` 的 dev 钉版同时从 `~3.20.0` 对齐到 `~3.20.2-alpha.3`：`dsh-settings@0.4.0-alpha.1` 的 peer 写的是后者，不对齐时 pnpm 给它单装一份嵌套副本，`Config` 的推断类型指进嵌套路径，tsc 报 TS2742——1.3.0 换线时撞过同一个错，当时的解法就是让 dev 侧对齐该代 peer 声明的范围。`cordis` 留在 `~4.2.0`：peer 检查报 `~4.2.2-alpha.3` 未满足，但类型面没有分叉、tsc 全绿，dsh-later 1.22.0 在同一代上也是这么留的。

- **文档与徽章翻面**：兼容性表从七条线改八条线（补 `0.4.0`）、「最新验过」改 `0.4.0-alpha.1`，DSH 徽章同步；换线动作清单（issue #44 登记备查）的顶段从 `<0.4.0-0` 改 `<0.5.0-0`、下一个 tuple 改 0.5.0、第 1 步的示例条款改 `>=0.5.0-rc.X <0.6.0-0`。

### 验证

`npm run smoke:kernel -- --version 0.4.0-alpha.1`（复用 `~/dsh-versions/0.4.0-alpha.1` 内核树），把本插件挂进一棵真的 `@deepseek-ai/dsh@0.4.0-alpha.1` 内核树冷启动，判三面：

| 面 | 判据 | 结果 |
|---|---|---|
| gate | 用 0.4.0-alpha.1 **自己的** `evaluatePluginCompatibility` 判 `engines.dsh` 的每一代 | 8 代全 MET，含 0.1.2-rc.1 下界与新增的 0.4.0-alpha.1 |
| mount | 插件 fiber 的 cordis 生命周期状态 | `ACTIVE`（uid=48，共 150 个服务 fiber） |
| function | 走真实入口（`agent/status` → `session/event` → `agent/status` idle）把心跳打到本地 mock | 23 条心跳经 2 次 `heartbeats.bulk` 送达 |

`npm test` 191 条全过；`tsc -p tsconfig.json` 与 `tsc -p tsconfig.client.json` 均零错误。

**产物除了版本号一个字没变**：`npm run build` 之后 `lib/` 的唯一差异是 `lib/user-agent.js` 里注入的 `INJECTED_PLUGIN_VERSION`（1.3.1 → 1.4.0）。client 侧 `dsh-client-ui-primitives` 在 esbuild 里是 external、由宿主解析，host 侧只吃 `.d.ts`，所以 dev 线换到 0.4 不产生任何形状差异。

### 已知项

冒烟报告里的三条 `SessionSeq must be a non-negative safe integer, got NaN`
与 1.3.1 记的是同一件事：抛它的是内核其它 `session/event` 监听器，成因是冒烟
脚本喂的合成事件没带 `seq`，不是 0.4 的回归。`pnpm peers check` 另报
`@deepseek-ai/cordis` 的 `~4.2.2-alpha.3` 未满足（dev 侧 `~4.2.0`）：类型面
没有分叉、tsc 全绿，等 cordis 出 4.2.2 正式版再随线对齐。

**UI 面仍未单独验**：设置卡片的形态与 1.3.x 发布时相同（产物逐字未变，只差
版本戳），1.3.1 结转的「UI 面没测」原样结转，不因另外三面绿就默认它没事。

### English

- **Tail ceiling widens to `<0.5.0-0`; `0.4.0-alpha.1` is registered** (issue #49, mirroring dsh-later #277/#279): the tail clause becomes `>=0.3.0-rc.1 <0.5.0-0` and each peer gains `|| >=0.4.0-alpha.1 <0.5.0-0`. Semver puts `0.4.0-alpha.1` above `0.4.0-0`, so the old ceiling locked out the first 0.4 prerelease.

- **The dev kernel line catches up to `0.4.0-alpha.1`**: the four `@deepseek-ai/dsh-*` packages move off `0.3.0-rc.2`. `schemastery`'s dev pin aligns to `~3.20.2-alpha.3` — leaving `~3.20.0` made pnpm nest a second copy whose path leaked into the inferred `Config` type (TS2742). `cordis` stays at `~4.2.0`; its peer warning is cosmetic.

- **Docs and badges flip**: the compatibility table gains the `0.4.0` line and "latest verified" becomes `0.4.0-alpha.1`; the line-switch checklist (issue #44) now reads top segment `<0.5.0-0`, next tuple 0.5.0.

### Verification

`npm run smoke:kernel -- --version 0.4.0-alpha.1` cold-starts the plugin in a real `@deepseek-ai/dsh@0.4.0-alpha.1` kernel tree and judges three faces:

| Face | Criterion | Result |
|---|---|---|
| gate | 0.4.0-alpha.1's **own** `evaluatePluginCompatibility`, run against **every** generation in `engines.dsh` | all 8 MET, including the 0.1.2-rc.1 lower bound and the new 0.4.0-alpha.1 |
| mount | the plugin fiber's cordis lifecycle state | `ACTIVE` (uid=48 among 150 service fibers) |
| function | drive the real entry point and land heartbeats on a local mock | 23 heartbeats delivered in 2 `heartbeats.bulk` calls |

`npm test`: 191 passing. Both tsconfigs: zero errors. The artifact is byte-identical apart from the injected `INJECTED_PLUGIN_VERSION` (1.3.1 → 1.4.0).

### Known items

The three `SessionSeq must be a non-negative safe integer, got NaN` lines are the same known item as in 1.3.1: another kernel `session/event` listener throws them because the smoke script's synthetic events carry no `seq` — not a 0.4 regression. `pnpm peers check` still reports cordis `~4.2.2-alpha.3` unmet (dev side `~4.2.0`); the type surface does not fork and tsc is clean, so it waits for a stable 4.2.2. The UI face remains unverified separately: the settings card is byte-identical to the 1.3.x artifact, so 1.3.1's carried-over "UI untested" item stands.

## [1.3.1] — 2026-12-15

### 变更

- **dev 内核线跟上 0.3.0-rc.2**（issue #40 的第二腿）：四枚 `@deepseek-ai/dsh-*`
  （`dsh-agent` / `dsh-client-ui-primitives` / `dsh-session` / `dsh-settings`）
  从 `0.3.0-rc.1` 升到 `0.3.0-rc.2`。1.3.0 换线那天内核的 `latest` 还是 rc.1，
  issue #40 自己就预言过「大概率还有 rc.2」；现在 rc.2 同时是 `latest` 与
  `next`，而本仓的三面验证只在 rc.1 上跑过。

  **`engines.dsh` 与三条 peer 一个字没动**，这是有意的：尾条款
  `>=0.3.0-rc.1 <0.4.0-0` 的语义本就是「同 tuple 内向后放行」，rc.1 与 rc.2
  都落在里面（issue #44 把这条范围登记为本仓的双松范本，结论正是无需改范围）。
  声明面没动，所以插件的支持窗口没有移动。

- **声明面守卫的主判据从「逐字等于末条款下界」改成「落在末条款里」**：
  `test/manifest.test.ts` 在本次改动首跑就红了，而红的恰恰是这次动作本身。
  旧判据是 `semver.satisfies(pin, '0.3.0-rc.1')` —— 第二参数是裸版本，等价于
  「dev 钉版必须逐字等于尾条款的下界」；可登记新 rc 这件事，定义上就是让 dev
  走在下界之后。改成对**整条尾条款**求 satisfies 之后两件事同时成立：1.3.0
  之前那次真实漂移（钉 `0.2.1-rc.2`、尾条款 `>=0.2.2-alpha.2 <0.2.3-0`）仍判
  `false`，抓得住；本次 rc.1 → rc.2 判 `true`。新增一条 fixture 测试把这两组
  输入分别喂进同一个判据，钉住「放宽了判据、没放宽守卫」。

- **守卫的覆盖面补全**：`dsh-settings` 同样是 `devDependencies` 里的一枚内核钉版，
  却不在对账清单里——`KERNEL_PREFIXES` 只按「有 peer 条目」筛，而它没有 peer。
  补进 `ALL_KERNEL_PACKAGES` 之后，「每条 dsh-\* 都钉在同一代」「钉版落在声明
  范围内」「钉精确版本」三条都覆盖它。此前那条测试的名字写的是「每个 dsh-\*」，
  实际只查了三条，名实不符。

### 验证

`npm run smoke:kernel -- --version 0.3.0-rc.2`，把本插件挂进一棵真的
`@deepseek-ai/dsh@0.3.0-rc.2` 内核树冷启动，判三面：

| 面 | 判据 | 结果 |
|---|---|---|
| gate | 用 rc.2 **自己的** `evaluatePluginCompatibility` 判 `engines.dsh` 的每一代 | 7 代全 MET，含 0.1.2-rc.1 下界 |
| mount | 插件 fiber 的 cordis 生命周期状态 | `ACTIVE` |
| function | 走真实入口（`agent/status` → `session/event` → `agent/status` idle）把心跳打到本地 mock | 3 条心跳经 1 次 `heartbeats.bulk` 送达 |

`npm test` 191 条全过（190 条 + 守卫 fixture 1 条）；`tsc -p tsconfig.json` 与
`tsc -p tsconfig.client.json` 均零错误。

**产物除了版本号一个字没变**：`npm run build` 之后 `lib/` 的唯一差异是
`lib/user-agent.js` 里注入的 `INJECTED_PLUGIN_VERSION`（1.3.0 → 1.3.1）。
client 侧 `dsh-client-ui-primitives` 在 esbuild 里是 external、由宿主解析，
host 侧只吃 `.d.ts`，所以 dev 线前移一代不产生任何形状差异——这同时反证了
1.3.0 记下的那条「构建面漂移」风险（产物封着旧代包、线上跑新代内核）在当前
构建形状下不会因换 rc 而触发。

### 已知项

冒烟报告里的三条 `SessionSeq must be a non-negative safe integer, got NaN`
**不是 rc.2 的回归**：抛它的是内核其它 `session/event` 监听器，成因是冒烟脚本
喂的合成事件没带 `seq`（`SessionSeq` 由 `dsh-session` 等包构造，本仓 `src/`
零命中）。`scripts/smoke-kernel.mjs` 里已记为已知项。

**UI 面仍未单独验**：本轮 `lib/` 除版本号外逐字未变，设置卡片的形态与 1.3.0
发布时完全相同，所以 1.3.0 那条「UI 面没测」的未判定项原样结转，不因另外
三面绿就默认它没事。

### English

- **The dev kernel line catches up to 0.3.0-rc.2** (second leg of issue #40): the four `@deepseek-ai/dsh-*` packages (`dsh-agent` / `dsh-client-ui-primitives` / `dsh-session` / `dsh-settings`) move from `0.3.0-rc.1` to `0.3.0-rc.2`. On the day 1.3.0 switched lines the kernel's `latest` was still rc.1, and issue #40 itself predicted "there will probably be an rc.2"; rc.2 is now both `latest` and `next`, while every one of this repo's three verification faces had only ever run on rc.1.

  **`engines.dsh` and the three peer ranges are untouched, deliberately**: the tail clause `>=0.3.0-rc.1 <0.4.0-0` already means "move backwards within the same tuple", so both rc.1 and rc.2 fall inside it (issue #44 registers this range as the repo's double-loose model, concluding that no range change is needed). The declared surface did not move, so the plugin's support window did not either.

- **The declaration guard's main predicate changes from "equals the tail clause's lower bound verbatim" to "falls inside the tail clause"**: `test/manifest.test.ts` went red on the first run of this change, and what it went red on was the change itself. The old predicate was `semver.satisfies(pin, '0.3.0-rc.1')` — the second argument is a bare version, so it meant "the dev pin must equal the tail clause's lower bound character for character", while registering a new rc *is by definition* letting dev move past that lower bound. Requiring satisfies against **the whole tail clause** makes both things true at once: the real drift from before 1.3.0 (pinning `0.2.1-rc.2` against a tail clause of `>=0.2.2-alpha.2 <0.2.3-0`) still evaluates to `false`, so it is still caught; this rc.1 → rc.2 move evaluates to `true`. A new fixture test feeds both inputs through the same predicate, pinning down "the predicate got looser, the guard did not".

- **The guard's coverage is completed**: `dsh-settings` is likewise a kernel pin in `devDependencies`, yet it was absent from the reconciliation list — `KERNEL_PREFIXES` filters by "has a peer entry", and this package has none. Adding it to `ALL_KERNEL_PACKAGES` makes three tests cover it: "every dsh-\* pins the same generation", "the pin falls inside the declared range", and "the pin is an exact version". Before this, that first test was named "every dsh-\*" while actually checking only three.

### Verification

`npm run smoke:kernel -- --version 0.3.0-rc.2` mounts the plugin into a real `@deepseek-ai/dsh@0.3.0-rc.2` kernel tree, cold-starts it, and judges three faces:

| Face | Criterion | Result |
|---|---|---|
| gate | rc.2's **own** `evaluatePluginCompatibility`, run against **every** generation in `engines.dsh` | all 7 MET, including the 0.1.2-rc.1 lower bound |
| mount | the plugin fiber's cordis lifecycle state | `ACTIVE` |
| function | drive the real entry point (`agent/status` → `session/event` → `agent/status` idle) and land heartbeats on a local mock | 3 heartbeats delivered in 1 `heartbeats.bulk` |

`npm test`: 191 passing (190 plus the new guard fixture). `tsc -p tsconfig.json` and `tsc -p tsconfig.client.json`: zero errors.

**The artifact is byte-identical apart from the version**: after `npm run build`, the only difference in `lib/` is the injected `INJECTED_PLUGIN_VERSION` in `lib/user-agent.js` (1.3.0 → 1.3.1). On the client side `dsh-client-ui-primitives` is external to esbuild and resolved by the host, and on the host side only `.d.ts` files are consumed, so moving the dev line one rc forward produces no shape difference at all — which also counter-proves that the "build-surface drift" risk recorded in 1.3.0 (the artifact wrapping an old-generation package while a new-generation kernel runs online) cannot be triggered by an rc change under the current build shape.

### Known items

The three `SessionSeq must be a non-negative safe integer, got NaN` lines in the smoke report are **not an rc.2 regression**: what throws them is another kernel `session/event` listener, because the synthetic events the smoke script emits carry no `seq` (`SessionSeq` is constructed by `dsh-session` and friends; zero hits in this repo's `src/`). `scripts/smoke-kernel.mjs` already records this as a known item.

**The UI face is still not verified separately**: `lib/` is byte-identical to the 1.3.0 artifact apart from the version, so the settings card is exactly the shape it had when 1.3.0 shipped. 1.3.0's "UI face untested" undetermined item therefore carries over unchanged, and three green faces are not taken as evidence that it is fine.

## [1.3.0] — 2026-12-14

### 变更

- **内核 0.3.0 线放开**（issue #40）：`engines.dsh` 与三条 `@deepseek-ai/dsh-*`
  peer 各追加 `|| >=0.3.0-rc.1 <0.4.0-0`。原尾条款 `<0.2.3-0` 同时挡住 0.2.3 与
  0.3.0 两条线，0.3.0 转正为 latest 那天本插件会被硬 skip。新尾条款自带
  `<0.4.0-0` 上界，不让旧条款冒充覆盖新一代。

- **dev 线升到 0.3.0-rc.1，cordis 与 schemastery 必须同升**：四条
  `@deepseek-ai/dsh-*` 从 `0.2.1-rc.2` 升到 `0.3.0-rc.1`；
  `@deepseek-ai/cordis` 升到 `~4.2.0`、`@deepseek-ai/schemastery` 升到 `~3.20.0`。

  后两个不是顺手清理，是升级路上第一个撞到的错。0.3.0 整条线把这两个包 peer
  到了新版本（`dsh-settings@0.3.0-rc.1` 的 peer 写的是 `cordis ~4.2.0` 与
  `schemastery ~3.20.0`），而 dev 侧留在 4.0.5 / 3.18.5 时，同一个 TypeScript
  program 里会出现两份 schemastery，两份 `Schemastery` 声明合并之后 `tsc` 报
  TS2742：`Config` 的推断类型无法命名。0.2.2 线撞不上它，因为
  `dsh-settings@0.2.1-rc.2` peer 的是 `schemastery ~3.18.5`，与 dev 侧同版本。

- **新增声明面守卫** `test/manifest.test.ts`：钉住「dev 钉的末代 ==
  `engines.dsh` 声明的末代」，另加 peer 与 `engines.dsh` 逐字相同、三条
  `dsh-*` 同代、dev 侧钉精确版本三条。

  本次要防的漂移恰好就是第一条：改之前代次已声明到 0.2.2 线、peer 范围也覆盖它，
  而 `devDependencies` 仍钉 `0.2.1-rc.2`，落后三代且没有任何机制对账。危害在
  构建面：esbuild 打进产物的 client 包取自 devDependencies，线上跑新代内核、
  产物里封着的却是旧代包，差异表现为「本地绿、线上偏」。

### 验证

`npm run smoke:kernel` 把本插件挂进一棵真的 `@deepseek-ai/dsh@0.3.0-rc.1`
内核树冷启动，判三面：

| 面 | 判据 | 结果 |
|---|---|---|
| gate | 用 0.3.0-rc.1 自己的 `evaluatePluginCompatibility` 判 `engines.dsh` 的每一代 | 7 代全 MET，含 0.1.2-rc.1 下界，证明放开上界没改坏旧代 |
| mount | 插件 fiber 的 cordis 生命周期状态 | `ACTIVE` |
| function | 走真实入口（`agent/status` → `session/event` → `agent/status` idle）把心跳打到本地 mock | 3 条心跳经 1 次 `heartbeats.bulk` 送达 |

`npm test` 190 条全过（原 182 条 + 守卫 8 条），`tsc -p tsconfig.json` 与
`tsc -p tsconfig.client.json` 均零错误。

契约面逐条核过 0.3.0-rc.1 的类型声明，与 0.2.2-rc.5 逐字相同：
`AgentStatus = 'idle' | 'running'`、`agent/status` 与 `agent/disposed` 的
payload、`session/event` 与 `settings/document-updated` 的签名。本仓只经
`dsh-client-ui-primitives` 主入口取符号，没有用新的 `./client` 子路径，
所以 0.3.0 那次类型树重组（`lib/types/` → `lib/types/client/`）对本仓无感；
`src/client/index.ts` 顶部注释里的路径引用已按新形态改写，并补上
`SettingsFormScope` 那一侧的定义处。

### 未判定

**UI 面没测**：没有起真 GUI 实例看设置卡片。client 侧唯一的改动是注释
（esbuild 不保留，产物逐字未变），`react` 与 `dsh-client-ui-primitives`
在构建里都是 external、由宿主解析，所以「用户看得见设置卡片」这一条
本轮没有证据，不因另外两面绿就默认它没事。

### English

- **The kernel 0.3.0 line is now allowed** (issue #40). `engines.dsh` and the three `@deepseek-ai/dsh-*` peer ranges each gain `|| >=0.3.0-rc.1 <0.4.0-0`. The old tail clause `<0.2.3-0` blocked both the 0.2.3 and 0.3.0 lines, so this plugin would have been skipped outright on the day 0.3.0 became `latest`. The new tail carries its own `<0.4.0-0` upper bound, so the old clause cannot pretend to cover a newer generation.
- **The dev line moves to 0.3.0-rc.1, and cordis and schemastery had to move with it.** Four `@deepseek-ai/dsh-*` packages go from `0.2.1-rc.2` to `0.3.0-rc.1`; `@deepseek-ai/cordis` goes to `~4.2.0` and `@deepseek-ai/schemastery` to `~3.20.0`. The last two are not incidental cleanup — they are the first error hit on the upgrade path. The whole 0.3.0 line peers those two to new versions (`dsh-settings@0.3.0-rc.1` declares `cordis ~4.2.0` and `schemastery ~3.20.0`); leaving the dev side at 4.0.5 / 3.18.5 puts two copies of schemastery in one TypeScript program, and merging the two `Schemastery` declarations makes `tsc` report TS2742 — `Config`'s inferred type cannot be named. The 0.2.2 line never hits it, because `dsh-settings@0.2.1-rc.2` peers `schemastery ~3.18.5`, the same version the dev side had.
- **A declaration-surface guard was added** (`test/manifest.test.ts`): it pins "the last generation the dev side pins == the last generation `engines.dsh` declares", plus that the peers and `engines.dsh` are identical, that the three `dsh-*` packages share a generation, and that the dev side pins exact versions. The drift this guard exists to catch was exactly the first rule: before the change, the declared generations reached the 0.2.2 line and the peer range was right, while `devDependencies` still pinned `0.2.1-rc.2` — three generations behind, with nothing reconciling them. The harm is on the build surface: the client bundle that esbuild bakes into the artifact comes from `devDependencies`, so a new-generation kernel would run a bundle still wrapping old-generation packages, and the difference only shows up as "green locally, skewed online".

## [1.2.3] — 2026-11-20

### 修复

- **Machines 面板一直是 `Unknown Hostname`**：心跳 JSON 结构里**没有**
  `machine_name` 字段（`wakatime-cli` 的 `heartbeat.go` 零命中），机器名靠 HTTP 头
  `X-Machine-Name` 传（官方 `pkg/api/option.go` 的 `WithHostname`，值经
  `url.QueryEscape`）。此前本插件一个头都没发，所以面板 100% 落在
  `Unknown Hostname`。现在两个发送分支（直连 / 代理隧道）都会带上这个头；
  主机名取不到就不发（让服务端继续显示 Unknown，而不是发空串）。

### 验证

实测三组对照，读 `statusbar/today` 的 `machines` 分项：

| 发送方式 | Machines 面板结果 |
|---|---|
| 什么都不发（旧行为） | `Unknown Hostname` 100% |
| 只发 `X-Machine-Name: DESKTOP-VPONNL6` | ✅ 出现独立条目 `DESKTOP-VPONNL6 1.4%` |
| JSON 里塞 `machine_name` | ❌ 无效（字段不被接收） |

（上面「只发头」那行同时证明了头是有效通道。JSON 里带 `machine_name` 的那组
也顺带解释了为什么不能照搬别的插件那样把它塞进载荷——服务端直接忽略。）


## [1.2.2] — 2026-11-20

### 修复

- **Models 面板显示的模型是错的（`Wakatime 100%`）**：1.2.1 把 UA 改成了官方模板
  `wakatime/<ver> (<OS>-…) …`，而 `user_agents` 端点返回的服务端解析结果显示，
  **只要 UA 以 `wakatime/<ver>` 开头，服务端就把 wakatime 自己当成模型**
  （`ai_model='Wakatime'`、`ai_model_version=<插件版本>`），后面真正的模型 token
  被忽略。这是 1.2.1 引入的回归——1.2.0 之前是空，1.2.1 变成了错误值，错误归因
  比空着更误导人。

  改用**模型 token 打头**的实测形状：

  ```
  deepseek/4.1-flash-eco dsh/0.2.2-rc.5 (linux-6.18.58-x86_64) node/24.22.0 dsh-wakatime/1.2.2
    → ai_model='DeepSeek'  ai_model_version='4.1-flash-eco'  editor='Dsh'
  ```

  模型识别不出时首位放 `dsh/<hostVer>`，实测服务端返回 `ai_model=None`
  （不再出现假归因）；宿主版本探测不到时用 `0.0.0` 占位——它必须占住首位，
  否则括号段会落到首位被当成模型名（实测 `ai_model='(linux-…)'`）。

  代价是没有 `wakatime/` 头。**OS 括号段实测仍被识别**（服务端对
  `(linux-…-x86_64)` 做子串匹配），但 `editor` 要靠末尾的
  `dsh-wakatime/<ver>` 才回落成 `Dsh`——该 token 不能省。

### 验证方式

服务端解析 UA 的代码不开源，但这轮找到了**可实测的通道**：`user_agents` 端点
（`last_seen_at` 是**写**路径产生的，插件 key 可读）会返回 `ai_model` /
`ai_model_version` / `editor` / `version`。据此把十几轮 UA 变体打进真实端点并读回
解析结果，才定位到「`wakatime/` 开头会被当模型」这条规则。前几版 README 里
「面板是否点亮无法验证」的说法就此作废。


## [1.2.1] — 2026-11-20

### 修复

- **`dsh/<ver>` 段在真实宿主进程里一直是缺的**：`detectHostVersion()` 里用了
  `require('node:fs')`，但本插件是 ESM（`package.json` 的 `"type": "module"`）。
  TypeScript 不报错、tsc 原样保留、vitest（vite 转译）里 `require` 恰好可用，
  178 个测试全绿，而宿主进程里 `typeof require === 'undefined'`——调用抛
  ReferenceError 被 catch 吞成空串，UA 静默少一段。生产证据：宿主发出的活心跳是
  `…node/24.22.0 deepseek/4.1-flash-eco`（无 `dsh/`），而同一版本的手工探针是
  `…deepseek/4.1-flash-eco dsh/0.2.2-rc.5`。现改为静态 `import`，并补两条回归守卫：
  一条静态扫描 `src/` 里不得出现 `require(` 调用，一条在**真 ESM 子进程**里跑
  构建产物断言 `dsh/<ver>` 非空。已实测把 `require` 塞回去会让守卫立刻变红。

## [1.2.0] — 2026-11-20

### 修复

- **Operating Systems 面板显示 `Unknown OS`**：UA 缺官方模板里的括号段。WakaTime 从
  `User-Agent` 解析 OS（`userAgentSystemEnd` 找不到 `(` 就返回 -1），旧 UA
  `dsh/1.0.0 dsh-wakatime/1.0.0` 没有括号，于是整段统计落到 `Unknown OS`。现按官方
  模板 `wakatime/<ver> (<OS>-<core>-<platform>) …` 生成，OS 名用**小写**、arch 用
  `x86_64` / `aarch64`——取值来自本账号 `user_agents` 端点里 50 条官方 CLI 的真实样本，
  大小写不一致会多出一个新条目而不是并入已有归类。
- **Models 面板一直空白**：WakaTime 的心跳结构里**没有** `ai_model` 字段（官方
  `pkg/heartbeat/heartbeat.go` 的 AI 字段只有 `ai_line_changes` / `ai_cached_input_tokens`
  / `ai_session` / `ai_subscription_plan` / `ai_input_tokens` / `ai_output_tokens` /
  `ai_prompt_length`），模型归属是服务端从 UA 解析出来的。旧 UA 里没有任何模型 token，
  所以面板永远空。现从宿主消息的 `message.source.model`（`ModelMessageSource`）读取模型 id，
  按官方 `aiModelUserAgentToken` 规则归一化后写进 UA：
  `deepseek-v4.1-flash-eco` → `deepseek/4.1-flash-eco`、`gpt-4o` → `gpt/4o`。
  识别不出 family 的（无版本号的 `dsh-opendesign-go`、`deepseek-chat`）该段直接省略，
  不发无效 token。
- **`ai_line_changes` 从未上报，发出的是不存在的字段**：旧实现给 write / edit 心跳塞
  `line_additions` / `line_deletions`，而官方心跳结构里没有这两个字段，服务端直接忽略，
  WakaTime 的 AI 行数统计因此一直缺数据。现改为官方字段 `ai_line_changes`
  （= 增行 + 删行），`lines` 保留。
- **`user_agent` 只发在 HTTP 头，没写进心跳**：批量上报时一个头无法区分不同会话、不同
  模型的条目。官方心跳结构有 `user_agent` JSON 字段，现逐条写入（`enqueue()` 统一打戳，
  三个构造点都不会漏），HTTP 头跟随本批第一条的 UA。

### 变更

- **UA 里的版本不再手写**：旧的 `dsh/1.0.0 dsh-wakatime/1.0.0` 是硬编码字面量，包已经
  发到 1.1.0 而它停在 1.0.0。现由 `build.mjs` 在 tsc 之后把 `package.json` 的版本注入
  `lib/user-agent.js`，宿主版本则从宿主进程入口路径探测（插件直接 `require`
  `@deepseek-ai/dsh/package.json` 会 `MODULE_NOT_FOUND`，能解析到的 `dsh-session` 只是
  插件自己的 devDependency，版本是错的）。两者都取不到时对应段省略，不填假版本。
- 新增 `src/user-agent.ts`（UA 构造 + 模型 token 归一化 + 宿主版本探测），
  178 个测试（新增 8 个：token 归一化、括号段形状、OS/arch 词汇、无效模型省略、
  宿主版本缺失回退、模型身份透传、逐条 UA 打戳）。

### 已验证

- 真实 `heartbeats.bulk` 上报返回 `201`，该 UA 已出现在 `user_agents` 端点（54 条中的
  最新一条）。
- 本地 mock 端点抓包确认：每条心跳的 `user_agent` 逐条存在，HTTP 头与载荷一致，
  `line_additions` / `line_deletions` 已消失，`ai_line_changes` 出现在 write 心跳上。

### 验证边界（1.2.2 已推翻部分结论）

- 当时写的是「面板是否点亮无法验证」。**1.2.2 找到了通道**：`user_agents` 端点可读，
  且返回服务端解析结果（`ai_model` / `editor`），据此才发现本版的 UA 形状会让服务端
  把 `wakatime` 当成模型——所以这一版其实是错的，修正见 1.2.2。
- 仍然读不到的：`operating_systems`、`editors`、`ai_models`、`machine_names`、
  `summaries`（403/404）。OS 与 Machines 两个面板的实际归属仍只能看面板。


## [1.1.0] — 2026-11-20

### 已知问题

- WakaTime 自 2026-10 起对**读端点**（`/users/current`、`/users/current/projects`、`/users/current/heartbeats`）使用插件 key 一律返回 `403 API Keys are only for plugins`。心跳**写**端点 `heartbeats.bulk` 不受影响。本插件的「项目名称」候选下拉因此移除。

### 其他

- **包名改回 `dsh-wakatime`**：11-16 统一改名时选了 `dsh-wakatime-plugin`，但该名
  自 2026-10-03 起已被另一位作者的插件占用（npm 0.5.2，`JularDepick`），我们不是
  maintainer，`npm publish` 会被直接拒绝。`dsh-wakatime` 是本仓库 2026-08-26 的初始
  包名，现仍 404 可用，故改回。同步了 `package.json` name / repository / homepage /
  bugs、`cordis.patch.yml` 的 id 与 name、client 身份回退字面量、测试夹具、两份 README、
  以及 profile 的依赖键 / `dsh.profile.bundles` / lockfile importer / 注册行 / 软链接。
  **已存配置不丢**：profile patch 的 `config` 块原地保留（api_key 等原值未动）。
- **仓库名同步为 `dsh-wakatime`**：GitHub（`dsh-plugin-collection/dsh-wakatime`）与
  Gitea（`dsh-plugins/dsh-wakatime`）均已改名，旧路径各自保留 301 / 重定向，已推出去
  的 clone 与链接不会失效。本地工作目录仍为 `dsh-wakatime-plugin`（改名会使正在运行的
  会话 cwd 与 change-ledger 绑定失效，故留待单独处理）。
- **重写了提交历史，清除工作邮箱与内网地址**：11 个提交的作者带的是工作邮箱
  （仓库本地 git identity 长期未改，每次提交都把它重新带进来），4 个 Gitea 合并
  提交的正文带内网 `Reviewed-on` 行。
  两者都已公开在 GitHub。仓库当时 0 fork / 0 star / 0 watcher，无外部依赖，故用
  `git filter-repo` 重写：作者统一为 `WuJiaoJue <103944313+WuJiaoJue@users.noreply.github.com>`，
  并删除正文里的内网 `Reviewed-on` 行。**文件内容无任何变化**（重写前后 tree 哈希相同），
  唯一代价是全部提交哈希改变、需要 force push；已推出去的旧 clone 需重新拉取。
  仓库本地 `user.name/email` 同时改为 GitHub 账号，杜绝再次引入。

### 修复

- **改名后 client entry 不激活（`duplicate factory registration`）**：11-16 的统一改名只覆盖了
  host 与 manifest，client 侧的工厂注册 id、`plugins.bundle.config` 槽位 key、`configForms`
  条目 id、settings 命名空间仍留在旧名 `dsh-wakatime`。web boot 以新包名加载 bundle、工厂却
  注册旧 id，invalidate 按包名清不掉旧工厂，二次执行即抛重复注册；宿主侧 `ENTRY_ID` 同病，
  会让 WebUI 保存的配置行被静默忽略。现改为**构建期从 `package.json` 注入包名**
  （`src/client/plugin-id.ts` + esbuild define），这组标识单一来源、不可能再各自漂移；
  并新增「身份一致性」守卫用例（包名 = host name = client PLUGIN_ID = bundle 注册 id）。

- **配置字段整片失效（会导致静默断流）**：标了 `.volatile()` 的字段由宿主以 `Object.freeze({ get })` 的 ref **对象**交付，旧代码当裸值用，导致
  `api_url` 拼出非法 URL（请求未发出）、`heartbeat_interval_ms` 被 Node 当成 1ms、
  `include_*=false` 恒为真、`project_name`/`language` 整个不发、`cache_limit` 永不裁剪。
  现在入口与设置文档层统一解包并按类型校验，不合格回退默认值并告警。
- **坏 key 静默断流**：`config.api_key` 形状不对（对象）时被当作有效值，`Authorization`
  变成 `base64("[object Object]:")`，服务端恒 401 并触发 5 分钟跳过发送；失败又只在
  debug 下打印。现在三层解析只接受非空字符串，并跳过该层继续回退。
- **逐条 400 静默丢数据**：`heartbeats.bulk` 外层恒 202，逐条失败此前完全不可见。
  现在解析逐条状态码：4xx 永久失败（丢弃并告警带原因），429/5xx 回缓存重试。
- **重复上报**：某批传输失败时，此前会把这批之前**已入库**的心跳也写回缓存，
  下次冲刷整批重发。现在只回写确实没落库的集合。
- **可重试的数据被当永久失败丢弃**：外层成功但逐条 429/5xx 时，可重试集合曾未回写缓存。
- **同文件读写互相覆盖**：pending 缓冲只以 entity 为键，5 秒内先 `edit` 后 `read`
  会让 read 把 edit 的 `category` / `is_write` / 行数覆盖掉。合并键改为 `entity + category`。
- **缓存超限无声删除**：以前按写入顺序裁掉最新 N 行之外的部分，且不留痕迹。
  现在按**时间**裁剪，并告警「最旧的 N 条已被丢弃（from → to）」。
- **构建产物残留**：`tsc` 不删除已消失源文件的产物，删掉的模块仍留在 `lib/` 里可被
  require。构建前清空 `lib/`。
- **构建环境坏了却伪装成成功**：`npx tsc` 在依赖缺失时会去装同名的废弃包 `tsc@2.0.4`
  并只打印一句话。改用本地 `node_modules/.bin/tsc`，缺失时非零退出。
- `typescript` 从来不在依赖列表里（构建能成纯属环境巧合），现声明为 devDependency。
- 网络错误丢失 `cause`：`TypeError: fetch failed` 无法区分 DNS/重置/证书/宿主改写。
  现在展开 `error.cause`，并透传原始错误对象。
- 心跳时间取的是**处理时刻**而非事件时间戳，会污染按时段统计的时长。

### 新增

- **代理设置**：设置页新增「代理地址」与「不走代理的地址」。优先级
  **设置页 → 环境变量 → `~/.wakatime.cfg` → 直连**，某层值非法时跳过并告警；
  `none`/`direct` 强制直连。启动日志会打印当前生效来源。
- **AI token 口径对齐**：新增上报 `ai_cached_input_tokens`（缓存命中的输入）。
  宿主的 `inputTokens` 只含未命中部分，此前长上下文会话被低估两个数量级。
- **shell 类别判定**：`bash`/`pwsh` 不再一律记为 `building`，改为按命令内容判定
  （`ls`/`grep` 记 `browsing`、`git` 记 `coding`、`pnpm test` 记 `running tests` 等）。
  实测账号内 98.7% 的「构建时间」并非构建。
- **命令心跳的 entity 可配置**：新增「终端应用名」（默认 `Terminal`），
  不再把整条命令原文当 entity（曾散成 5158 个实体）。
- 设置页「项目名称」/「语言」改为带候选的输入框（语言候选为内置常量）。

### 变更

- 上报失败、逐条拒绝、缓存丢弃一律告警并**同时写宿主日志与 console**（此前只在 debug 下打印）。
- 常态成功行只进宿主 logger，console 仅保留异常。
- `apply()` 打印构建产物指纹（artifact mtime + pid），用于确认热重载是否真的换入。

### 移除

- 「项目名称」远程候选下拉及其 host 代理路由（依赖的读端点已 403）。

## [1.0.0] — 初始版本

- WakaTime 心跳上报：工具调用、用户消息、assistant 消息
- 工具 → category 映射、文件语言推断、git 项目/分支探测、依赖清单
- 本地失败缓存与重试、并发冲刷串行化
- WebUI 设置页（api_key / api_url / 心跳间隔 / 各追踪开关 / 缓存 / 调试）
