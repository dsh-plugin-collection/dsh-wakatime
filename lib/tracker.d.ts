import { WakaTimeHeartbeat } from './types.js';
import type { Session } from '@deepseek-ai/dsh-session';
interface ToolCallEvent {
    type: 'tool/call';
    /**
     * 事件自身的 epoch 毫秒时间戳（`SessionEvent.time`，宿主在 append 时写入）。
     * 追踪用的时间必须取它，而不是处理时的 Date.now()：异步派发/队列积压会让
     * 处理时刻晚于发生时刻，用后者会把心跳推到错误的时段上。
     */
    time?: number;
    data: {
        turn: number;
        step: number;
        callId: string;
        name: string;
        arguments: string;
    };
}
interface UserMessageEvent {
    type: 'user/message';
    /** 见 {@link ToolCallEvent.time}。 */
    time?: number;
    data: {
        /** DSH 0.2.0+ content 是 content blocks 数组；旧版本可能是纯字符串。 */
        content: string | Array<{
            type: string;
            text?: string;
            [k: string]: unknown;
        }>;
    };
}
/**
 * @deepseek-ai/dsh-llm TokenUsage 的结构子集（避免引入未声明依赖）。
 *
 * 分量是**互斥**的（见宿主 `dsh-llm/lib/types/types.d.ts` 的 TokenUsage 注释）：
 * `inputTokens` 只是「未命中的输入」，缓存命中单独记在 `cacheReadTokens` /
 * `cacheWriteTokens`，计费输入 = 三者之和。只读 `inputTokens` 会系统性低估，
 * 而长上下文会话里缓存命中占绝大多数（实测某会话 cacheRead 占 98%+）。
 */
interface TokenUsageLike {
    inputTokens?: number;
    outputTokens?: number;
    cacheReadTokens?: number;
    cacheWriteTokens?: number;
}
interface AssistantMessageEvent {
    type: 'assistant/message';
    /** 见 {@link ToolCallEvent.time}。 */
    time?: number;
    data: {
        turn: number;
        step: number;
        message: {
            content: string;
            /**
             * 消息来源。宿主 `dsh-llm` 的 `ModelMessageSource` 形状为
             * `{ kind: 'model', provider, model }`——模型 id 就在这里。WakaTime 没有
             * `ai_model` 心跳字段，Models 面板靠解析 UA 里的模型 token 得到归属，
             * 归一化见 `user-agent.ts` 的 aiModelToken。
             */
            source?: {
                kind?: string;
                provider?: string;
                model?: string;
            };
        };
        usage?: TokenUsageLike;
    };
}
/** shell 类心跳缺省的 app entity（设置留空时回退到这里）。 */
export declare const DEFAULT_APP_ENTITY = "Terminal";
/** FileTracker 需要的配置切片；传入共享的 runtime 配置对象即获得实时更新。 */
export interface TrackerConfig {
    /** 覆盖自动检测的项目名 */
    project_name?: string;
    /** 覆盖自动检测的语言 */
    language?: string;
    /**
     * shell 心跳（`type: 'app'`）的 entity —— 应用名。
     * 空白/未设置时回退 {@link DEFAULT_APP_ENTITY}：entity 空串会被服务端逐条 400
     * 拒收，而把整条命令原文当 entity 又不符合 app 类型的语义（见 index.ts 的 app_entity）。
     */
    app_entity?: string;
}
export declare class FileTracker {
    private session;
    private config;
    private pending;
    /** 在途的追踪任务：flush 前须等齐，否则迟到的条目会滞留到下一个周期。 */
    private inflight;
    /** 最近一条用户消息的字符数，随下一条 assistant 心跳作为 ai_prompt_length 上报。 */
    private lastPromptLength?;
    /**
     * 最近一次模型调用所用的模型 id（`message.source.model`），用于 UA 里的模型 token。
     *
     * 为什么缓存而不是每条去读：user message / tool call 心跳也需要 UA，而那些事件
     * 不携带模型身份；缓存最近一次即可近似「当前会话正在用的模型」。模型切换后
     * 下一条 assistant 心跳即更新。
     */
    private lastModelId?;
    constructor(session: Session, config: TrackerConfig);
    /** 等待所有在途追踪任务落袋（含等待期间新启动的）。 */
    idle(): Promise<void>;
    trackToolCall(event: ToolCallEvent): Promise<void>;
    trackUserMessage(event: UserMessageEvent): Promise<void>;
    trackAssistantMessage(event: AssistantMessageEvent): Promise<void>;
    /** 登记在途任务；返回原 promise，拒绝语义与直接调用保持一致。 */
    private tracked;
    private trackToolCallInner;
    /**
     * 入队（含 5 秒去重窗口），并在此处统一贴 `user_agent`。
     *
     * 为什么集中打戳：三类心跳（write 工具、用户消息、assistant 消息）都有自己的
     * 构造点，逐个贴容易漏一个；而 `user_agent` 必须**每条**都带——WakaTime 的
     * Editors / Operating Systems / Models 三个面板都从它解析。
     */
    private enqueue;
    private trackUserMessageInner;
    private trackAssistantMessageInner;
    getPending(): WakaTimeHeartbeat[];
    clearPending(): void;
    private resolveCategory;
    private extractEntity;
    /**
     * shell 心跳的 entity：设置里的应用名。
     *
     * @returns 裁剪进 entity 上限后的应用名；设置为空白/未设置时回退
     *   {@link DEFAULT_APP_ENTITY}——entity 空串会被服务端逐条 400 拒收。
     */
    private appEntity;
    /**
     * 心跳时间（epoch 秒）。
     *
     * 优先取事件自带的时间戳：追踪是 fire-and-forget，事件从产生到被这里处理
     * 之间可能隔着队列积压与 git/依赖探测的 await，用 Date.now() 会把活动记到
     * 错误的时刻上（WakaTime 的时长是按相邻心跳间隔算的，时刻漂移直接污染统计）。
     * 宿主未提供 `time`（旧版本/测试构造的事件）时才退回处理时刻。
     *
     * @param event - 任意携带可选 `time`（epoch 毫秒）的会话事件。
     * @returns epoch 秒。
     */
    private eventTime;
    private resolveProject;
    /**
     * 取一个可直接上报的项目名。
     *
     * @returns 裁剪进 project 字段上限的项目名；解析结果为空串时返回
     *   `undefined`——空串会被服务端逐条 400（"between 1 and 1024"），
     *   而不发这个字段则交给 WakaTime 自己推断。
     */
    private legalProject;
    private resolveProjectRootCount;
    private resolveBranch;
    private resolveLanguage;
    private resolveDependencies;
    private calculateDiff;
}
export {};
//# sourceMappingURL=tracker.d.ts.map