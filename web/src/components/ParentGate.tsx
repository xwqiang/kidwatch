"use client";

import { useState } from "react";

type ParentGateProps = {
  onSuccess: () => void;
  onCancel?: () => void;
};

export function ParentGate({ onSuccess, onCancel }: ParentGateProps) {
  const [parentPassword, setParentPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/parent/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parentPassword }),
    });

    if (res.ok) {
      onSuccess();
    } else {
      const data = await res.json();
      setError(data.error || "验证失败");
    }
    setLoading(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-xl"
      >
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-3xl">
            🔒
          </div>
          <h1 className="text-xl font-bold text-gray-900">家长验证</h1>
          <p className="mt-1 text-sm text-gray-500">请输入家长密码进入管理后台</p>
        </div>

        <input
          type="password"
          value={parentPassword}
          onChange={(e) => setParentPassword(e.target.value)}
          className="w-full rounded-xl border-2 border-gray-200 px-4 py-3 text-center text-lg outline-none focus:border-orange-400"
          placeholder="家长密码"
          autoFocus
        />

        {error && (
          <p className="mt-3 text-center text-sm text-red-500">{error}</p>
        )}

        <button
          type="submit"
          disabled={!parentPassword || loading}
          className="mt-6 w-full rounded-xl bg-orange-500 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50"
        >
          {loading ? "验证中..." : "进入后台"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="mt-3 w-full py-2 text-sm text-gray-500 hover:text-gray-700"
          >
            返回
          </button>
        )}
      </form>
    </div>
  );
}
