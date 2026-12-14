import { WakaTimeHeartbeat } from './types.js';
import { WakaTimeClient } from './wakatime.js';
export declare class HeartbeatCache {
    private cachePath;
    /** 动态读取：WebUI 更新 cache_limit 后无需重建实例即可生效 */
    private config;
    /**
     * flush 串行链：多会话同时触发 flush 时依次执行，
     * 杜绝「并发读同一缓存文件 → 双份上报」的竞态。
     */
    private flushChain;
    /** 尚未被 takeDropped() 取走的裁剪统计。 */
    private lastDrop;
    /** 进程生命周期内累计被裁剪的心跳条数（仅用于日志与诊断）。 */
    private droppedTotal;
    constructor(config: {
        cache_limit: number;
    });
    append(heartbeat: WakaTimeHeartbeat): Promise<void>;
    /**
     * Append multiple heartbeats in a single write operation
     */
    appendBatch(heartbeats: WakaTimeHeartbeat[]): Promise<void>;
    readAll(): Promise<WakaTimeHeartbeat[]>;
    clear(): Promise<void>;
    count(): Promise<number>;
    /**
     * Flush cached heartbeats to WakaTime.
     * 并发调用会被串行化（后到的排队执行）。
     *
     * 只把【确实没落库】的条目留在缓存里：
     * - 传输失败批次起点之后的全部；
     * - 之前批次里被逐条拒绝、但重试有意的（429/5xx）。
     * 被逐条 4xx 校验拒绝的条目重试必然再失败，直接丢弃——否则一条坏心跳会
     * 永久占着缓存名额，把好数据从 enforceLimit 的尾部挤掉。
     * 全部成功则清空文件；失败时抛出，让调用方记账。
     */
    flush(client: WakaTimeClient): Promise<void>;
    private doFlush;
    /**
     * 把缓存裁到 cache_limit 以内。
     *
     * 原实现是无条件 `lines.slice(-limit)`：缓存涨过上限时，**最旧的心跳被静默删除**
     * ——用户只会看到「那段时间的数据没了」，而日志里没有任何证据。这里改成：
     * 1. 先按时间排序再裁剪（不再依赖文件写入顺序，重试回写的条目本来就会乱序）；
     * 2. 记录累计丢弃条数与最早/最晚被丢弃的时间，供调用方告警。
     *
     * 仍然会丢：缓存存在的意义是兜住短暂失败，超过上限说明失败已持续很久，
     * 若不裁剪就会无限增长、把磁盘和重试时间都拖垮。所以这里的产出不是"不丢"，
     * 而是"丢得可见"。
     */
    private enforceLimit;
    /**
     * 取走「自上次调用以来被裁剪掉的心跳」统计。
     *
     * 调用方据此告警：数据被裁掉是必须被看见的事件，但重复告警会刷屏，
     * 因此读取即清零。
     *
     * @returns 累计丢弃条数与时间跨度；没有发生裁剪时为 null。
     */
    takeDropped(): {
        count: number;
        from: number;
        to: number;
    } | null;
}
//# sourceMappingURL=cache.d.ts.map