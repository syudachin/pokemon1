// PokeAPI から以下の JSON を生成するスクリプト
//   src/data/pokemon.json : 全ポケモンの { id, name(日本語), types } 一覧（サジェスト・個別ページ用）
//   src/data/types.json   : タイプの日本語名と相性表（弱点計算用）
//
// 実行: npm run gen:data
// 生成物はリポジトリにコミットしておき、Vercel のビルドごとに PokeAPI を叩かないようにする。

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const API = "https://pokeapi.co/api/v2";
const CONCURRENCY = 8;
const OUT_DIR = path.join(import.meta.dirname, "..", "src", "data");

// 通常のバトルで使う 18 タイプ（unknown / shadow / stellar は除外）
const TYPES = [
  "normal", "fire", "water", "electric", "grass", "ice",
  "fighting", "poison", "ground", "flying", "psychic", "bug",
  "rock", "ghost", "dragon", "dark", "steel", "fairy",
];

async function getJson(url, retries = 3) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
      return await res.json();
    } catch (err) {
      if (attempt >= retries) throw err;
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
    }
  }
}

// 同時実行数を制限して items を順に処理する
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  let done = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
      done++;
      if (done % 100 === 0 || done === items.length) {
        console.log(`  ${done}/${items.length}`);
      }
    }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

// names 配列から日本語名を取り出す（カナ表記 ja-Hrkt を優先）
function jaName(names) {
  return (
    names.find((n) => n.language.name === "ja-Hrkt")?.name ??
    names.find((n) => n.language.name === "ja")?.name ??
    null
  );
}

async function buildTypes() {
  console.log("タイプ相性を取得中...");
  const data = await mapLimit(TYPES, CONCURRENCY, (t) => getJson(`${API}/type/${t}`));

  const names = {};
  // chart[攻撃タイプ][防御タイプ] = 倍率（記載がないものは 1 倍なので省略）
  const chart = {};
  for (const t of data) {
    names[t.name] = jaName(t.names) ?? t.name;
    const rel = t.damage_relations;
    const row = {};
    for (const d of rel.double_damage_to) row[d.name] = 2;
    for (const d of rel.half_damage_to) row[d.name] = 0.5;
    for (const d of rel.no_damage_to) row[d.name] = 0;
    // 18 タイプ以外（stellar など）は除外
    chart[t.name] = Object.fromEntries(
      Object.entries(row).filter(([k]) => TYPES.includes(k)),
    );
  }
  return { order: TYPES, names, chart };
}

async function buildPokemon() {
  const list = await getJson(`${API}/pokemon-species?limit=100000`);
  console.log(`ポケモン ${list.results.length} 種を取得中...`);

  const pokemon = await mapLimit(list.results, CONCURRENCY, async ({ url }) => {
    const species = await getJson(url);
    // 同名の別フォーム（リージョンフォーム等）は後回し。デフォルトの姿のみ扱う
    const variety = species.varieties.find((v) => v.is_default) ?? species.varieties[0];
    const poke = await getJson(variety.pokemon.url);
    return {
      id: species.id,
      name: jaName(species.names) ?? species.name,
      types: poke.types.sort((a, b) => a.slot - b.slot).map((t) => t.type.name),
    };
  });

  return pokemon.sort((a, b) => a.id - b.id);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const types = await buildTypes();
  await writeFile(path.join(OUT_DIR, "types.json"), JSON.stringify(types, null, 2) + "\n");
  console.log("→ src/data/types.json を出力しました");

  const pokemon = await buildPokemon();
  // 1 件 1 行で出力（差分が見やすく、サイズも小さい）
  const body = "[\n" + pokemon.map((p) => "  " + JSON.stringify(p)).join(",\n") + "\n]\n";
  await writeFile(path.join(OUT_DIR, "pokemon.json"), body);
  console.log(`→ src/data/pokemon.json を出力しました（${pokemon.length} 件）`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
