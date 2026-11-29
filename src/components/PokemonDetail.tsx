import Image from "next/image";
import { TypeBadge } from "@/components/TypeBadge";
import { artworkUrl, type Pokemon } from "@/lib/pokemon";
import { groupByMultiplier, type MultiplierGroup } from "@/lib/types";

// 個別ページの本体。サーバー（通常表示）とクライアント（オフライン表示）の両方から使う
export function PokemonDetail({ pokemon: p }: { pokemon: Pokemon }) {
  const groups = groupByMultiplier(p.types);
  const weak = groups.filter((g) => g.multiplier > 1);
  const resist = groups.filter((g) => g.multiplier < 1);

  return (
    <article className="space-y-6">
      <section className="flex items-center gap-4">
        <Image
          src={artworkUrl(p.id)}
          alt={p.name}
          width={160}
          height={160}
          unoptimized
          priority
          // CORS で取得し、Service Worker で中身のあるレスポンスとしてキャッシュできるようにする
          crossOrigin="anonymous"
          className="h-32 w-32 shrink-0 sm:h-40 sm:w-40"
        />
        <div className="space-y-2">
          <p className="text-sm text-zinc-500">No.{p.id}</p>
          <h1 className="text-2xl font-bold">{p.name}</h1>
          <div className="flex gap-2">
            {p.types.map((t) => (
              <TypeBadge key={t} type={t} />
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-xl border-2 border-red-200 bg-white p-4 dark:border-red-900 dark:bg-zinc-900">
        <h2 className="mb-3 text-lg font-bold">弱点（効果バツグン）</h2>
        {weak.length === 0 ? (
          <p className="text-zinc-500">弱点はありません</p>
        ) : (
          <MultiplierList groups={weak} />
        )}
      </section>

      {resist.length > 0 && (
        <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 font-bold text-zinc-700 dark:text-zinc-300">いまひとつ・無効</h2>
          <MultiplierList groups={resist} />
        </section>
      )}

      <p className="text-xs text-zinc-500">※ 特性（ふゆう など）による無効は考慮していません。</p>
    </article>
  );
}

const LABELS: Record<number, { label: string; className: string }> = {
  4: { label: "4倍", className: "text-red-600" },
  2: { label: "2倍", className: "text-orange-500" },
  0.5: { label: "1/2", className: "text-sky-600" },
  0.25: { label: "1/4", className: "text-sky-700" },
  0: { label: "無効", className: "text-zinc-500" },
};

function MultiplierList({ groups }: { groups: MultiplierGroup[] }) {
  return (
    <dl className="space-y-3">
      {groups.map((g) => (
        <div key={g.multiplier} className="flex items-start gap-3">
          <dt className={`w-12 shrink-0 pt-1 font-bold ${LABELS[g.multiplier].className}`}>
            {LABELS[g.multiplier].label}
          </dt>
          <dd className="flex flex-wrap gap-2">
            {g.types.map((t) => (
              <TypeBadge key={t} type={t} />
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
