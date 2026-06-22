/**
 * Per-target conversation memory. For now it holds the rolling summary used to
 * compress long chats; the relationship 画像 (structured fields) will join this row
 * in a later slice. One row per target, overwritten in place (no history kept).
 */
export interface TargetMemory {
  /** Rolling summary of older turns (null until first compression). */
  summary: string | null;
  /** Watermark: the summary covers messages with createdAt <= this ISO timestamp. */
  summaryThrough: string | null;
}

export interface TargetMemoryRepository {
  get(targetId: string): Promise<TargetMemory | null>;
  save(targetId: string, memory: TargetMemory): Promise<void>;
}
