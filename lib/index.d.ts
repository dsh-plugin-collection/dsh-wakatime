import type { Context } from '@deepseek-ai/cordis';
import Schema from '@deepseek-ai/schemastery';
export declare const name = "dsh-wakatime";
export declare const inject: string[];
/**
 * 0.2.0 配置迁移：`Config` 用 `.volatile()` 标记用户可调字段，
 * 内核自动把 Config 投影成设置页（ns = Loader 条目 id = `dsh-wakatime`）。
 * 不再需要 `ctx.settings.register()`（该 API 在 0.1.7 已删除）。
 *
 * 注意：`.volatile()` 意味着宿主把字段以 volatile ref **对象**交给 apply()，
 * 因此所有使用点都必须先经 config-value.ts 规范化，不能直接当值读。
 */
export interface Config {
    api_key: string;
    api_url: string;
    /**
     * 出口代理地址（`http://host:port`）。非空时优先级最高，覆盖环境变量与
     * `~/.wakatime.cfg`；填 `none` / `direct` 表示强制直连。
     * 留空＝沿用环境变量 → cfg 的回退链（见 wakatime.ts 的 resolveProxy）。
     */
    proxy_url: string;
    /**
     * 不走代理的地址表（逗号分隔）。非空时覆盖 `NO_PROXY` 环境变量。
     * 语义同宿主 `dsh-http-proxy`：`example.com` 也匹配其子域，支持 `*` 与 `.suffix`。
     */
    no_proxy: string;
    heartbeat_interval_ms: number;
    project_name: string;
    language: string;
    /**
     * shell / 会话类心跳（`type: 'app'`）上报的 entity —— 即「这次活动发生在哪个应用上」。
     * 默认 `Terminal`，对齐 wakatime-cli 对 app 类型 entity 的定义（应用名，不是命令行）。
     * 空白值按默认值处理：entity 为空会被服务端逐条 400 拒收（校验是 "between 1 and 2083"）。
     */
    app_entity: string;
    include_tool_calls: boolean;
    include_user_messages: boolean;
    include_assistant_messages: boolean;
    cache_heartbeats: boolean;
    cache_limit: number;
    debug: boolean;
}
export declare const Config: Schema<Schemastery.ObjectS<NoInfer<{
    api_key: Schema<string, string, "volatile-defined">;
    api_url: Schema<string, string, "volatile-defined">;
    proxy_url: Schema<string, string, "volatile-defined">;
    no_proxy: Schema<string, string, "volatile-defined">;
    heartbeat_interval_ms: Schema<number, number, "volatile-defined">;
    project_name: Schema<string, string, "volatile-defined">;
    language: Schema<string, string, "volatile-defined">;
    app_entity: Schema<string, string, "volatile-defined">;
    include_tool_calls: Schema<boolean, boolean, "volatile-defined">;
    include_user_messages: Schema<boolean, boolean, "volatile-defined">;
    include_assistant_messages: Schema<boolean, boolean, "volatile-defined">;
    cache_heartbeats: Schema<boolean, boolean, "volatile-defined">;
    cache_limit: Schema<number, number, "volatile-defined">;
    debug: Schema<boolean, boolean, "volatile-defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    api_key: Schema<string, string, "volatile-defined">;
    api_url: Schema<string, string, "volatile-defined">;
    proxy_url: Schema<string, string, "volatile-defined">;
    no_proxy: Schema<string, string, "volatile-defined">;
    heartbeat_interval_ms: Schema<number, number, "volatile-defined">;
    project_name: Schema<string, string, "volatile-defined">;
    language: Schema<string, string, "volatile-defined">;
    app_entity: Schema<string, string, "volatile-defined">;
    include_tool_calls: Schema<boolean, boolean, "volatile-defined">;
    include_user_messages: Schema<boolean, boolean, "volatile-defined">;
    include_assistant_messages: Schema<boolean, boolean, "volatile-defined">;
    cache_heartbeats: Schema<boolean, boolean, "volatile-defined">;
    cache_limit: Schema<number, number, "volatile-defined">;
    debug: Schema<boolean, boolean, "volatile-defined">;
}>>, "plain">;
export declare function apply(ctx: Context, config: Config): void;
//# sourceMappingURL=index.d.ts.map