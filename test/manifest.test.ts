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
 * **dev 钉的必须是声明末代**，而不只是「被某个范围覆盖」。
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

/** `engines.dsh` 的每一代下界，按声明顺序。 */
function declaredLowerBounds(range: string): string[] {
  return range
    .split('||')
    .map((clause) => clause.match(/>=\s*([0-9][^<\s]*)/)?.[1]?.trim())
    .filter((v): v is string => Boolean(v));
}

const bounds = declaredLowerBounds(pkg.engines.dsh);
const lastBound = bounds.at(-1);

describe('package.json 的内核代次声明', () => {
  it('engines.dsh 能解析出至少一代', () => {
    expect(bounds.length).toBeGreaterThan(0);
    expect(lastBound).toBeTruthy();
  });

  it('devDependencies 钉的末代 == engines.dsh 声明的末代', () => {
    // 主判据。只验「被某个范围覆盖」抓不到本次要防的漂移：
    // 旧范围的下界是 0.1.2-rc.1，钉 0.2.1-rc.2 同样满足它。
    for (const name of KERNEL_PREFIXES) {
      const pin = pkg.devDependencies[name];
      expect(pin, `${name} 不在 devDependencies 里`).toBeTruthy();
      expect(semver.validRange(pin)).toBeTruthy();
      expect(
        semver.satisfies(pin, lastBound as string, { includePrerelease: true }),
        `${name} 钉在 ${pin}，而 engines.dsh 的末代下界是 ${lastBound}`,
      ).toBe(true);
    }
  });

  it('每个 @deepseek-ai/dsh-* 都钉在同一代（一条内核线）', () => {
    const pins = KERNEL_PREFIXES.map((name) => pkg.devDependencies[name]);
    expect(new Set(pins).size, `dsh-* devDependencies 出现多代：${pins.join(', ')}`).toBe(1);
  });

  it('dsh-* 的 devDependencies 钉具体版本，不写范围', () => {
    // 范围写在 peer 上，具体版本钉在 dev 上；dev 侧写成范围会让
    // 「本仓单测跑在哪一代」重新变成一个区间。
    for (const name of KERNEL_PREFIXES) {
      const pin = pkg.devDependencies[name];
      expect(semver.valid(pin), `${name} = ${pin} 不是精确版本`).toBe(pin);
    }
  });

  it('每个 dsh-* 的 devDependencies 钉版都被自己的声明范围覆盖', () => {
    for (const name of KERNEL_PREFIXES) {
      const pin = pkg.devDependencies[name];
      expect(
        semver.satisfies(pin, pkg.engines.dsh, { includePrerelease: true }),
        `${name} = ${pin} 不落在 engines.dsh 内`,
      ).toBe(true);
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