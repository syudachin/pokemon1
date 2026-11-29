import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

// Basic 認証。ID/PW は環境変数 BASIC_AUTH_USER / BASIC_AUTH_PASSWORD で指定する（コードには書かない）。
//
// ホーム画面から起動した PWA や Service Worker 経由のアクセスでは、ブラウザ標準の認証ダイアログが
// 出ないことがあるため、
//   1. 401 の本文をログインフォームにして、ダイアログが出なくてもログインできるようにする
//   2. 一度認証できたら Cookie を発行し、以降は Cookie で通す（アプリ起動のたびに入力しなくて済む）

const COOKIE_NAME = "site_auth";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 180; // 180 日
const LOGIN_PATH = "/__auth";

function credentials() {
  const user = process.env.BASIC_AUTH_USER;
  const password = process.env.BASIC_AUTH_PASSWORD;
  return user && password ? { user, password } : null;
}

// Cookie にはパスワードそのものではなく、そのハッシュを入れる（PW を変えると自動で無効になる）
function tokenFor(user: string, password: string) {
  return createHash("sha256").update(`pokemon-auth:${user}:${password}`).digest("hex");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

function checkBasicHeader(req: NextRequest, user: string, password: string) {
  const header = req.headers.get("authorization");
  if (!header?.startsWith("Basic ")) return false;
  const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  const i = decoded.indexOf(":");
  if (i < 0) return false;
  return safeEqual(decoded.slice(0, i), user) && safeEqual(decoded.slice(i + 1), password);
}

function withAuthCookie(res: NextResponse, token: string, req: NextRequest) {
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: req.nextUrl.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
  return res;
}

// ログイン後に戻る先。外部サイトへ飛ばされないよう、同一サイト内のパスだけ許可する
function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function unauthorized(next: string, error = false) {
  const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>ログイン</title>
<style>
  body{font-family:system-ui,-apple-system,"Hiragino Sans",Meiryo,sans-serif;background:#fafafa;color:#18181b;margin:0;display:grid;place-items:center;min-height:100vh}
  form{background:#fff;border:1px solid #e4e4e7;border-radius:12px;padding:24px;width:min(320px,calc(100vw - 32px));box-sizing:border-box}
  h1{font-size:18px;margin:0 0 16px} label{display:block;font-size:14px;margin:12px 0 4px}
  input{width:100%;box-sizing:border-box;font-size:16px;padding:10px;border:1px solid #d4d4d8;border-radius:8px}
  button{margin-top:20px;width:100%;font-size:16px;padding:10px;border:0;border-radius:8px;background:#dc2626;color:#fff;font-weight:bold}
  .err{color:#dc2626;font-size:14px;margin:0 0 8px}
  @media (prefers-color-scheme:dark){body{background:#09090b;color:#f4f4f5}form{background:#18181b;border-color:#3f3f46}input{background:#09090b;color:#f4f4f5;border-color:#3f3f46}}
</style></head><body>
<form method="post" action="${LOGIN_PATH}?next=${escapeHtml(encodeURIComponent(next))}">
  <h1>タイプ相性チェッカー</h1>
  ${error ? '<p class="err">ID またはパスワードが違います</p>' : ""}
  <label for="u">ID</label><input id="u" name="user" autocomplete="username" autocapitalize="off" required>
  <label for="p">パスワード</label><input id="p" name="password" type="password" autocomplete="current-password" required>
  <button type="submit">ログイン</button>
</form></body></html>`;
  return new NextResponse(html, {
    status: 401,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "WWW-Authenticate": 'Basic realm="pokemon", charset="UTF-8"',
      "Cache-Control": "no-store",
    },
  });
}

export async function proxy(req: NextRequest) {
  const creds = credentials();
  if (!creds) {
    // 設定漏れのままサイトが公開されないよう、表示しない側に倒す
    return new NextResponse("BASIC_AUTH_USER / BASIC_AUTH_PASSWORD が設定されていません", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  const token = tokenFor(creds.user, creds.password);

  // ログインフォームの送信
  if (req.nextUrl.pathname === LOGIN_PATH) {
    const next = safeNext(req.nextUrl.searchParams.get("next"));
    if (req.method !== "POST") return unauthorized(next);
    const form = await req.formData().catch(() => null);
    const user = String(form?.get("user") ?? "");
    const password = String(form?.get("password") ?? "");
    if (safeEqual(user, creds.user) && safeEqual(password, creds.password)) {
      return withAuthCookie(NextResponse.redirect(new URL(next, req.url), 303), token, req);
    }
    return unauthorized(next, true);
  }

  // 認証済み Cookie があれば通す
  const cookie = req.cookies.get(COOKIE_NAME)?.value;
  if (cookie && safeEqual(cookie, token)) return NextResponse.next();

  // ブラウザ標準のダイアログで認証された場合も、以降のために Cookie を発行する
  if (checkBasicHeader(req, creds.user, creds.password)) {
    return withAuthCookie(NextResponse.next(), token, req);
  }

  return unauthorized(req.nextUrl.pathname + req.nextUrl.search);
}

export const config = {
  matcher: [
    // 認証の対象外（中身は公開されても問題ないもの）:
    //   JS/CSS などのビルド成果物、manifest とアイコン（ホーム画面への追加に必要）、Service Worker 本体
    "/((?!_next/static|_next/image|favicon\\.ico|icon\\.png|manifest\\.webmanifest|icons/|apple-icon\\.png|serwist/).*)",
  ],
};
