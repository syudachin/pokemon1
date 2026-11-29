"use client";

import { useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { searchPokemon, type Pokemon } from "@/lib/pokemon";
import { TypeBadge } from "./TypeBadge";

export function SearchBox() {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  // 入力のたびに API は叩かず、同梱の JSON から検索する
  const results = useMemo(() => searchPokemon(query), [query]);
  const showList = open && results.length > 0;

  function select(p: Pokemon) {
    setQuery("");
    setOpen(false);
    router.push(`/pokemon/${p.id}`);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    // IME 変換中の Enter などは無視
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      const p = results[active];
      if (p) {
        e.preventDefault();
        select(p);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="relative w-full">
      <input
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={showList ? `${listId}-${active}` : undefined}
        aria-autocomplete="list"
        aria-label="相手のポケモンを検索"
        placeholder="相手のポケモン（ひらがな・カタカナ）"
        autoComplete="off"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-base text-zinc-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:ring-red-900"
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-20 mt-1 max-h-96 overflow-y-auto rounded-lg border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
        >
          {results.map((p, i) => (
            <li
              key={p.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // blur より先に処理させるため mousedown で選択
              onMouseDown={(e) => {
                e.preventDefault();
                select(p);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-3 px-4 py-2 ${
                i === active ? "bg-red-50 dark:bg-zinc-800" : ""
              }`}
            >
              <span className="w-12 text-xs text-zinc-500">No.{p.id}</span>
              <span className="flex-1 font-medium">{p.name}</span>
              <span className="flex gap-1">
                {p.types.map((t) => (
                  <TypeBadge key={t} type={t} size="sm" />
                ))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
