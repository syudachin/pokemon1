import { InstallButton } from "@/components/InstallButton";

export default function Home() {
  return (
    <div className="space-y-8 pt-10 text-center">
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">タイプ相性チェッカー</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          上の入力欄に相手のポケモンの名前を入れると、
          <br />
          弱点のタイプがすぐにわかります。
        </p>
        <p className="text-sm text-zinc-500">ひらがな・カタカナどちらでも検索できます。</p>
      </div>
      <InstallButton />
    </div>
  );
}
