/**
 * shell 命令 → WakaTime category 的判定。
 *
 * 为什么要单独成模块：此前 `bash` / `pwsh` 一律上报 `building`。用账号里
 * 已存的 5281 条 shell 心跳复盘，真正在构建的只有 **0.5%**，另外 52.8% 是
 * git/脚本类活动（应为 coding）、44.9% 是 ls/grep/sed 类文件检视（应为
 * browsing）——面板上的「构建时间」几乎全由查看文件堆出来。
 *
 * 类别取值只能用 WakaTime 的权威集合（wakatime-cli `pkg/heartbeat/category.go`）：
 * advising / ai coding / browsing / building / code reviewing / coding /
 * communicating / debugging / designing / indexing / learning / manual testing /
 * meeting / planning / researching / running tests / supporting / translating /
 * writing docs / writing tests。
 * 表里没有 `deployment`，也没有 `testing`——凭印象造词会让数据落进一个面板上
 * 无法聚合的类别。部署类工具因此按子命令拆进 browsing（看状态）与 building（
 * 执行变更）两档。
 *
 * 判定的第一原则：**只看裸子命令，不看后续参数。**
 * 反例（实测踩过）：`grep -n "timezone" test/backend/test_ema_tools.py` 里
 * 路径含 `test`，按「整条命令包含 test 就算测试」的规则会被判成 running tests，
 * 账号里因此凭空多出 411 条假测试记录。
 *
 * @module dsh-wakatime/category
 */
/** 兜底类别：认不出来的命令按编写活动计。 */
export declare const SHELL_DEFAULT_CATEGORY = "coding";
/**
 * 一行 shell 里的「第一个真实命令」。
 *
 * 依次剥掉：前导 `cd <dir> &&`、`export`/`set` 之类环境设置、按 `&&`/`;`/`||`/
 * `|`/换行切出的各段，以及 `sudo`/`time`/`timeout`/`nohup` 这类包装器。
 * DSH 的会话里绝大多数命令形如 `cd <repo> && pnpm test 2>&1 | tail -40`，
 * 不剥这几层就永远取到 `cd`。
 *
 * `npx` / `bunx` / `pnpx` / `yarn dlx` 也按包装器处理：它们是「就地执行某个
 * 工具」，真实动作在被包住的那个命令上（`npx vitest run` 是在跑测试，
 * 不是在「执行 npx」）。漏掉这一层会让临时前缀的一次性工具全部退化成 coding。
 *
 * @param command - 原始命令行。
 * @returns `[命令名, 第一个裸参数]`，取不到时命令名为空串。
 */
export declare function firstRealCommand(command: string): [string, string];
/**
 * 判定一条 shell 命令的 WakaTime category。
 *
 * @param command - 命令原文（`bash` / `pwsh` 工具调用的 `command` 参数）。
 * @returns 权威类别表内的类别字符串；认不出时为 {@link SHELL_DEFAULT_CATEGORY}。
 */
export declare function classifyShellCommand(command: string): string;
//# sourceMappingURL=category.d.ts.map