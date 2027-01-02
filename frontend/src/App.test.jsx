import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import App from "./App.jsx";

const STORAGE_KEY = "camp-stock-id-token";

function base64UrlEncode(obj) {
  // eslint-disable-next-line sonarjs/super-linear-regex -- 末尾の"="を削るだけの単純な正規表現で、バックトラック増大の実害は無い
  return btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// jwt-decodeは署名検証を行わずpayloadをbase64url decodeするだけのため、
// テストではダミーの署名を持つJWT形式の文字列で十分。
function fakeIdToken(payload) {
  return `${base64UrlEncode({ alg: "none" })}.${base64UrlEncode(payload)}.signature`;
}

// AuthContextはセッションをCookieに保存するため、localStorageではなく
// document.cookieにログイン状態を積んでからレンダリングする。
function setSessionCookie(token) {
  document.cookie = `${STORAGE_KEY}=${encodeURIComponent(token)}; Path=/`;
}

function clearSessionCookie() {
  document.cookie = `${STORAGE_KEY}=; Path=/; Max-Age=0`;
}

// ServiceWorkerRegistration/UpdateNotifierはnavigator.serviceWorkerを参照するが、
// jsdomには標準で存在しないため、テストごとにモックを差し込む。
function mockServiceWorker({ controller = null } = {}) {
  const container = new EventTarget();
  container.controller = controller;
  container.register = vi.fn().mockResolvedValue({ update: vi.fn().mockResolvedValue(undefined) });
  Object.defineProperty(navigator, "serviceWorker", { value: container, configurable: true });
  return container;
}

describe("App", () => {
  beforeEach(() => {
    clearSessionCookie();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [],
    });
  });

  afterEach(() => {
    // navigator.serviceWorkerのモックを削除する前に、Service Worker関連の
    // effectクリーンアップ（removeEventListener等）を先に走らせておく必要がある
    // ため、setupTests.jsのグローバルなafterEach(cleanup)を待たず明示的に呼ぶ。
    cleanup();
    delete navigator.serviceWorker;
  });

  it("renders without crashing", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("キャンプ一覧・持ち物マスタへのナビゲーションを表示する", () => {
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);
    expect(screen.getByRole("navigation", { name: "メインメニュー" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "キャンプ一覧" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "持ち物マスタ" })).toBeInTheDocument();
  });

  it("pictureがある場合、アカウント画像を表示する", () => {
    setSessionCookie(
      fakeIdToken({
        name: "Test User",
        email: "test@example.com",
        picture: "https://example.com/avatar.png",
      })
    );
    render(<App />);
    const avatar = screen.getByRole("img", { name: "Test User" });
    expect(avatar).toHaveAttribute("src", "https://example.com/avatar.png");
  });

  it("画像の読み込みに失敗した場合、テキスト表記にフォールバックする", () => {
    setSessionCookie(
      fakeIdToken({
        name: "Test User",
        email: "test@example.com",
        picture: "https://example.com/broken.png",
      })
    );
    render(<App />);
    const avatar = screen.getByRole("img", { name: "Test User" });
    fireEvent.error(avatar);
    expect(screen.getByText("Test User としてログイン中")).toBeInTheDocument();
  });

  it("pictureが無い場合、テキスト表記にフォールバックする", () => {
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);
    expect(screen.getByText("Test User としてログイン中")).toBeInTheDocument();
  });

  it("ログイン済み状態でのマウント時、最初のAPIリクエストからAuthorizationヘッダーを送る", async () => {
    const token = fakeIdToken({ name: "Test User", email: "test@example.com" });
    setSessionCookie(token);
    render(<App />);

    await vi.waitFor(() => expect(global.fetch).toHaveBeenCalled());
    const [, firstRequestOptions] = global.fetch.mock.calls[0];
    expect(firstRequestOptions.headers["Authorization"]).toBe(`Bearer ${token}`);
  });

  it("アカウントメニューは既定では閉じており、ログアウトボタンは表示されない", () => {
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);
    expect(screen.queryByRole("button", { name: "ログアウト" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "アカウントメニュー" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });

  it("アカウントアイコンをタップするとログアウトボタンが現れる", () => {
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "アカウントメニュー" }));

    expect(screen.getByRole("button", { name: "ログアウト" })).toBeInTheDocument();
  });

  it("アカウントアイコンをタップするとユーザー名が表示される", () => {
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "アカウントメニュー" }));

    expect(screen.getByText("Test User")).toBeInTheDocument();
  });

  it("名前が無い場合、アカウントアイコンをタップするとメールアドレスが表示される", () => {
    setSessionCookie(fakeIdToken({ email: "test@example.com" }));
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "アカウントメニュー" }));

    expect(screen.getByText("test@example.com")).toBeInTheDocument();
  });

  it("アカウントアイコンをタップするとアプリを共有するボタンが現れる", () => {
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "アカウントメニュー" }));

    expect(screen.getByRole("button", { name: "アプリを共有" })).toBeInTheDocument();
  });

  it("アプリを共有ボタンをタップするとアプリのトップURLのQRコードを表示する", () => {
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "アカウントメニュー" }));

    fireEvent.click(screen.getByRole("button", { name: "アプリを共有" }));

    expect(screen.getByText(`${window.location.origin}/`)).toBeInTheDocument();
  });

  it("アカウントアイコンを再度タップするとメニューが閉じる", () => {
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);

    const toggle = screen.getByRole("button", { name: "アカウントメニュー" });
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "ログアウト" })).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(screen.queryByRole("button", { name: "ログアウト" })).not.toBeInTheDocument();
  });

  it("メニュー外をタップするとメニューが閉じる", () => {
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "アカウントメニュー" }));
    expect(screen.getByRole("button", { name: "ログアウト" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "メニューを閉じる" }));
    expect(screen.queryByRole("button", { name: "ログアウト" })).not.toBeInTheDocument();
  });

  it("ログアウトボタンでセッションCookieが削除される", () => {
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "アカウントメニュー" }));

    fireEvent.click(screen.getByRole("button", { name: "ログアウト" }));

    expect(document.cookie.includes(`${STORAGE_KEY}=`)).toBe(false);
    expect(screen.getByText("Camp Stockを利用するにはGoogleアカウントでログインしてください")).toBeInTheDocument();
  });

  it("Service Workerが利用可能な場合、/sw.jsを登録する", () => {
    const container = mockServiceWorker();
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);

    expect(container.register).toHaveBeenCalledWith("/sw.js");
  });

  it("既存のService Worker制御下でcontrollerchangeが発火すると更新通知を表示する", () => {
    const container = mockServiceWorker({ controller: {} });
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);

    act(() => {
      container.dispatchEvent(new Event("controllerchange"));
    });

    expect(screen.getByText("新しいバージョンがあります")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "更新する" })).toBeInTheDocument();
  });

  it("初回インストール（読み込み時にcontrollerが無い）の場合はcontrollerchangeが発火しても更新通知を表示しない", () => {
    const container = mockServiceWorker({ controller: null });
    setSessionCookie(fakeIdToken({ name: "Test User", email: "test@example.com" }));
    render(<App />);

    act(() => {
      container.dispatchEvent(new Event("controllerchange"));
    });

    expect(screen.queryByText("新しいバージョンがあります")).not.toBeInTheDocument();
  });

  it("現在のアプリバージョンを表示する", () => {
    render(<App />);
    expect(screen.getByText(/^v\d+\.\d+\.\d+$/)).toBeInTheDocument();
  });

  it("ビルド日時を表示する", () => {
    render(<App />);
    expect(screen.getByText(/^更新日時: /)).toBeInTheDocument();
  });

  it.each([
    { claim: false, visible: false },
    { claim: true, visible: true },
    // 権限の情報を持たない発行済みトークンは、従来どおり表示する（書き込みの可否はAPIが判定する）
    { claim: undefined, visible: true },
  ])("isItemsAdmin=$claim の場合の持ち物マスタの追加UI（issue #572）", async ({ claim, visible }) => {
    setSessionCookie(fakeIdToken({ sub: "user-1", name: "Test User", isItemsAdmin: claim }));
    window.history.pushState({}, "", "/items");
    try {
      render(<App />);
      await screen.findByText("条件に合う持ち物がありません。");
      expect(screen.queryByRole("button", { name: "持ち物を追加" }) !== null).toBe(visible);
    } finally {
      window.history.pushState({}, "", "/");
    }
  });

  it("アカウントメニューに自分のユーザーIDを表示する（issue #572）", () => {
    setSessionCookie(fakeIdToken({ sub: "123456789012345678901", name: "Test User" }));
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "アカウントメニュー" }));
    expect(screen.getByText("123456789012345678901")).toBeInTheDocument();
  });
});
