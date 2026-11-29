import pokemonData from "@/data/pokemon.json";

export type Pokemon = {
  id: number;
  name: string;
  types: string[];
};

export const allPokemon: Pokemon[] = pokemonData;

export function getPokemon(id: number): Pokemon | undefined {
  // pokemon.json は id 昇順・欠番なし
  const p = allPokemon[id - 1];
  return p?.id === id ? p : undefined;
}

export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

// ひらがな(U+3041〜U+3096)は 0x60 ずらすとカタカナになる
export function toKatakana(s: string): string {
  return s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
}

// 検索用の正規化: 全角英数・半角カナを NFKC で揃え、ひらがな→カタカナ
export function normalize(s: string): string {
  return toKatakana(s.normalize("NFKC")).trim().toUpperCase();
}

const index = allPokemon.map((p) => ({ p, key: normalize(p.name) }));

// 前方一致を優先し、続けて部分一致を返す
export function searchPokemon(query: string, limit = 10): Pokemon[] {
  const q = normalize(query);
  if (!q) return [];
  const prefix: Pokemon[] = [];
  const partial: Pokemon[] = [];
  for (const { p, key } of index) {
    if (key.startsWith(q)) prefix.push(p);
    else if (key.includes(q)) partial.push(p);
    if (prefix.length >= limit) break;
  }
  return [...prefix, ...partial].slice(0, limit);
}
