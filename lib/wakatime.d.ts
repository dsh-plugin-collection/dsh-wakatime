import { WakaTimeHeartbeat } from './types.js';
/**
 * 单条心跳被服务端拒绝的记录。
 *
 * 存在的理由：`heartbeats.bulk` 是「整体 2xx + 逐条状态码」的协议——一条被拒时
 * HTTP 状态仍是 202，只看 `response.ok` 会把 24/25 成功的批次和 0/25 成功的批次
 * 判成同一件事。没有这个结构，任何逐条失败都是不可观测的。
 */
export interface RejectedHeartbeat {
    /** 在该批次 payloads 中的下标，调用方据此把坏条目从重试集合里剔除。 */
    index: number;
    /** 该条目自己的状态码（201 之外即被拒）。 */
    status: number;
    /** 服务端给出的原因摘要，仅用于日志。 */
    detail: string;
    /** 400 之类的校验失败：同一条载荷重试也必然再失败，不该回写缓存。 */
    permanent: boolean;
}
/**
 * 把 fetch 抛出的错误展开成一行可诊断的文本。
 *
 * `TypeError: fetch failed` 本身信息量为零：undici 把真正的原因放在 `error.cause`
 * 里（ECONNRESET / ENOTFOUND / EAI_AGAIN / SELF_SIGNED_CERT_IN_CHAIN / 具体 syscall）。
 * 丢掉 cause 就等于把「进程内网络路径坏了」和「服务端有问题」写成同一句话，
 * 排查只能靠猜——本次间歇断流就是这样卡住十几分钟的。
 *
 * @param error - fetch / 隧道抛出的原始错误。
 * @returns 形如 `TypeError: fetch failed（cause: ECONNRESET / read / syscall=read）`。
 */
export declare function describeNetworkError(error: unknown): string;
/** 一次批量上报的结果。 */
export interface HeartbeatSendResult {
    accepted: number;
    rejected: RejectedHeartbeat[];
}
/** WakaTime HTTP 客户端配置 */
export interface WakaTimeClientConfig {
    api_key: string;
    api_url: string;
    /** 单次 HTTP 请求超时（毫秒），默认 10000 */
    timeout_ms?: number;
    /**
     * ~/.wakatime.cfg 里配置的代理（`proxy = http://host:port`）。
     * 由调用方注入而不是在这里读文件，客户端因此保持无文件系统依赖、可单测。
     */
    cfg_proxy?: string;
    /**
     * 设置页「代理地址」。非空时**优先级最高**，覆盖环境变量与 cfg。
     * 特殊值 `none` 表示强制直连（用来临时绕过坏掉的代理，不必改环境或 cfg 文件）。
     */
    proxy_url?: string;
    /**
     * 设置页「不走代理的地址」。非空时覆盖 `NO_PROXY` 环境变量与宿主默认的表。
     * 语义与宿主 `dsh-http-proxy` 的 `bypassesProxy` 一致（见该包 policy.d.ts）。
     */
    no_proxy?: string;
}
/**
 * `proxy_url` 的直连哨兵值。
 *
 * 为什么需要它：留空表示"沿用环境变量 / cfg"，而用户常常需要一个明确的"这次不走代理"
 * ——尤其是代理抖动时。给一个可读的字面量比再加一个布尔字段更容易在配置里看懂。
 */
export declare const PROXY_NONE = "none";
/**
 * 设置项里写的 `no_proxy` 是否可以被采用。
 *
 * @param value - 设置页提交的值（可能是 ref 对象、null 等任意形状）。
 * @returns 规范化后的串；不可用时为 undefined，表示"这一层没给"。
 */
export declare function usableNoProxy(value: unknown): string | undefined;
/**
 * 解析本进程应使用的出口代理。
 *
 * 优先级（高一档覆盖低一档，**只有显式给了才往下退**）：
 *   1. 设置页 `proxy_url`（用户在 WebUI 里改的，最直观也最该优先）；
 *   2. 环境变量 `HTTPS_PROXY` / `https_proxy` / `HTTP_PROXY` / `http_proxy`
 *      （代表"这次启动明确要求的网络路径"，也是 DSH 自己全部出网的口径）；
 *   3. `~/.wakatime.cfg` 的 `[settings] proxy`——wakatime-cli 读的就是它，
 *      插件不读就会成为同机上唯一不走代理的那条链路。
 *
 * `proxy_url` 支持两个显式值：`none` 强制直连；`direct` 同义。
 * 非法 URL（比如漏了 `http://`）不会被静默采用，而是**跳过该层继续往下退**，
 * 并通过 {@link resolveProxy} 的 `ignored` 告诉调用方，避免"配了却没生效"。
 *
 * @param env - 进程环境（默认 process.env，便于测试注入）。
 * @param cfgProxy - ~/.wakatime.cfg 的 proxy 值（可为空串）。
 * @param setting - 设置页提交的 proxy_url 原始值（任意形状）。
 * @returns 生效的代理（null＝直连）、来源标记，以及被忽略的层。
 */
export declare function resolveProxy(env?: Record<string, string | undefined>, cfgProxy?: string, setting?: unknown): {
    proxy: string | null;
    source: 'setting' | 'env' | 'cfg' | 'direct' | 'none';
    ignored?: string;
};
/**
 * 把代理 URL 里的凭据抹掉，用于日志与错误消息。
 *
 * 为什么必须有这一层：`http://user:pass@host:port` 是合法的代理写法，
 * 而诊断日志（启动时的「网络出口 …」、设置变更后的重打）是给人看的，
 * 直接拼进消息就等于把密码写进日志文件，还会随 bug report 外流。
 *
 * 保留协议、匿名化的用户名、主机与端口——排障需要知道"走的是哪台代理"，
 * 但不需要知道"用什么身份"。
 *
 * @param proxyUrl - 原始代理 URL；null / 空串原样返回。
 * @returns 脱敏后的 URL；解析失败时返回 `<无法解析的代理地址>`（绝不回显原文）。
 */
export declare function maskProxyUrl(proxyUrl: string | null): string | null;
/**
 * 只要代理 URL 的薄封装。
 *
 * @param env - 进程环境。
 * @param cfgProxy - cfg 里的 proxy 值。
 * @param setting - 设置页的值。
 * @returns 代理 URL；null 表示直连。
 */
export declare function resolveProxyUrl(env?: Record<string, string | undefined>, cfgProxy?: string, setting?: unknown): string | null;
/**
 * 某个目标主机是否应当走这条代理。
 *
 * NO_PROXY 的支持范围比"整串相等"宽一点：支持 `*`、前导点/前缀匹配
 * （`.example.com` 与 `example.com` 都能匹配子域），并忽略空项——
 * 原实现只做 `includes(host)`，`NO_PROXY=.corp.example` 这类常见写法形同失效。
 *
 * @param proxyUrl - 已解析的代理，null 表示不用代理。
 * @param targetHost - 目标主机名。
 * @param noProxy - NO_PROXY 原始串。
 */
export declare function shouldUseProxy(proxyUrl: string | null, targetHost: string, noProxy?: string): boolean;
export declare class WakaTimeClient {
    private apiKey;
    private baseUrl;
    private userAgent;
    /** 本机名（Machines 面板的归属来源，经 `X-Machine-Name` 头发送）。 */
    private machineName;
    private retryAfter;
    private authFailRetryAfter;
    private proxyUrl;
    /** 生效的不走代理表：设置项优先，其次 NO_PROXY 环境变量。 */
    private noProxy;
    /** 生效代理的来源（setting / env / cfg / direct / none），供日志与诊断。 */
    private proxySource;
    /** 解析过程中被忽略的配置层（供上层一次性告警后清空）。 */
    private configDiagnostics;
    private requestTimeoutMs;
    constructor(config: WakaTimeClientConfig);
    /**
     * Update client config (called when settings change from WebUI)
     */
    updateConfig(config: Pick<WakaTimeClientConfig, 'api_key' | 'api_url' | 'timeout_ms' | 'cfg_proxy' | 'proxy_url' | 'no_proxy'>): void;
    /**
     * 取走「配置层被忽略」的诊断信息。
     *
     * 读取即清空：这些消息由上层在合适的时机（启动、设置变更）打一次，
     * 每次请求都重复打印会把真正的告警淹掉。
     *
     * @returns 自上次调用以来累积的消息；没有则为空数组。
     */
    takeConfigDiagnostics(): string[];
    /**
     * 当前生效代理的描述，用于启动日志。
     *
     * @returns 形如 `经代理 http://host:port（来源：设置页）` 或 `直连（来源：无配置）`。
     */
    describeProxy(): string;
    /**
     * `X-Machine-Name` 头；机器名取不到时返回空对象（不发这个头）。
     *
     * 值必须 URL 转义：官方 CLI 用 `url.QueryEscape`，主机名里的非 ASCII
     * 字符若不转义会直接破坏请求头。
     */
    private machineHeader;
    sendHeartbeat(payload: WakaTimeHeartbeat): Promise<HeartbeatSendResult>;
    sendHeartbeats(payloads: WakaTimeHeartbeat[]): Promise<HeartbeatSendResult>;
    /**
     * 解析 heartbeats.bulk 的【逐条】结果。
     *
     * 该端点的契约是「外层 2xx + 内层逐条状态码」：
     * `{"responses": [[{"data":{"id":"…"}}, 201], [{"errors":{"entity":["…"]}}, 400], …]}`，
     * 整批被拒时外层依然是 202。只判 `response.ok` 会把 0/25 成功和 25/25 成功
     * 读成同一件事——被拒的心跳既不重试也不留缓存，等于永久静默丢数据。
     *
     * 响应形状不认识时（网关改写、非 JSON、缺 responses）保守按「全部接受」处理：
     * 宁可少报一次拒绝，也不把已经落库的数据当坏数据反复重投。
     *
     * @param response - 已确认外层 2xx 的响应（body 未被读过）。
     * @param count - 本批 payloads 条数，用于把下标映射回心跳。
     */
    private parseBulkResult;
    /**
     * Fetch via HTTP(S) proxy using CONNECT tunnel.
     * 整个隧道（CONNECT + 实际请求）共享同一个超时：到时销毁 socket 并拒绝，
     * 避免挂起的代理让 flush 永不返回。
     * @param url - 目标绝对地址。
     * @param body - 请求体（心跳批量上报的 JSON）。
     */
    private fetchWithProxy;
}
//# sourceMappingURL=wakatime.d.ts.map