/**
 * 插件配置的规范化：解包 volatile ref + 逐字段类型校验 + 回退默认值。
 *
 * 为什么必须有这一层（两次线上事故的共同根因）：
 * 标记 `.volatile()` 的字段由宿主以 cosmokit 的 volatile ref 交付给插件，形状是
 * `Object.freeze({ get: () => value, [write]: … })` —— **是对象，不是值**。
 * `dsh-settings` 自己消费 config 前也先做 `isVolatile(v) ? plainConfig(v.get()) : v`
 * （见其 `plainConfig`），可见"交来的不是裸值"是宿主的既定契约，不是异常。
 *
 * 未规范化时会发生什么（都是实测，不是推测）：
 * - `api_key` 是对象 → `btoa(obj + ':')` = base64("[object Object]:") → 服务端恒 401
 *   → 触发 authFailRetryAfter（5 分钟跳过发送）→ 心跳只进本地缓存并被裁掉，
 *   静默断流一整周。
 * - `api_url` 是对象 → `` `${api_url}/api/v1` `` 拼出非法 URL → `new URL()` 直接
 *   抛 `Invalid URL`，请求根本没发出去。
 * - `heartbeat_interval_ms` 是对象 → `setInterval(fn, NaN)` → Node 把 delay 当 1ms
 *   （Node 侧行为在隔离进程复现过：delay 非数字 → 1 秒触发 915 次并打
 *   "Timeout duration was set to 1"）。注意证据强度：宿主进程日志里从未出现该警告，
 *   所以这里只断言「按 1ms 跑」是 Node 对非法 delay 的既定行为，不断言它必然在宿主内发生，
 *   也不把任何 CPU 数字归因给它——重启并规范化配置后宿主 CPU 仍在 240% 量级，
 *   说明瓶颈不在这里。
 * - `include_*` 是对象 → truthy → **设置里的 false 被无视**，该关的追踪照发。
 * - `project_name` / `language` 是对象 → 上报时这两个字段被当成空值整个不发
 *   → 数据落进"无项目 / 无语言"。
 * - `cache_limit` 是对象 → `lines.length > 对象` 恒 false → 缓存永不裁剪。
 *
 * 私有 `write` symbol 在插件侧拿不到，因此用鸭子类型识别 ref（`{ get(): unknown }`）：
 * 本插件没有任何字段本身是带 `get` 方法的对象，不会误判。
 *
 * @module dsh-wakatime/config-value
 */
import type { Config } from './index.js';
/**
 * 判断并解包一个 cosmokit volatile ref。
 *
 * @param value - 任意来源的配置值。
 * @param depth - 内部递归深度上限，防止畸形值造成死循环。
 * @returns 解包后的裸值；不是 ref 时原样返回。
 */
export declare function plainValue(value: unknown, depth?: number): unknown;
/** 一个字段被判为不可用时的记录，用于聚合告警。 */
export interface DegradedField {
    field: keyof Config;
    /** 只报形状与类型，绝不报值：api_key 等槽位可能承载凭据。 */
    shape: string;
}
/** 数值字段的合法闭区间（与 index.ts 里 Schema 的 min/max 必须一致，共用这一份）。 */
export declare const NUMBER_RANGES: Partial<Record<keyof Config, [number, number]>>;
/**
 * 配置字段的默认值——**唯一来源**。
 *
 * Schema 用它取 `.default()`，规范化失败时也回退到这里，两处不可能漂移；
 * 早先两处各写一份字面量，正是这类问题难查的原因之一。
 */
export declare const CONFIG_DEFAULTS: Config;
/** 解包后按 string 取值；非字符串（含空白值本身合法）记为不可用。 */
export declare function readString(value: unknown, fallback: string, field?: keyof Config, degraded?: DegradedField[]): string;
/** 解包后按有限数值取值，并要求落在 {@link NUMBER_RANGES} 声明的区间内。 */
export declare function readNumber(value: unknown, field: keyof Config, fallback: number, degraded?: DegradedField[]): number;
/** 解包后按 boolean 取值。 */
export declare function readBoolean(value: unknown, field: keyof Config, fallback: boolean, degraded?: DegradedField[]): boolean;
/**
 * 规范化宿主交来的整份配置。
 *
 * @param raw - apply() 收到的 config（字段可能是 volatile ref 对象）。
 * @returns 全部字段都是可用裸值的新对象，以及需要回退的字段清单。
 */
export declare function normalizeConfig(raw: unknown): {
    config: Config;
    degraded: DegradedField[];
};
/**
 * 规范化设置文档里的一行（只覆盖文档实际提交的字段）。
 *
 * 与 {@link normalizeConfig} 的区别有两点：
 * 1. 文档行里缺席的字段必须保持 runtime 现值，不能拿默认值去覆盖——
 *    `redactSecrets` 后的 api_key 就是故意缺席的。
 * 2. 提交了但形状不可用的字段【不写进 partial】，而不是写成现值。
 *    这样调用方的 `Object.assign(runtime, partial)` 只反映真正被改动的字段，
 *    降级情况单独走 degraded 告警，不会出现"赋值了却什么都没变"的假动作。
 *
 * @param raw - describe() 行里的 value（字段可能是 volatile ref 对象）。
 * @returns 可合并进 runtime 的部分配置与不可用字段清单。
 */
export declare function normalizeDocument(raw: unknown): {
    partial: Partial<Config>;
    degraded: DegradedField[];
};
//# sourceMappingURL=config-value.d.ts.map