export function eventFitsByteBudget(
  value: unknown,
  maximumBytes: number,
): boolean {
  if (!Number.isInteger(maximumBytes) || maximumBytes < 1) return false;
  try {
    return (
      new TextEncoder().encode(JSON.stringify(value)).byteLength <= maximumBytes
    );
  } catch {
    return false;
  }
}
