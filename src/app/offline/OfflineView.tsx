"use client";

import { useSyncExternalStore } from "react";
import { PokemonDetail } from "@/components/PokemonDetail";
import { getPokemon } from "@/lib/pokemon";

const noopSubscribe = () => () => {};

// Service Worker は未キャッシュのページにこのページを返すので、
// URL（/pokemon/25 など）から表示すべきポケモンを判断して、同梱データだけで描画する
export function OfflineView() {
  const pathname = useSyncExternalStore(
    noopSubscribe,
    () => window.location.pathname,
    () => null,
  );
  if (pathname === null) return null;

  const match = pathname.match(/^\/pokemon\/(\d+)\/?$/);
  const pokemon = match ? getPokemon(Number(match[1])) : undefined;

  return (
    <div className="space-y-4">
      <p className="rounded-lg bg-amber-100 px-4 py-2 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
        オフラインで表示しています（画像は一度表示したポケモンのみ出ます）
      </p>
      {pokemon ? (
        <PokemonDetail pokemon={pokemon} />
      ) : (
        <p className="pt-6 text-center text-zinc-600 dark:text-zinc-400">
          オフラインです。上の入力欄からポケモンを検索できます。
        </p>
      )}
    </div>
  );
}
