import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "タイプ相性チェッカー",
    short_name: "相性",
    description: "相手ポケモンの弱点タイプをすぐに調べられるツール",
    lang: "ja",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#dc2626",
    icons: [
      { src: "/icons/piplup-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/piplup-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/piplup-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
