// PWA 用の PNG アイコンを生成する（ポッチャマの公式アートワークを水色の背景に配置）
// 実行: npm run gen:icons
//
// ※ 画像は株式会社ポケモン等の著作物。非営利の個人用ツールとして、出典（PokeAPI）と権利表記をサイトに明記している
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const POKEMON_ID = 393; // ポッチャマ
const ARTWORK_URL = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${POKEMON_ID}.png`;
const BACKGROUND = "#e0f2fe";

const root = path.join(import.meta.dirname, "..");
const outDir = path.join(root, "public", "icons");
await mkdir(outDir, { recursive: true });

const res = await fetch(ARTWORK_URL);
if (!res.ok) throw new Error(`HTTP ${res.status} ${ARTWORK_URL}`);
const artwork = Buffer.from(await res.arrayBuffer());

// size: 出力サイズ / scale: 画像の大きさ（背景に対する比率）
async function render(file, size, scale) {
  const inner = Math.round(size * scale);
  const art = await sharp(artwork).trim().resize(inner, inner, { fit: "contain", background: "#0000" }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: BACKGROUND } })
    .composite([{ input: art, gravity: "center" }])
    .flatten({ background: BACKGROUND }) // iOS は透過部分を黒くするため、透過なしで出力する
    .png()
    .toFile(file);
  console.log(`→ ${path.relative(root, file)}`);
}

// アイコンを変えたときはファイル名も変える（同じ URL だと端末や Service Worker に古い画像が残るため）
await render(path.join(outDir, "piplup-192.png"), 192, 0.86);
await render(path.join(outDir, "piplup-512.png"), 512, 0.86);
// maskable は端が丸や角丸に切り抜かれるため、中央 80% の安全領域に収まるよう小さめにする
await render(path.join(outDir, "piplup-maskable-512.png"), 512, 0.66);
// iOS のホーム画面用（app/apple-icon.png は Next.js が自動で <link> を出力する）
await render(path.join(root, "src", "app", "apple-icon.png"), 180, 0.8);
// ブラウザのタブに出るアイコン（app/icon.png も Next.js が自動で <link> を出力する）
await render(path.join(root, "src", "app", "icon.png"), 64, 0.92);
