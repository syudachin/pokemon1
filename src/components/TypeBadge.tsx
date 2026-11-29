import { typeName } from "@/lib/types";

// タイプごとの背景色
const COLORS: Record<string, string> = {
  normal: "#9fa19f",
  fire: "#e62829",
  water: "#2980ef",
  electric: "#d4a400",
  grass: "#3fa129",
  ice: "#3dc7ef",
  fighting: "#ff8000",
  poison: "#9141cb",
  ground: "#915121",
  flying: "#81b9ef",
  psychic: "#ef4179",
  bug: "#91a119",
  rock: "#afa981",
  ghost: "#704170",
  dragon: "#5060e1",
  dark: "#624d4e",
  steel: "#60a1b8",
  fairy: "#ef70ef",
};

export function TypeBadge({ type, size = "md" }: { type: string; size?: "sm" | "md" }) {
  const sizeClass = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";
  return (
    <span
      className={`inline-block rounded-full font-bold text-white ${sizeClass}`}
      style={{ backgroundColor: COLORS[type] ?? "#888" }}
    >
      {typeName(type)}
    </span>
  );
}
