const POSITION_GAP = 1000;
const REBALANCE_EPSILON = 0.001;

export function getPositionForNew(maxPosition: number | null): number {
  return (maxPosition ?? 0) + POSITION_GAP;
}

export function getPositionBetween(
  prev: number | null,
  next: number | null,
): number {
  if (prev !== null && next !== null) return (prev + next) / 2;
  if (prev !== null) return prev + POSITION_GAP;
  if (next !== null) return next / 2;
  return POSITION_GAP;
}

export function needsRebalance(prev: number | null, next: number | null): boolean {
  if (prev === null || next === null) return false;
  return next - prev < REBALANCE_EPSILON;
}

export function rebalancedPositions<T extends { id: string }>(
  items: T[],
): { id: string; position: number }[] {
  return items.map((item, index) => ({
    id: item.id,
    position: (index + 1) * POSITION_GAP,
  }));
}
