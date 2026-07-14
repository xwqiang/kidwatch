"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SetupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRegister = searchParams.get("mode") === "register";
  const next = searchParams.get("next") ?? "/watch";
  const isParentFlow = next.startsWith("/admin");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [parentPassword, setParentPassword] = useState("");
  const [name, setName] = useState("我的家庭");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canSubmit =
    Boolean(username.trim()) &&
    password.length >= 6 &&
    (!isRegister || parentPassword.length >= 4);

  async function handleRegister() {
    if (!canSubmit) {
      setError(validationMessage());
      return;
    }

    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, parentPassword, name }),
    });

    const data = await res.json();
    if (res.ok) {
      router.push("/admin");
    } else {
      setError(data.error || "注册失败");
    }
    setLoading(false);
  }

  async function handleLogin() {
    if (!canSubmit) {
      setError(validationMessage());
      return;
    }

    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (res.ok) {
      router.push(next);
    } else {
      const data = await res.json();
      setError(data.error || "登录失败");
    }
    setLoading(false);
  }

  function validationMessage() {
    if (!username.trim()) return "请填写账户名";
    if (password.length < 6) return "密码至少 6 位";
    if (isRegister && parentPassword.length < 4) return "家长密码至少 4 位";
    return "请完善表单信息";
  }

  const loginHref = `/setup?next=${encodeURIComponent(next)}`;
  const registerHref = `/setup?mode=register&next=${encodeURIComponent(next)}`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50 px-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <div className="text-center">
          <span className="text-4xl">📺</span>
          <h1 className="mt-3 text-2xl font-bold text-gray-900">
            {isRegister ? "注册账户" : isParentFlow ? "家长端登录" : "儿童端登录"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {isRegister
              ? "创建家庭账户，用于 Web 家长端和儿童端"
              : "使用账户名和密码登录"}
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">账户名</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
              placeholder="字母、数字、下划线"
              autoCapitalize="off"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
              placeholder="至少 6 位"
            />
          </div>

          {isRegister && (
            <>
              <div>
                <label className="text-sm font-medium text-gray-700">家长密码</label>
                <input
                  type="password"
                  value={parentPassword}
                  onChange={(e) => setParentPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
                  placeholder="进入家长模式的独立密码"
                />
                <p className="mt-1 text-xs text-gray-400">
                  用于进入管理后台和发布视频，与登录密码分开
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">家庭名称</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
                />
              </div>
            </>
          )}

          <button
            type="button"
            onClick={isRegister ? handleRegister : handleLogin}
            disabled={loading}
            className={`w-full rounded-xl py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50 ${
              canSubmit ? "bg-orange-500" : "bg-orange-300"
            }`}
          >
            {loading ? "处理中..." : isRegister ? "注册" : "登录"}
          </button>
        </div>

        {error && <p className="mt-3 text-center text-sm text-red-500">{error}</p>}

        <p className="mt-4 text-center text-sm text-gray-500">
          {isRegister ? (
            <>
              已有账户？{" "}
              <Link href={loginHref} className="text-orange-600 hover:underline">
                去登录
              </Link>
            </>
          ) : (
            <>
              没有账户？{" "}
              <Link href={registerHref} className="text-orange-600 hover:underline">
                去注册
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export default function SetupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-gray-400">
          加载中...
        </div>
      }
    >
      <SetupContent />
    </Suspense>
  );
}
