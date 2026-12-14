/** 清空全部推断缓存（测试或需要强制刷新时使用）。 */
export declare function clearResolveCaches(): void;
/**
 * 解析项目名（带 TTL 缓存）
 * Priority:
 * 1. User configured project_name（由调用方 tracker 处理）
 * 2. git remote get-url --push origin
 * 3. git rev-parse --show-toplevel (directory name)
 * 4. package.json name field
 * 5. Current working directory name
 */
export declare function resolveProject(cwd: string): Promise<string>;
/** 解析当前 git 分支（带 TTL 缓存） */
export declare function resolveBranch(cwd: string): Promise<string>;
/** 计算 .git 根到 cwd 的深度（带 TTL 缓存） */
export declare function resolveProjectRootCount(cwd: string): Promise<number>;
/**
 * 解析依赖列表（带 TTL 缓存；文件读取改为异步，不再阻塞事件循环）
 * Supports: package.json, requirements.txt, go.mod, Cargo.toml, pom.xml
 */
export declare function resolveDependenciesUncached(cwd: string): Promise<string[]>;
/** 解析依赖（带 TTL 缓存） */
export declare function resolveDependencies(cwd: string): Promise<string[]>;
/**
 * 从 ~/.wakatime.cfg 的 [settings] 段读取一个键。
 *
 * 这是 WakaTime 生态的标准配置文件，wakatime-cli 自己就读它——插件要行为一致，
 * 就不能只看环境变量。返回空串表示「没有这一项」。
 *
 * @param key - 小节内的键名（如 `api_key` / `proxy`）。
 */
export declare function readWakatimeCfgValue(key: string): string;
/**
 * Read API key from ~/.wakatime.cfg
 * Returns empty string if file doesn't exist or key not found
 */
export declare function readWakatimeCfgApiKey(): string;
/**
 * 读取 ~/.wakatime.cfg 里配置的出口代理（`proxy = http://host:port`）。
 *
 * 为什么需要：插件此前只认 `HTTPS_PROXY` / `HTTP_PROXY` 环境变量，而用户为
 * wakatime-cli 配的代理写在 cfg 里。两边行为不一致的后果是实测到的：
 * 同一台机器上 curl / node 直连与经代理都 20/20 通、wakatime-cli 稳定上报，
 * 插件却间歇 `fetch failed（cause: ETIMEDOUT）`——因为它是唯一没走代理的那一个。
 *
 * @returns 代理地址，未配置时为空串。
 */
export declare function readWakatimeCfgProxy(): string;
/**
 * Mask API key for logging: waka_****最后4位
 *
 * 参数在运行时可能是任意值（配置层来自 YAML/环境变量，未必是 string），
 * 因此保留 typeof 防御 —— 非字符串一律退化为固定掩码，绝不抛异常。
 */
export declare function maskApiKey(apiKey: string): string;
//# sourceMappingURL=project.d.ts.map