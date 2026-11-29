import typeData from "@/data/types.json";

const chart: Record<string, Record<string, number>> = typeData.chart;
export const typeOrder: string[] = typeData.order;
const typeNames: Record<string, string> = typeData.names;

export function typeName(type: string): string {
  return typeNames[type] ?? type;
}

// 防御側タイプ（単タイプ or 複合タイプ）に対する、各攻撃タイプの倍率
export function defensiveMultipliers(defTypes: string[]): Record<string, number> {
  const result: Record<string, number> = {};
  for (const atk of typeOrder) {
    result[atk] = defTypes.reduce((m, def) => m * (chart[atk]?.[def] ?? 1), 1);
  }
  return result;
}

export type MultiplierGroup = { multiplier: number; types: string[] };

// 倍率ごとにまとめる（4倍 → 2倍 → 0.5倍 → 0.25倍 → 0倍 の順。等倍は除く）
export function groupByMultiplier(defTypes: string[]): MultiplierGroup[] {
  const mult = defensiveMultipliers(defTypes);
  return [4, 2, 0.5, 0.25, 0]
    .map((m) => ({ multiplier: m, types: typeOrder.filter((t) => mult[t] === m) }))
    .filter((g) => g.types.length > 0);
}
