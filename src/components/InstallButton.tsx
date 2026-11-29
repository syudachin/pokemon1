"use client";

import { useState, useSyncExternalStore } from "react";

// Chrome / Edge（Android・PC）が発火する、インストール可能を知らせるイベント
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

// イベントはページ読み込み直後に一度だけ来るので、モジュール読み込み時点から待ち受けておく
let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // ブラウザ標準のミニバーは出さず、自前のボタンから出す
    deferredPrompt = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    notify();
  });
}

type Mode = "prompt" | "ios" | "manual" | "installed";

function getMode(): Mode {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return "installed";
  if (deferredPrompt) return "prompt";
  // iPhone / iPad（iPadOS は Mac と名乗るのでタッチ対応で判定）
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
  return ios ? "ios" : "manual";
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function InstallButton() {
  const mode = useSyncExternalStore(subscribe, getMode, () => null);
  const [showHelp, setShowHelp] = useState(false);

  if (mode === null || mode === "installed") return null;

  async function install() {
    if (mode === "prompt" && deferredPrompt) {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      notify();
    } else {
      setShowHelp((v) => !v);
    }
  }

  return (
    <div className="mx-auto max-w-sm space-y-3">
      <button
        type="button"
        onClick={install}
        className="w-full rounded-full bg-red-600 px-5 py-3 font-bold text-white shadow-sm active:bg-red-700"
      >
        アプリとしてインストール
      </button>
      {showHelp && (
        <div className="rounded-lg border border-zinc-200 bg-white p-4 text-left text-sm leading-relaxed dark:border-zinc-700 dark:bg-zinc-900">
          {mode === "ios" ? (
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                <b>Safari</b> でこのページを開く
              </li>
              <li>
                画面下の共有ボタン（<span aria-label="共有">□に↑</span>）をタップ
              </li>
              <li>
                「<b>ホーム画面に追加</b>」→「追加」をタップ
              </li>
            </ol>
          ) : (
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                <b>Chrome</b> でこのページを開く
              </li>
              <li>右上の「︙」メニューを開く</li>
              <li>
                「<b>アプリをインストール</b>」または「<b>ホーム画面に追加</b>」をタップ
              </li>
              <li className="list-none pt-1 text-zinc-500">
                ※ 項目が出ない場合は、ページを再読み込みして少し操作してからお試しください
              </li>
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
