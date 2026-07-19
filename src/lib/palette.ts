const LANE_COLORS = [
  "#f59e0b",
  "#ef4444",
  "#10b981",
  "#0ea5e9",
  "#8b5cf6",
  "#ec4899",
  "#84cc16",
  "#f97316",
];

export function getLaneColor(index: number): string {
  return LANE_COLORS[index % LANE_COLORS.length];
}
