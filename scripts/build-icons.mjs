// scripts/icon.svg から PWA 用の PNG アイコンを生成する
// 実行: npm run gen:icons
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.join(import.meta.dirname, "..");
const svg = await readFile(path.join(import.meta.dirname, "icon.svg"));
const outDir = path.join(root, "public", "icons");
await mkdir(outDir, { recursive: true });

const targets = [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["maskable-512.png", 512],
];
for (const [name, size] of targets) {
  await sharp(svg, { density: 300 }).resize(size, size).png().toFile(path.join(outDir, name));
  console.log(`→ public/icons/${name}`);
}

// iOS のホーム画面用（app/apple-icon.png は Next.js が自動で <link> を出力する）
await sharp(svg, { density: 300 }).resize(180, 180).png().toFile(path.join(root, "src", "app", "apple-icon.png"));
console.log("→ src/app/apple-icon.png");
