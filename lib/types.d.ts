/**
 * WakaTime heartbeat payload
 */
export interface WakaTimeHeartbeat {
    entity: string;
    type: 'file' | 'domain' | 'app';
    category?: string;
    time: number;
    project?: string;
    project_root_count?: number;
    branch?: string;
    language?: string;
    dependencies?: string[];
    lines?: number;
    /**
     * 由 GenAI 增删的行数（官方字段 `ai_line_changes`）。
     *
     * 与 `lines` 语义不同：`lines` 是「文件共有多少行」，`ai_line_changes` 是
     * 「这次 AI 改动增删了多少行」。WakaTime 的 AI 行数统计只认后者。
     * 早前本插件发的是自造的 `line_additions` / `line_deletions`——官方心跳结构里
     * **不存在**这两个字段（`wakatime-cli` 的 Heartbeat 只有 `ai_line_changes`
     * 与 `human_line_changes`），服务端直接忽略，等于白算。
     */
    ai_line_changes?: number;
    /** 由人工键入增删的行数（官方字段 `human_line_changes`；本插件不采集，故不发）。 */
    human_line_changes?: number;
    is_write?: boolean;
    /** GenAI 指标（WakaTime 心跳可选字段）：本次会话 id */
    ai_session?: string;
    /** 距上一心跳消耗的输入 token */
    ai_input_tokens?: number;
    /**
     * 缓存命中的输入 token（官方字段 `ai_cached_input_tokens`）。
     *
     * 为什么要单独上报：宿主的 TokenUsage 是互斥分量，`inputTokens` 只是未命中部分。
     * 只在 `ai_input_tokens` 里报未命中，长上下文会话会被低估两个数量级
     * （实测某会话缓存命中占计费输入的 98%+）。上报后 WakaTime 侧的 AI Tokens
     * 才与本地 context 面板/账单口径可比。
     */
    ai_cached_input_tokens?: number;
    /** 距上一心跳消耗的输出 token */
    ai_output_tokens?: number;
    /** 距上一心跳的用户提示字符数 */
    ai_prompt_length?: number;
    /**
     * 本心跳所属的 User-Agent（官方心跳结构里有这个 JSON 字段）。
     *
     * 为什么必须逐条带：WakaTime 的 **Editors / Operating Systems / Models** 三个
     * 面板都从 UA 解析（服务端解析代码不开源，行为以官方 CLI 为参照）。批量上报时
     * HTTP 头只有一个 UA，服务端是否会把它落到数组里每条心跳上并无保证；显式逐条
     * 带上才是确定行为。构造见 `user-agent.ts`。
     */
    user_agent?: string;
}
/**
 * Diff calculation result
 */
export interface DiffResult {
    lines: number;
    lineAdditions: number;
    lineDeletions: number;
}
/**
 * WakaTime API error
 */
export declare class WakaTimeError extends Error {
    /**
     * @param message - 面向日志的错误描述。
     * @param options - 透传给 Error 的选项；`{ cause }` 用于保留底层网络错误的原始
     *   对象，别让「展开成文本」变成「丢弃现场」。
     */
    constructor(message: string, options?: ErrorOptions);
}
/**
 * WakaTime authentication error
 */
export declare class WakaTimeAuthError extends WakaTimeError {
    constructor(message: string);
}
/**
 * WakaTime rate limit error
 */
export declare class WakaTimeRateLimitError extends WakaTimeError {
    constructor(message: string);
}
/**
 * DSH tool name to WakaTime category mapping
 * 严格遵循 PRD 3.2 映射表
 *
 * `bash` / `pwsh` 不在这张表里：它们的类别由命令本身判定（见 category.ts）。
 * 此前固定映射到 `building`，实测账号里 5281 条 shell 心跳中真正在构建的只有
 * 0.5%，等于把「查看文件」全记成「构建」。
 */
export declare const TOOL_CATEGORY_MAP: Record<string, string>;
/**
 * MCP tools that map to debugging category
 */
export declare const MCP_DEBUGGING_PREFIX = "mcp__langfuse__";
/**
 * Tools that are considered write operations
 */
export declare const WRITE_TOOLS: Set<string>;
/**
 * File extension to language mapping
 */
export declare const EXTENSION_LANGUAGE_MAP: Record<string, string>;
/**
 * Maximum file size for diff calculation (lines)
 */
export declare const MAX_DIFF_LINES = 10000;
/**
 * WakaTime 对心跳各字符串字段的长度上限。
 *
 * 全部是线上对 `/users/current/heartbeats.bulk` 逐条实测得到（不是文档值）：
 * 超限或空串的条目会拿到逐条 400，而批量接口外层仍是 HTTP 202 —— 不裁剪就是
 * 看不见、也不会重试的静默丢数据。
 * - entity：`Field must be between 1 and 2083 characters long.`
 * - project / branch：`Field must be between 1 and 1024 characters long.`
 * - language / dependency：未触发过报错，按同档 1024 保守裁剪。
 *
 * 「between 1 and N」意味着**空串同样被拒**，所以这些字段要么给合法值、
 * 要么整个不发（见 tracker 的写入处），不能图省事传 ''。
 */
export declare const HEARTBEAT_FIELD_LIMITS: {
    readonly entity: 2083;
    readonly project: 1024;
    readonly branch: 1024;
    readonly language: 1024;
    readonly dependency: 1024;
};
/**
 * 把任意来源的值裁剪进某个字段的长度上限。
 *
 * @param value - 原始值（非字符串一律视为「没给」）。
 * @param max - 该字段上限，取自 {@link HEARTBEAT_FIELD_LIMITS}。
 * @returns 去首尾空白后的值；超限时保留前缀并以 `...` 结尾，总长不超过 max；
 *   空白或非字符串输入返回空串——调用方据此决定「不发这个字段」。
 */
export declare function clampField(value: unknown, max: number): string;
/**
 * 把任意字符串裁剪成合法的 WakaTime entity。
 *
 * @param value - 原始 entity 候选。
 * @returns 裁剪后的 entity；空白输入返回空串（空 entity 会被服务端 400 拒绝，
 *   调用方必须丢弃这条心跳）。
 */
export declare function clampEntity(value: string): string;
//# sourceMappingURL=types.d.ts.map