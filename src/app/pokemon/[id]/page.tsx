import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PokemonDetail } from "@/components/PokemonDetail";
import { allPokemon, getPokemon } from "@/lib/pokemon";

// 全ポケモンのページをビルド時に静的生成する
export function generateStaticParams() {
  return allPokemon.map((p) => ({ id: String(p.id) }));
}

function findPokemon(id: string) {
  return /^\d+$/.test(id) ? getPokemon(Number(id)) : undefined;
}

export async function generateMetadata({ params }: PageProps<"/pokemon/[id]">): Promise<Metadata> {
  const p = findPokemon((await params).id);
  return { title: p ? `${p.name}の弱点` : "見つかりません" };
}

// ページ共通の外枠（App Shell）は全 URL で共有されるため、
// URL ごとに変わる params の読み取りは Suspense の内側で行う
export default function PokemonPage({ params }: PageProps<"/pokemon/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <PokemonContent params={params} />
    </Suspense>
  );
}

async function PokemonContent({ params }: Pick<PageProps<"/pokemon/[id]">, "params">) {
  const p = findPokemon((await params).id);
  if (!p) notFound();
  return <PokemonDetail pokemon={p} />;
}

function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="読み込み中">
      <div className="flex items-center gap-4">
        <div className="h-32 w-32 rounded-full bg-zinc-200 sm:h-40 sm:w-40 dark:bg-zinc-800" />
        <div className="space-y-2">
          <div className="h-4 w-12 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-7 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-6 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
      <div className="h-32 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
    </div>
  );
}
