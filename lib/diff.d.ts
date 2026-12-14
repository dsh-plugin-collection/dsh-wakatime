import { DiffResult } from './types.js';
/**
 * Calculate diff for write operation
 * For write: all lines are additions (new file or overwritten)
 * Returns null if file exceeds MAX_DIFF_LINES
 */
export declare function calculateWriteDiff(content: string): DiffResult | null;
/**
 * Calculate diff for edit operation
 * Compare old_string vs new_string line counts
 * Returns null if result exceeds MAX_DIFF_LINES
 */
export declare function calculateEditDiff(oldString: string, newString: string): DiffResult | null;
//# sourceMappingURL=diff.d.ts.map