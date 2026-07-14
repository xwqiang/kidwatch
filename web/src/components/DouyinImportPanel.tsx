"use client";

import { useCallback, useEffect, useState } from "react";

type VideoItem = {
  id: string;
  title: string;
  coverUrl: string | null;
  platform: string;
  duration: number | null;
  publishedAt: string;
};

type DouyinFavorite = {
  awemeId: string;
  title: string;
  coverUrl: string | null;
  playUrl: string;
  duration: number | null;
  author: string | null;
  sourceUrl: string;
};

type DouyinAccount = {
  id: string;
  nickname: string | null;
  avatarUrl: string | null;
  douyinUid: string;
  updatedAt: string;
};

type DouyinImportPanelProps = {
  onAdded: (videos: VideoItem[]) => void;
};

export function DouyinImportPanel({ onAdded }: DouyinImportPanelProps) {
  const [accounts, setAccounts] = useState<DouyinAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [cookieInput, setCookieInput] = useState("");
  const [binding, setBinding] = useState(false);
  const [favorites, setFavorites] = useState<DouyinFavorite[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loadingFavorites, setLoadingFavorites] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) ?? null;

  const loadSession = useCallback(async () => {
    setLoadingSession(true);
    const res = await fetch("/api/douyin/session");
    const data = await res.json();
    if (res.ok) {
      const list: DouyinAccount[] = data.accounts ?? [];
      setAccounts(list);
      setSelectedAccountId((prev) => {
        if (prev && list.some((a) => a.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
      if (list.length === 0) {
        setShowAddForm(true);
      }
    }
    setLoadingSession(false);
  }, []);

  const loadFavorites = useCallback(
    async (accountId: string, nextCursor = 0, append = false) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoadingFavorites(true);
      }
      setError("");

      const res = await fetch(
        `/api/douyin/favorites?accountId=${accountId}&cursor=${nextCursor}&count=20`,
      );
      const data = await res.json();

      if (res.ok) {
        setFavorites((prev) => (append ? [...prev, ...data.items] : data.items));
        setCursor(data.cursor);
        setHasMore(data.hasMore);
      } else {
        setError(data.error || "加载收藏失败");
      }

      setLoadingFavorites(false);
      setLoadingMore(false);
    },
    [],
  );

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (selectedAccountId) {
      setFavorites([]);
      setSelected(new Set());
      loadFavorites(selectedAccountId, 0, false);
    }
  }, [selectedAccountId, loadFavorites]);

  async function handlePasteFromClipboard() {
    setError("");
    setMessage("");
    try {
      const text = await navigator.clipboard.readText();
      const trimmed = text.trim();
      if (!trimmed) {
        setError("剪贴板是空的，请先用助手复制 Cookie");
        return;
      }
      setCookieInput(trimmed);
      setMessage("已从剪贴板粘贴，请点击「绑定账号」");
    } catch {
      setError("无法自动读取剪贴板，请在本页输入框内按 Ctrl+V（Mac：⌘+V）粘贴");
    }
  }

  async function handleBindCookie() {
    setBinding(true);
    setError("");
    setMessage("");

    const res = await fetch("/api/douyin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cookie: cookieInput.trim() }),
    });

    const data = await res.json();
    if (res.ok) {
      setCookieInput("");
      setShowAddForm(false);
      setSelectedAccountId(data.id);
      setMessage(`已绑定抖音账号：${data.nickname || "抖音用户"}`);
      await loadSession();
    } else {
      setError(data.error || "绑定失败");
    }
    setBinding(false);
  }

  async function handleDisconnect(accountId: string) {
    const res = await fetch(`/api/douyin/session?accountId=${accountId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "解绑失败");
      return;
    }

    const remaining = accounts.filter((a) => a.id !== accountId);
    setAccounts(remaining);
    if (selectedAccountId === accountId) {
      setSelectedAccountId(remaining[0]?.id ?? null);
      setFavorites([]);
      setSelected(new Set());
    }
    if (remaining.length === 0) {
      setShowAddForm(true);
    }
    setMessage("已解除该账号绑定");
  }

  function toggleSelect(awemeId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(awemeId)) next.delete(awemeId);
      else next.add(awemeId);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === favorites.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(favorites.map((f) => f.awemeId)));
    }
  }

  async function handleAddSelected() {
    const items = favorites.filter((f) => selected.has(f.awemeId));
    if (items.length === 0) return;

    setAdding(true);
    setError("");
    setMessage("");

    const res = await fetch("/api/videos/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });

    const data = await res.json();
    if (res.ok) {
      onAdded(data.videos ?? []);
      setMessage(
        `已添加 ${data.videos?.length ?? 0} 个视频` +
          (data.skipped ? `，跳过 ${data.skipped} 个重复项` : ""),
      );
      setSelected(new Set());
    } else {
      setError(data.error || "添加失败");
    }
    setAdding(false);
  }

  function renderBindForm() {
    return (
      <div className="mt-6 space-y-4">
        <div className="rounded-xl border border-orange-100 bg-orange-50 px-4 py-4">
          <p className="mb-3 text-sm font-medium text-orange-900">
            只需 4 步（首次需安装小助手，约 1 分钟）
          </p>
          <ol className="space-y-3 text-sm text-gray-700">
            <li className="flex gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                1
              </span>
              <span>
                <a
                  href="/tools/douyin-cookie-helper.zip"
                  download
                  className="font-medium text-orange-600 hover:underline"
                >
                  下载 Cookie 助手
                </a>
                ，解压后在 Chrome 打开{" "}
                <code className="rounded bg-white px-1 text-xs">chrome://extensions</code>
                ，开启「开发者模式」→「加载已解压的扩展程序」→ 选解压后的文件夹
              </span>
            </li>
            <li className="flex gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                2
              </span>
              <span>
                打开{" "}
                <a
                  href="https://www.douyin.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-orange-600 hover:underline"
                >
                  douyin.com
                </a>{" "}
                并登录（网页可扫抖音 App 二维码）
              </span>
            </li>
            <li className="flex gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                3
              </span>
              <span>点击浏览器右上角 KidWatch 图标 →「一键复制 Cookie」</span>
            </li>
            <li className="flex gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                4
              </span>
              <span>回到本页，点下方「从剪贴板粘贴」→「绑定账号」</span>
            </li>
          </ol>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handlePasteFromClipboard}
            className="rounded-xl border border-orange-200 bg-white px-5 py-2.5 text-sm font-medium text-orange-600 hover:bg-orange-50"
          >
            从剪贴板粘贴
          </button>
          <a
            href="/tools/douyin-cookie-helper.zip"
            download
            className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
          >
            下载助手
          </a>
        </div>

        <textarea
          value={cookieInput}
          onChange={(e) => setCookieInput(e.target.value)}
          placeholder="粘贴 Cookie 后会显示在这里（也可直接 Ctrl+V）..."
          rows={3}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
        />
        <button
          onClick={handleBindCookie}
          disabled={cookieInput.trim().length < 20 || binding}
          className="w-full rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
        >
          {binding ? "绑定中..." : "绑定账号"}
        </button>

        <details className="text-sm text-gray-500">
          <summary className="cursor-pointer text-gray-400">高级：手动从 F12 复制</summary>
          <p className="mt-2 leading-relaxed">
            F12 → 网络 → 刷新 → 点任意请求 → 请求头 → 复制 Cookie。一般不需要，除非助手无法使用。
          </p>
        </details>
      </div>
    );
  }

  if (loadingSession) {
    return (
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">抖音账号</h2>
            <p className="mt-1 text-sm text-gray-500">
              可绑定多个抖音账号，分别导入各自收藏
            </p>
          </div>
          {accounts.length > 0 && !showAddForm && (
            <button
              onClick={() => {
                setShowAddForm(true);
                setError("");
                setMessage("");
              }}
              className="shrink-0 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
            >
              添加账号
            </button>
          )}
        </div>

        {accounts.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {accounts.map((account) => {
              const active = account.id === selectedAccountId;
              return (
                <button
                  key={account.id}
                  onClick={() => setSelectedAccountId(account.id)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                    active
                      ? "border-orange-400 bg-orange-50 text-orange-700"
                      : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {account.avatarUrl ? (
                    <img
                      src={account.avatarUrl}
                      alt=""
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-200 text-xs">
                      🎵
                    </span>
                  )}
                  <span className="max-w-[120px] truncate font-medium">
                    {account.nickname || "抖音用户"}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {selectedAccount && !showAddForm && (
          <div className="mt-4 flex items-center justify-between rounded-xl bg-orange-50 px-4 py-3">
            <div className="flex items-center gap-3">
              {selectedAccount.avatarUrl ? (
                <img
                  src={selectedAccount.avatarUrl}
                  alt=""
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-200 text-lg">
                  🎵
                </div>
              )}
              <div>
                <p className="font-medium text-gray-900">
                  {selectedAccount.nickname || "抖音用户"}
                </p>
                <p className="text-xs text-gray-500">
                  已绑定 · 更新于{" "}
                  {new Date(selectedAccount.updatedAt).toLocaleString("zh-CN")}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => selectedAccountId && loadFavorites(selectedAccountId, 0, false)}
                className="rounded-lg px-3 py-1.5 text-sm text-orange-600 hover:bg-orange-100"
              >
                刷新收藏
              </button>
              <button
                onClick={() => handleDisconnect(selectedAccount.id)}
                className="rounded-lg px-3 py-1.5 text-sm text-gray-500 hover:bg-white"
              >
                解除绑定
              </button>
            </div>
          </div>
        )}

        {showAddForm && (
          <>
            {accounts.length > 0 && (
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setCookieInput("");
                }}
                className="mt-4 text-sm text-gray-500 hover:text-gray-700"
              >
                ← 返回账号列表
              </button>
            )}
            {renderBindForm()}
          </>
        )}

        {message && <p className="mt-3 text-sm text-green-600">{message}</p>}
        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
      </div>

      {selectedAccount && !showAddForm && (
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">
              {selectedAccount.nickname || "抖音用户"} 的收藏 ({favorites.length})
            </h3>
            <div className="flex gap-2">
              <button
                onClick={toggleAll}
                disabled={favorites.length === 0}
                className="rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-50"
              >
                {selected.size === favorites.length ? "取消全选" : "全选"}
              </button>
              <button
                onClick={handleAddSelected}
                disabled={selected.size === 0 || adding}
                className="rounded-lg bg-orange-500 px-4 py-1.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                {adding ? "添加中..." : `添加到播放列表 (${selected.size})`}
              </button>
            </div>
          </div>

          {loadingFavorites ? (
            <div className="flex justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
            </div>
          ) : favorites.length === 0 ? (
            <p className="py-12 text-center text-gray-400">
              暂无收藏视频，请先在抖音 App 中收藏
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {favorites.map((item) => {
                const checked = selected.has(item.awemeId);
                return (
                  <button
                    key={item.awemeId}
                    onClick={() => toggleSelect(item.awemeId)}
                    className={`overflow-hidden rounded-2xl border-2 text-left transition ${
                      checked
                        ? "border-orange-500 bg-orange-50"
                        : "border-transparent bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    <div className="relative aspect-[4/3]">
                      {item.coverUrl ? (
                        <img
                          src={item.coverUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-4xl">
                          🎬
                        </div>
                      )}
                      <div
                        className={`absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          checked ? "bg-orange-500 text-white" : "bg-white/90 text-gray-400"
                        }`}
                      >
                        {checked ? "✓" : ""}
                      </div>
                    </div>
                    <p className="line-clamp-2 px-3 py-2 text-xs font-medium text-gray-800">
                      {item.title}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {hasMore && (
            <div className="mt-4 text-center">
              <button
                onClick={() =>
                  selectedAccountId && loadFavorites(selectedAccountId, cursor, true)
                }
                disabled={loadingMore}
                className="rounded-xl border border-gray-200 px-5 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                {loadingMore ? "加载中..." : "加载更多"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
