import { createSerwistRoute } from "@serwist/turbopack";

// /serwist/sw.js として Service Worker を配信する。
// Cache Components 有効時は dynamic / dynamicParams / revalidate を export できないため、
// GET と generateStaticParams だけを公開する。
const serwist = createSerwistRoute({
  swSrc: "src/app/sw.ts",
  // オフライン用ページはビルドごとに更新されるよう、毎回異なる revision を付ける
  additionalPrecacheEntries: [{ url: "/offline", revision: crypto.randomUUID() }],
  useNativeEsbuild: true,
});

export const generateStaticParams = serwist.generateStaticParams;

// Serwist はファイル読み込みと esbuild でのバンドルを行うため、そのままだと動的ルートになる。
// 'use cache' でビルド時の結果を固定し、静的ファイルとして配信させる
async function buildFile(path: string) {
  "use cache";
  const res = await serwist.GET(new Request("http://localhost"), { params: Promise.resolve({ path }) });
  return {
    body: await res.text(),
    headers: Object.fromEntries(res.headers.entries()),
  };
}

export async function GET(_req: Request, { params }: RouteContext<"/serwist/[path]">) {
  const { body, headers } = await buildFile((await params).path);
  return new Response(body, { headers });
}
