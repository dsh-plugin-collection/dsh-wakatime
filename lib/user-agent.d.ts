/**
 * User-Agent 构造与 AI 模型 token 归一化。
 *
 * WakaTime 侧有三个面板**不是**由心跳字段直接驱动的，而是从 `user_agent`
 * 字符串里解析出来的（官方 `wakatime-cli` 的 `pkg/ai/ai.go` 与
 * `pkg/heartbeat/heartbeat.go` 的 `UserAgent`）：
 *
 *  - **Editors**：括号后的第一个 product token；
 *  - **Operating Systems**：`(...)` 括号段里的 `OS-core-platform`；
 *  - **Models / AI Coding**：UA 里的**模型 token**（心跳结构里根本没有
 *    `ai_model` 字段，只有 `ai_line_changes` 等 7 个 AI 字段）。
 *
 * 早先本插件发的是 `dsh/1.0.0 dsh-wakatime/1.0.0`——没有括号段，也没有模型
 * token，于是 Operating Systems 落到 `Unknown OS`、Models 面板永远空白
 * （Editors 反而正常，因为第一个 product 被当作 editor 了）。
 *
 * 本模块按官方模板补齐：
 *
 * ```
 * wakatime/<ver> (<OS>-<core>-<platform>) <runtime> <editor> [<model-token>]
 * ```
 *
 * `wakatime/` 前缀是硬要求：官方 `splitUserAgent()` 只在串以 `wakatime/`
 * 开头时才把前半段当 header（含 OS 括号），否则整串都当 products，OS 段
 * 就解析不出来。
 *
 * @module dsh-wakatime/user-agent
 */
/**
 * 模型 token 归一化 —— 逐条移植官方 `aiModelUserAgentToken`。
 *
 * 服务端靠这个 token 把心跳归到某个 model family（`claude/3-5-sonnet-…`、
 * `gpt/4o` 等）。规则比想象的挑剔，例如：
 *
 *  - `deepseek-v4.1-flash-eco` → `deepseek/4.1-flash-eco`
 *  - `gpt-4o`                   → `gpt/4o`
 *  - `claude-3-5-sonnet-…`      → `claude/3-5-sonnet-…`
 *  - `dsh-opendesign-go`        → `''`（无数字段 → 识别不出，宁可不发）
 *
 * 空串必须**不**拼进 UA：发出一个识别不出的 token 只会污染 user_agents
 * 表，而不会点亮任何面板。
 *
 * @param model - 宿主提供的模型 id（`message.source.model`）。
 * @param complexity - 可选复杂度后缀（本插件不采集，留空）。
 * @returns 归一化后的 token；识别不出时返回空串。
 */
export declare function aiModelToken(model: string, complexity?: string): string;
export declare function detectHostVersion(): string;
/**
 * 取本插件对外用的 User-Agent（每次调用都重新拼）。
 *
 * UA 里的模型 token 由调用方传入（心跳层持有「最近一次模型」缓存），这里不
 * 自己做状态管理——同一进程里不同会话的模型可能不同，缓存该由会话侧决定。
 *
 * @param model - 当前会话最近一次使用的模型 id；空/未知识别不出时 UA 不含模型段。
 */
export declare function currentUserAgent(model?: string): string;
/** 构造 UA 所需的运行时信息；全部可注入，便于测试。 */
export interface UserAgentParts {
    /** 宿主版本（`dsh/<ver>` 中的版本）；空串表示探测失败，UA 中省略该段。 */
    hostVersion: string;
    /** 本插件版本。 */
    pluginVersion: string;
    /** 模型 id（可为空：识别不出时不拼 token）。 */
    model?: string;
    /** 复杂度后缀（一般留空）。 */
    complexity?: string;
    /** Node 运行时版本，默认取 `process.versions.node`。 */
    nodeVersion?: string;
    /** 平台，默认取 `process.platform`。 */
    platform?: NodeJS.Platform;
    /** CPU 架构，默认取 `process.arch`；会按官方词汇表映射（x64 → x86_64）。 */
    arch?: string;
    /** 内核版本，默认取 `os.release()`。 */
    kernelRelease?: string;
}
/**
 * 拼 User-Agent。
 *
 * 形状（**实测形状**，不是照抄官方模板，原因见下）：
 *
 * ```
 * <modelToken|dsh/0.0.0> dsh/<hostVer> (<OS>-<core>-<platform>) node/<ver> dsh-wakatime/<pluginVer>
 * ```
 *
 * ## 为什么不是官方模板
 *
 * 官方 `wakatime-cli` 的模板是 `wakatime/%s (%s-%s-%s) %s %s`，本插件最初也照抄了
 * 它。但 `user_agents` 端点会返回**服务端对每条 UA 的解析结果**（`ai_model` /
 * `ai_model_version` / `editor`），实测十几种变体后得到两条硬结论：
 *
 *  1. **UA 以 `wakatime/<ver>` 开头时，服务端把 wakatime 自己当成模型**：
 *     `ai_model='Wakatime'`、`ai_model_version=<插件版本>`，后面的模型 token 全被
 *     忽略。照抄官方模板必然得到这个结果——Models 面板显示的会是 `Wakatime`。
 *  2. **模型 token 放在首位才能被识别**：
 *     `deepseek/4.1-flash-eco dsh/<v> (linux-…) node/<v> dsh-wakatime/<v>`
 *     → `ai_model='DeepSeek'`、`ai_model_version='4.1-flash-eco'`、`editor='Dsh'`。
 *
 * 代价：没有 `wakatime/` 头，官方 `splitUserAgent` 切不出 header；但实测括号段
 * 仍被服务端识别（它对 `(linux-…-x86_64)` 做子串匹配），`editor` 则要靠在末尾
 * 放 `dsh-wakatime/<ver>` 才回落成 `Dsh`——所以末尾那个 token **不能省**。
 *
 * ## 无模型时
 *
 * 模型识别不出（如 `dsh-opendesign-go` 没有版本号）时，首位放 `dsh/<hostVer>`：
 * 宁可让这条心跳不计入任何模型，也不发一个解析不了的 token（那只会往
 * `user_agents` 表里灌垃圾条目）。宿主版本探测不到时用 `0.0.0` 占位——它必须
 * 占住首位（否则括号段会落到首位、被当成模型名），又明显不是真版本号。
 *
 * @param parts - 见 {@link UserAgentParts}。
 * @returns 单行 UA 字符串。
 */
export declare function buildUserAgent(parts: UserAgentParts): string;
/** 取本插件版本：构建期注入值优先，未注入时回退 `0.0.0`（测试环境）。 */
export declare function pluginVersion(): string;
//# sourceMappingURL=user-agent.d.ts.map