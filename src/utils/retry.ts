export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Do the work, and when it fails do it again after each pause. The last error is thrown. */
export async function withRetry<T>(work: () => Promise<T>, pauses: readonly number[] = [300, 1200]): Promise<T> {
  for (const pause of pauses) {
    try {
      return await work();
    } catch {
      await wait(pause);
    }
  }
  return work();
}
