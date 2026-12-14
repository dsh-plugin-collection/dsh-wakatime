#!/usr/bin/env node
/**
 * 真机冒烟：把本插件挂进一棵**真的** `@deepseek-ai/dsh` 内核树，冷启动后判三面。
 *
 * 为什么要有它：`npm test` 跑的是假 ctx（`test/integration.test.ts` 的 `makeFakeCtx`），
 * 它证明的是「本插件的代码在目标代次的类型形状下自洽」，证明不了「这代内核真会把它挂起来」。
 * 两者之间隔着三件只有真内核才会做的事：跑 `engines.dsh` 门禁、解析 `inject`、
 * 以及按真实事件派发把插件业务代码跑起来。
 *
 * 三面与判据（判据取自声明，不取自今天的实测）：
 *
 *  | 面 | 判据 | 为什么这么判 |
 *  |---|---|---|
 *  | gate | `evaluatePluginCompatibility` 返回 `undefined` | 用**被测那一代自己的** app-boot 判，且对 `engines.dsh` 里**每一代**都判一遍——只判末代证明不了下界没被改坏 |
 *  | mount | 插件条目的 loader 状态为 `active` | `pending` 与 `failed` 在 cordis 眼里同形（见下），所以还要读 `missing` 才知道缺的是什么 |
 *  | function | 心跳真的 POST 到本地 mock WakaTime | 走真实入口：`agent/status` → `session/event` → `agent/status` idle 触发冲刷。绕过入口直调内部函数测的是自己写的假代码 |
 *
 * ⚠️ **`pending` 与 `failed` 不可分辨**：`inject` 是模块级静态数组，任一项拿不到整条
 * fiber 就不激活，而「缺服务」与「服务名写错」报出来的形状一样。所以 mount 面红了要读
 * `missing`，别直接下「这代不支持」的结论。
 *
 * 隔离：`DSH_HOME` 指向本次临时目录（不设它，内核会按真实 `~/.dsh` 落盘，
 * 「冒烟」就变成往开发机上写垃圾）；插件放**实体副本**而不是挂仓库目录，
 * 否则插件目录就是解析根，它会 import 自己 `node_modules` 里那份宿主包，
 * 「被测代次」当场失真。
 *
 * 用法：
 *   node scripts/smoke-kernel.mjs                 # 冒烟 engines.dsh 声明的末代
 *   node scripts/smoke-kernel.mjs --version 0.2.2-rc.5
 *   node scripts/smoke-kernel.mjs --keep          # 保留内核树与 DSH_HOME
 *
 * 退出码：0 全绿 / 1 有红 / 2 有未判定（未判定绝不静默算过）。
 *
 * @module scripts/smoke-kernel
 */
import { spawnSync } from 'node:child_process';
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync,
  readdirSync as readDir, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve as resolvePath } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createServer } from 'node:http';

const ROOT = resolvePath(import.meta.dirname, '..');
const SCOPE = '@deepseek-ai/';

/** cordis `FiberState`（`lib/types/fiber.d.ts`）；数字枚举，别硬编码语义。 */
const FIBER_STATE = ['PENDING', 'LOADING', 'ACTIVE', 'FAILED', 'DISPOSED', 'UNLOADING'];

// ---------------------------------------------------------------------------
// 参数
// ---------------------------------------------------------------------------

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const valueOf = (name) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : undefined;
};

const manifest = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

/**
 * `engines.dsh` 的每一代下界。
 *
 * 从声明里取，不在别处再抄一份清单——两份列表一定漂。末代即换线目标。
 */
function declaredGenerations(range) {
  return range.split('||').map((clause) => {
    const m = clause.match(/>=\s*([0-9][^<\s]*)/);
    return m ? m[1].trim() : null;
  }).filter(Boolean);
}

const generations = declaredGenerations(manifest.engines.dsh);
const version = valueOf('version') ?? generations.at(-1);
const keep = flag('keep');

if (!version) {
  console.error('读不出 engines.dsh 的下界，也没传 --version');
  process.exit(2);
}

console.log(`dsh-wakatime@${manifest.version} → 内核 ${version}`);
console.log(`engines.dsh 声明的代次：${generations.join(', ')}`);

// ---------------------------------------------------------------------------
// 内核树（缺则装；装完迭代补齐 --legacy-peer-deps 跳过的 peer）
// ---------------------------------------------------------------------------

const TREE = resolvePath(
  valueOf('tree') ?? join(tmpdir(), `dsh-wk-smoke-${version}`),
);

function readPj(dir) {
  const p = join(dir, 'package.json');
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
}

function npm(args, timeout = 900_000) {
  return spawnSync('npm', args, { cwd: TREE, encoding: 'utf8', timeout });
}

/**
 * 补齐树里全部 `@deepseek-ai/*` 声明的 peer。
 *
 * `--legacy-peer-deps` 不装 peer，而内核把不少兄弟包声明成 peer 而不是 dependency
 * （实测 `cordis-plugin-group`、`dsh-scope`、`dsh-session-data` 等 19 个）。
 * 版本按**声明方的 peer 范围**向 registry 求解，不套 dsh 的版本号：
 * `cordis-plugin-*` 走自己的 1.x 版本线，套 0.3.x 会直接 ETARGET。
 */
function backfillPeers() {
  const scoped = (dir) => {
    const base = join(dir, '@deepseek-ai');
    return existsSync(base) ? readDir(base).map((e) => SCOPE + e) : [];
  };
  for (let round = 1; round <= 10; round++) {
    const missing = new Map();
    for (const name of scoped(join(TREE, 'node_modules'))) {
      const pj = readPj(join(TREE, 'node_modules', name));
      if (!pj?.peerDependencies) continue;
      const meta = pj.peerDependenciesMeta || {};
      for (const [dep, range] of Object.entries(pj.peerDependencies)) {
        if (!dep.startsWith(SCOPE) || meta[dep]?.optional) continue;
        if (existsSync(join(TREE, 'node_modules', dep))) continue;
        if (!missing.has(dep)) missing.set(dep, new Set());
        missing.get(dep).add(range);
      }
    }
    if (missing.size === 0) return { rounds: round, installed: 0 };
    const specs = [];
    for (const [dep, ranges] of missing) {
      let picked = null;
      for (const range of ranges) {
        const r = npm(['view', `${dep}@${range}`, 'version'], 120_000);
        const out = (r.stdout || '').trim();
        if (r.status === 0 && out && !out.includes('No matching version')) {
          picked = out.split('\n').pop().trim();
          break;
        }
      }
      if (picked) specs.push(`${dep}@${picked}`);
    }
    if (specs.length === 0) return { rounds: round, installed: 0, unresolved: [...missing.keys()] };
    const r = npm(['i', '--no-audit', '--no-fund', '--save-exact', '--legacy-peer-deps', ...specs]);
    if (r.status !== 0) return { rounds: round, failed: (r.stderr || r.stdout || '').slice(-800) };
  }
  return { rounds: 10, failed: 'peer 补齐未收敛' };
}

if (!existsSync(join(TREE, 'node_modules', SCOPE + 'dsh/package.json'))) {
  console.log(`装内核树 ${TREE} …`);
  mkdirSync(TREE, { recursive: true });
  writeFileSync(join(TREE, 'package.json'), `${JSON.stringify({ name: 'dsh-wakatime-smoke', private: true, version: '0.0.0', type: 'module' }, null, 2)}\n`);
  const r = npm(['i', '--no-audit', '--no-fund', '--save-exact', '--legacy-peer-deps', `${SCOPE}dsh@${version}`]);
  if (r.status !== 0) {
    console.error('内核树装不起来（记未判定，不记红）：\n', (r.stderr || r.stdout || '').slice(-1500));
    process.exit(2);
  }
  const bf = backfillPeers();
  console.log(`peer 补齐：${bf.rounds} 轮${bf.failed ? `，失败 ${bf.failed}` : ''}`);
} else {
  console.log(`复用内核树 ${TREE}`);
}

const NM = join(TREE, 'node_modules');

// ---------------------------------------------------------------------------
// gate 面：用被测那一代自己的 app-boot 判声明
// ---------------------------------------------------------------------------

/** 按实际落点找 app-boot（纯 npm 安装会把它嵌到 dsh/node_modules 下）。 */
function findBootEntry(root) {
  const tried = [];
  const queue = [join(root, 'node_modules')];
  const seen = new Set();
  while (queue.length) {
    const dir = queue.shift();
    if (seen.has(dir) || !existsSync(dir)) continue;
    seen.add(dir);
    const cand = join(dir, SCOPE + 'dsh-app-boot', 'lib', 'index.js');
    tried.push(cand);
    if (existsSync(cand)) return { entry: cand, tried };
    for (const e of readDir(dir)) {
      if (e.startsWith('.')) continue;
      const p = join(dir, e);
      if (!p.endsWith('@deepseek-ai') && !existsSync(join(p, 'node_modules'))) continue;
      queue.push(p.endsWith('@deepseek-ai') ? p : join(p, 'node_modules'));
    }
  }
  return { entry: null, tried };
}

const { entry: bootEntry } = findBootEntry(TREE);
const gate = { rows: [], verdict: '' };

if (bootEntry === null) {
  gate.verdict = 'UNDETERMINED';
  gate.notes = ['树里找不到 dsh-app-boot/lib/index.js'];
} else {
  const bootModule = await import(pathToFileURL(bootEntry).href);
  for (const gen of generations) {
    let result;
    try {
      result = bootModule.evaluatePluginCompatibility(manifest, {}, gen);
    } catch (error) {
      result = { thrown: String(error) };
    }
    const met = result === undefined;
    gate.rows.push({ generation: gen, met, detail: met ? '' : JSON.stringify(result) });
  }
  const bad = gate.rows.filter((r) => !r.met);
  gate.verdict = bad.length === 0 ? 'GREEN' : 'RED';
  if (bad.length) gate.notes = bad.map((r) => `${r.generation}: ${r.detail}`);
}

// ---------------------------------------------------------------------------
// mount + function 面：真冷启动
// ---------------------------------------------------------------------------

const HOME = mkdtempSync(join(tmpdir(), 'dsh-wk-smoke-home-'));
const PROFILE = join(HOME, 'profiles', 'smoke');
const PROFILE_NM = join(PROFILE, 'node_modules');

/** 本地 mock WakaTime：只收 heartbeats.bulk，记下收到的每一条。 */
const received = [];
const mock = createServer((req, res) => {
  let body = '';
  req.on('data', (chunk) => { body += chunk; });
  req.on('end', () => {
    let parsed = null;
    try { parsed = JSON.parse(body); } catch { /* 非 JSON 也记下来 */ }
    received.push(parsed);
    res.writeHead(202, { 'content-type': 'application/json' });
    res.end('{}');
  });
});
await new Promise((r) => mock.listen(0, '127.0.0.1', r));
const mockUrl = `http://127.0.0.1:${mock.address().port}`;

process.env.WAKATIME_API_KEY = 'smoke-key';
process.env.WAKATIME_API_URL = mockUrl;
process.env.DSH_HOME = HOME;
process.env.DSH_TELEMETRY_DISABLED = '1';

const run = { verdict: '', notes: [] };

try {
  // profile 的 node_modules：整个 @deepseek-ai 目录软链过去，别逐包
  // （逐包软链会让几十个包报 could not be resolved，而在内核树内 createRequire 全部解析成功）。
  mkdirp(PROFILE_NM);
  for (const entry of readDir(NM)) {
    if (entry === '.bin' || entry.startsWith('.')) continue;
    const src = join(NM, entry);
    if (entry.startsWith('@')) {
      mkdirp(join(PROFILE_NM, entry));
      for (const child of readDir(src)) symlinkSafe(join(src, child), join(PROFILE_NM, entry, child));
      continue;
    }
    symlinkSafe(src, join(PROFILE_NM, entry));
  }

  // 插件放实体副本：挂仓库目录时插件目录就是解析根，会 import 自己那份宿主包。
  const copy = join(PROFILE_NM, manifest.name);
  mkdirp(copy);
  for (const f of ['package.json', 'cordis.patch.yml', 'icon.svg']) {
    if (existsSync(join(ROOT, f))) cpSync(join(ROOT, f), join(copy, f));
  }
  for (const d of ['lib', 'locale', 'assets']) {
    if (existsSync(join(ROOT, d))) cpSync(join(ROOT, d), join(copy, d), { recursive: true });
  }

  writeFileSync(join(PROFILE, 'cordis.yml'), '[]\n');
  const offHmr = join(HOME, 'off.patch.yml');
  // hmr 行要求真实启动器给的 appReady；这里只要干净装配，显式关掉。
  writeFileSync(offHmr, '- id: hmr\n  disabled: true\n');

  // 覆盖层：把心跳端点指到本次的 mock。
  //
  // 为什么不靠插件自带 cordis.patch.yml 里的 `!!js process.env.WAKATIME_API_URL`：
  // 那条表达式在本脚本里实测**没生效**（设了 process.env 之后插件照样发往
  // https://wakatime.com，报的是 TLS 握手断开的错）。原因没深挖，判据只需要
  // 「端点确实打到了 mock」，所以用一层后置 patch 直接写死，别再依赖那条表达式。
  // 注意 patch 是**整份替换** config 而不是合并，所以这里必须把字段写全。
  const override = join(HOME, 'override.patch.yml');
  writeFileSync(override, [
    `- id: ${manifest.name}`,
    '  config:',
    '    api_key: smoke-key',
    `    api_url: ${mockUrl}`,
    // none ＝强制直连。留空会回落到 ~/.wakatime.cfg 的代理，而本机的代理
    // 会把发往 127.0.0.1 的请求也带走，mock 于是收到一个 TLS 握手断开的错。
    "    proxy_url: none",
    "    no_proxy: ''",
    '    heartbeat_interval_ms: 60000',
    "    project_name: ''",
    "    language: ''",
    '    app_entity: Terminal',
    '    include_tool_calls: true',
    '    include_user_messages: false',
    '    include_assistant_messages: false',
    '    cache_heartbeats: true',
    '    cache_limit: 100',
    '    debug: true',
    '',
  ].join('\n'));

  const baseDir = findScopedDir(TREE, 'dsh-base');
  const layers = [
    baseDir ? join(baseDir, 'cordis.patch.yml') : null,
    join(copy, 'cordis.patch.yml'),
    offHmr,
    override,
  ].filter((f) => f && existsSync(f));

  const bootModule = await import(pathToFileURL(bootEntry).href);
  const patches = layers.flatMap((f) => bootModule.loadOverlayPatches('dsh-wk-smoke', f));

  const ctx = await bootModule.boot('dsh-wk-smoke', join(PROFILE, 'cordis.yml'), patches, (c) => {
    c.provide('profileContext', {
      name: 'smoke', dir: PROFILE, patchPath: join(PROFILE, 'cordis.patch.yml'),
      installAnchor: TREE, startedBundles: [], cwd: HOME, home: HOME, overlays: [],
    });
  });

  // --- mount 面 -------------------------------------------------------------
  const entries = collectEntryStates(ctx);
  const mine = entries.filter((e) => e.id === manifest.name || e.entry.includes(manifest.name));
  run.entryCount = entries.length;
  run.entry = mine[0] ?? null;
  if (mine.length === 0) {
    run.verdict = 'RED';
    run.notes.push(`registry 里没有 ${manifest.name} 的 fiber（共 ${entries.length} 个服务 fiber）`);
  } else if (mine.some((e) => e.state !== 'ACTIVE')) {
    run.verdict = 'RED';
    run.notes.push(mine.map((e) => `${manifest.name} fiber 状态 = ${e.state}`).join('; '));
  }

  // --- function 面：走真实入口把心跳打出去 -----------------------------------
  if (run.verdict !== 'RED' && ctx.agents) {
    const sessionId = `wk-smoke-${Date.now().toString(36)}`;
    const handle = await ctx.agents.create({ sessionId, meta: { cwd: HOME } });
    const agent = handle?.agent ?? handle;

    // 0.2.3-alpha.3 起 `ctx.emit()` 把监听器的同步错误合并成一个 AggregateError 抛出
    // （升级指南 v0.2.3-alpha.3/cordis-emit-error-isolation）。所以这里要把 errors
    // 摊开打出来：只报 "one or more listeners failed" 分辨不出是哪个监听器的锅。
    const emit = (name, ...args) => {
      try { ctx.emit(name, ...args); } catch (error) {
        const parts = error?.errors ? [...error.errors].map((e) => String(e).slice(0, 200)) : [String(error)];
        run.notes.push(`emit ${name} 抛错 ${parts.length} 条：${parts.join(' ⫸ ')}`);
      }
    };

    emit('agent/status', { agent, status: 'running' });
    for (let i = 0; i < 3; i++) {
      emit('session/event', agent.session, {
        type: 'tool/call',
        data: { turn: 1, step: i, callId: `call-${i}`, name: 'read', arguments: JSON.stringify({ file_path: `/path/smoke-${i}.ts` }) },
      });
    }
    await sleep(150);
    emit('agent/status', { agent, status: 'idle' });

    // 等到条数**稳定**为止（连续 50ms 无新增），上限 5s。
    // 「第一条到了就算过」会在最后几条还在途时收工，报告里的条数就偏小；
    // 而 idle 冲刷是 fire-and-forget，到达顺序本来就不保证。
    let last = -1;
    for (let t = 0; t < 100 && received.length !== last; t++) { last = received.length; await sleep(50); }
    // 数**心跳条数**，不是 POST 次数：heartbeats.bulk 一次可以带一批，
    // 数 POST 会把「3 条一次送达」报成「1 条」。
    const batches = received.filter((b) => Array.isArray(b));
    run.heartbeats = batches.reduce((n, b) => n + b.length, 0);
    run.batches = batches.length;
    run.sample = batches.flat();
    if (run.heartbeats === 0) {
      run.functionVerdict = 'RED';
      run.notes.push('心跳一条都没到 mock（agent/status → session/event → idle 这条真实入口没走通）');
    } else {
      run.functionVerdict = 'GREEN';
    }
    // 上面三条 emit 各带一条 `SessionSeq must be a non-negative safe integer, got NaN`：
    // 那是**内核**其它 session/event 监听器在抛（SessionSeq 由 dsh-session 等包构造，
    // 本仓 src/ 零命中），成因是这里喂的是合成事件、没带 seq。不是插件的锅，
    // 但它会淹在噪音里，所以记下来当已知项。
  } else {
    run.functionVerdict = 'UNDETERMINED';
    run.notes.push('内核没有 ctx.agents，无法驱动 agent/status');
  }

  if (!run.verdict) run.verdict = run.functionVerdict === 'GREEN' ? 'GREEN' : (run.functionVerdict || 'UNDETERMINED');
} catch (error) {
  run.verdict = 'RED';
  run.notes.push(`冷启动抛错：${error instanceof Error ? error.stack : String(error)}`);
} finally {
  mock.close();
}

// ---------------------------------------------------------------------------
// 报告
// ---------------------------------------------------------------------------

function mkdirp(dir) {
  if (!existsSync(dir)) spawnSync('mkdir', ['-p', dir]);
}
function symlinkSafe(src, dest) {
  if (existsSync(dest) || isBrokenLink(dest)) rmSync(dest, { force: true });
  symlinkSync(src, dest, 'dir');
}
function isBrokenLink(p) {
  try { readdirSync(p); return false; } catch { return existsSync(p); }
}
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function findScopedDir(root, name) {
  const queue = [join(root, 'node_modules')];
  const seen = new Set();
  while (queue.length) {
    const dir = queue.shift();
    if (seen.has(dir) || !existsSync(dir)) continue;
    seen.add(dir);
    const cand = join(dir, SCOPE + name);
    if (existsSync(cand)) return cand;
    for (const e of readDir(dir)) {
      if (e.startsWith('.')) continue;
      const p = join(dir, e);
      if (e === '@deepseek-ai') queue.push(p);
      else if (existsSync(join(p, 'node_modules'))) queue.push(join(p, 'node_modules'));
    }
  }
  return null;
}

/**
 * 读每个插件 fiber 的生命周期状态（mount 面的判据来源）。
 *
 * 两条实测出来的坑：
 *
 *  1. `ctx.registry.values()` 给的是**服务**（`{name, callback, fibers, Config}`），
 *     不是条目。fiber 挂在每个服务的 `fibers.map` 上，而那是一张 **Map**，
 *     用 `Object.keys` 读会得到空数组——于是「插件没挂上」会被误判成「树里没有这一行」。
 *  2. app-boot 的 `captureStartupComposition` 只存在于 `lib/types/startup-diagnostics.d.ts`，
 *     `lib/index.js` 的 58 个运行时导出里**没有它**（0.3.0-rc.1 实测）。
 *     所以别照类型声明去调，会拿到 `is not a function`。
 */
function collectEntryStates(ctx) {
  const out = [];
  for (const service of ctx.registry.values()) {
    for (const [sn, fiber] of service.fibers?.map ?? []) {
      out.push({
        id: service.name,
        sn,
        uid: fiber.uid,
        state: FIBER_STATE[fiber.state] ?? `?${fiber.state}`,
        entry: fiber.entry?.id ?? fiber.entry?.name ?? '',
      });
    }
  }
  return out;
}

const exitCode = [gate.verdict, run.verdict].some((v) => v === 'RED') ? 1
  : [gate.verdict, run.verdict].some((v) => v === 'UNDETERMINED' || v === '') ? 2 : 0;

console.log('\n=== gate ===');
for (const r of gate.rows) console.log(`  ${r.met ? '✅' : '❌'} ${r.generation}${r.detail ? ` → ${r.detail}` : ''}`);
for (const n of gate.notes ?? []) console.log(`     ${n}`);
console.log(`  判定：${gate.verdict || 'UNDETERMINED'}`);

console.log('\n=== mount + function ===');
for (const n of run.notes) console.log(`  ${n}`);
if (run.entry) console.log(`  fiber 状态：${run.entry.state}（uid=${run.entry.uid}，共 ${run.entryCount} 个服务 fiber）`);
if (run.heartbeats !== undefined) {
  const entities = (run.sample ?? []).map((h) => h.entity);
  console.log(`  mock 收到心跳：${run.heartbeats} 条（${run.batches} 次 bulk 请求）${entities.length ? `，entity：${entities.join(' , ')}` : ''}`);
}
if (run.sample) console.log(`  首条样例：${JSON.stringify(run.sample).slice(0, 200)}`);
console.log(`  判定：${run.verdict || 'UNDETERMINED'}`);

console.log(`\n退出码 ${exitCode}（0 全绿 / 1 有红 / 2 有未判定）`);
console.log(`内核树：${TREE}${keep ? '' : '（--keep 可保留）'}`);
console.log(`DSH_HOME：${HOME}`);

if (!keep) {
  rmSync(HOME, { recursive: true, force: true });
}

process.exit(exitCode);