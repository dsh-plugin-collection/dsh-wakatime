/**
 * 声明面守卫：`package.json` 里三份关于内核代次的声明必须互相咬合。
 *
 * 为什么需要它：本仓有三处各写一遍「支持到哪一代」——`engines.dsh`、每个
 * `@deepseek-ai/dsh-*` 的 `peerDependencies`、以及 `devDependencies` 的钉版。
 * 它们没有任何机制互相对账，漂起来的后果是分开的两种假象：
 *
 *  - **范围写了、dev 没升**：单测跑在旧代 API 形状上，而 esbuild 会把
 *    `devDependencies` 那一份 client 包内联进插件产物，线上跑新代内核、
 *    产物里封着的却是旧代包。差异表现为「本地绿、线上偏」。
 *  - **dev 升了、范围没写**：`engines.dsh` 决定内核装不装这个插件，
 *    漏写的那一代上插件被硬 skip，用户那边直接消失。
 *
 * 实测漂过一次：代次已登记到 0.2.2 线、peer 范围也覆盖它，而 `devDependencies`
 * 仍钉在 0.2.1-rc.2（落后三代）。所以下面第 1 条是这套守卫的主判据：
 * **dev 钉的必须落在声明的末条款里**，而不只是「被 `engines.dsh` 里某条旧条款覆盖」。
 * 「落在末条款里」与「等于末条款下界」不是一回事，差在哪见第 1 条的注释。
 *
 * 判据全部取自 `package.json` 本身，代次清单从 `engines.dsh` 解析，
 * 不在别处再抄一份——两份列表一定漂。
 *
 * @module test/manifest
 */
import { describe, it, expect } from 'vitest';
import semver from 'semver';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
  name: string;
  engines: { node: string; dsh: string };
  peerDependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};

const SCOPE = '@deepseek-ai/';
/** 参与对账的内核包：peer 与 dev 两侧都按这个前缀筛。 */
const KERNEL_PREFIXES = [`${SCOPE}dsh-agent`, `${SCOPE}dsh-client-ui-primitives`, `${SCOPE}dsh-session`];
/**
 * 只在 dev 侧钉版、没有 peer 条目的内核包。
 *
 * 为什么单独一组：本仓不向 `dsh-settings` 要类型（它只被 smoke 与 client 的
 * 宿主侧用到），所以没有 peer；但它同样是 `devDependencies` 里的一枚内核钉版，
 * 会随代次一起走。漏掉它的后果就是「三条对上了、第四条漂了」——而第 3 条那句
 * 「每个 dsh-\* 都钉在同一代」本来就该覆盖它，此前只覆盖了三条。
 */
const DEV_ONLY_KERNEL_PACKAGES = [`${SCOPE}dsh-settings`];
/** 全部参与代次对账的内核包：有 peer 的三枚 + 只在 dev 侧的一枚。 */
const ALL_KERNEL_PACKAGES = [...KERNEL_PREFIXES, ...DEV_ONLY_KERNEL_PACKAGES];

/** `engines.dsh` 的每一代下界，按声明顺序。 */
function declaredLowerBounds(range: string): string[] {
  return range
    .split('||')
    .map((clause) => clause.match(/>=\s*([0-9][^<\s]*)/)?.[1]?.trim())
    .filter((v): v is string => Boolean(v));
}

/** `engines.dsh` 的每一条 clause（原样，含上下界），按声明顺序。 */
function declaredClauses(range: string): string[] {
  return range
    .split('||')
    .map((clause) => clause.trim())
    .filter(Boolean);
}

const bounds = declaredLowerBounds(pkg.engines.dsh);
const lastBound = bounds.at(-1);
const lastClause = declaredClauses(pkg.engines.dsh).at(-1);

describe('package.json 的内核代次声明', () => {
  it('engines.dsh 能解析出至少一代', () => {
    expect(bounds.length).toBeGreaterThan(0);
    expect(lastBound).toBeTruthy();
    expect(lastClause).toBeTruthy();
  });

  it('devDependencies 的钉版落在 engines.dsh 的末条款里', () => {
    // 主判据。只验「被 `engines.dsh` 覆盖」抓不到本次要防的漂移：整条范围里
    // 每一条旧条款都可能罩住一个落后三代的钉版。
    //
    // **为什么判据是「落在末条款里」而不是「等于末条款下界」**：后者在登记新 rc
    // 时会当场报错，而那正是本仓最常做的一件事。1.3.0 把尾条款写成
    // `>=0.3.0-rc.1 <0.4.0-0` 并在 rc.1 上验过三面；内核出 rc.2 之后 dev 线要
    // 跟着走，`0.3.0-rc.2` 却「不等于」`0.3.0-rc.1`。尾条款的语义本就是
    // **同 tuple 内向后放行**（issue #44 把这条范围登记为本仓的双松范本），
    // 所以 dev 走在下界之后是登记动作，不是漂移。
    //
    // 原来那次漂移仍然抓得住，见下面两条 fixture。
    for (const name of ALL_KERNEL_PACKAGES) {
      const pin = pkg.devDependencies[name];
      expect(pin, `${name} 不在 devDependencies 里`).toBeTruthy();
      expect(semver.validRange(pin)).toBeTruthy();
      expect(
        semver.satisfies(pin, lastClause as string, { includePrerelease: true }),
        `${name} 钉在 ${pin}，不落在 engines.dsh 的末条款 ${lastClause} 里`,
      ).toBe(true);
    }
  });

  it('守卫没有因为放宽判据而变松（fixture 复算）', () => {
    // 判据从「等于下界」改成「落在末条款里」是一次放宽，必须证明它没把要防的
    // 漂移一起放掉：把 1.3.0 之前的真实声明与钉版喂进同一个判据。
    const driftedRange = '>=0.2.1-rc.2 <0.2.2-0 || >=0.2.2-alpha.2 <0.2.3-0';
    const driftedPin = '0.2.1-rc.2';
    // ① 漂移钉版不落在末条款里 → 新判据抓得住。
    expect(
      semver.satisfies(driftedPin, declaredClauses(driftedRange).at(-1) as string, { includePrerelease: true }),
      '漂移钉版竟然落在末条款里，判据白改了',
    ).toBe(false);
    // ② 同一钉版却被整条范围罩住 —— 这正是旧写法「被某个范围覆盖」抓不到它的原因。
    expect(semver.satisfies(driftedPin, driftedRange, { includePrerelease: true })).toBe(true);
    // ③ 反向对照：本次 rc.1 → rc.2 的动作在同一个判据下应当是 pass，
    //    且 rc.1 用户不因 dev 线前移而被挡在门外。
    const tail = '>=0.3.0-rc.1 <0.4.0-0';
    expect(semver.satisfies('0.3.0-rc.2', tail, { includePrerelease: true })).toBe(true);
    expect(semver.satisfies('0.3.0-rc.1', tail, { includePrerelease: true })).toBe(true);
  });

  it('每个 @deepseek-ai/dsh-* 都钉在同一代（一条内核线）', () => {
    const pins = ALL_KERNEL_PACKAGES.map((name) => pkg.devDependencies[name]);
    expect(new Set(pins).size, `dsh-* devDependencies 出现多代：${pins.join(', ')}`).toBe(1);
  });

  it('dsh-* 的 devDependencies 钉具体版本，不写范围', () => {
    // 范围写在 peer 上，具体版本钉在 dev 上；dev 侧写成范围会让
    // 「本仓单测跑在哪一代」重新变成一个区间。
    for (const name of ALL_KERNEL_PACKAGES) {
      const pin = pkg.devDependencies[name];
      expect(semver.valid(pin), `${name} = ${pin} 不是精确版本`).toBe(pin);
    }
  });

  it('每个 dsh-* 的 devDependencies 钉版都被自己的声明范围覆盖', () => {
    for (const name of ALL_KERNEL_PACKAGES) {
      const pin = pkg.devDependencies[name];
      expect(
        semver.satisfies(pin, pkg.engines.dsh, { includePrerelease: true }),
        `${name} = ${pin} 不落在 engines.dsh 内`,
      ).toBe(true);
      // peer 只对有 peer 条目的三枚成立；`dsh-settings` 只在 dev 侧。
      if (!KERNEL_PREFIXES.includes(name)) continue;
      const peer = pkg.peerDependencies[name];
      expect(peer, `${name} 没有 peerDependencies 条目`).toBeTruthy();
      expect(
        semver.satisfies(pin, peer, { includePrerelease: true }),
        `${name} = ${pin} 不落在它自己的 peer 范围内`,
      ).toBe(true);
    }
  });

  it('dsh-* 的 peer 范围与 engines.dsh 逐字相同', () => {
    // 两份声明打架时，内核读 engines.dsh、包管理器读 peer，
    // 于是一个说支持、另一个说不支持。
    for (const name of KERNEL_PREFIXES) {
      expect(pkg.peerDependencies[name], `${name} 的 peer 范围与 engines.dsh 不一致`).toBe(pkg.engines.dsh);
    }
  });

  it('非 dsh 的宿主包：dev 钉版落在自己的 peer 范围内', () => {
    for (const name of [`${SCOPE}cordis`, `${SCOPE}schemastery`]) {
      const pin = pkg.devDependencies[name];
      const peer = pkg.peerDependencies[name];
      expect(pin, `${name} 不在 devDependencies 里`).toBeTruthy();
      expect(peer, `${name} 不在 peerDependencies 里`).toBeTruthy();
      // dev 侧是范围（~4.2.0 / ~3.20.0），取它的下界当作实际会装到的版本判。
      const lower = semver.minVersion(pin)?.version;
      expect(lower, `${name} = ${pin} 解不出下界`).toBeTruthy();
      expect(
        semver.satisfies(lower as string, peer, { includePrerelease: true }),
        `${name} 的下界 ${lower} 不落在 peer 范围 ${peer} 内`,
      ).toBe(true);
    }
  });

  it('engines.dsh 的上界不会让旧尾条款冒充覆盖新一代', () => {
    // `<0.2.3-0` 同时挡住 0.2.3 与 0.3.0 两条线。新一代必须自带尾条款，
    // 否则它会落进上一条的 `<0.2.3-0` 里被静默拒掉。
    const majors = new Set(bounds.map((b) => semver.major(b)));
    expect(majors.has(0), '本仓声明里应当存在 0.x 代').toBe(true);
    for (const major of majors) {
      const clause = pkg.engines.dsh
        .split('||')
        .map((c) => c.trim())
        .find((c) => c.includes(`>=${major}.`));
      expect(clause, `0.${major} 线没有对应尾条款`).toBeTruthy();
      expect(/<\s*0\./.test(clause as string), `0.${major} 线的尾条款缺少上界`).toBe(true);
    }
  });
});
