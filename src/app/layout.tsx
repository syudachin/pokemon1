import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SerwistProvider } from "@serwist/turbopack/react";
import { SearchBox } from "@/components/SearchBox";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "タイプ相性チェッカー",
    template: "%s | タイプ相性チェッカー",
  },
  description: "相手ポケモンの弱点タイプをすぐに調べられるツール",
  applicationName: "タイプ相性チェッカー",
  appleWebApp: { capable: true, title: "相性", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#dc2626",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        {/* 開発中はキャッシュが邪魔になるので Service Worker を登録しない */}
        <SerwistProvider swUrl="/serwist/sw.js" disable={process.env.NODE_ENV === "development"}>
          {/* 検索欄は全ページで上部に固定表示 */}
          <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
            <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
              <Link href="/" className="shrink-0 text-lg font-bold text-red-600">
                相性
              </Link>
              <SearchBox />
            </div>
          </header>

          <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">{children}</main>

          <footer className="border-t border-zinc-200 px-4 py-4 text-center text-xs leading-relaxed text-zinc-500 dark:border-zinc-800">
            <p>非公式の個人制作ツールです（非営利）。</p>
            <p>
              データ・画像出典:{" "}
              <a href="https://pokeapi.co/" className="underline" target="_blank" rel="noopener noreferrer">
                PokeAPI
              </a>
            </p>
            <p>
              ©Pokémon. ©Nintendo/Creatures Inc./GAME FREAK inc.
              ポケットモンスター・ポケモン・Pokémonは任天堂・クリーチャーズ・ゲームフリークの登録商標です。
            </p>
          </footer>
        </SerwistProvider>
      </body>
    </html>
  );
}
