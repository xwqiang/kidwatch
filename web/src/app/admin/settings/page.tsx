"use client";

import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";

export default function SettingsPage() {
  const [account, setAccount] = useState({ username: "", name: "" });
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [parentPassword, setParentPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/account")
      .then((r) => r.json())
      .then((d) => {
        setAccount({ username: d.username ?? "", name: d.name ?? "" });
        setName(d.name ?? "");
      });
  }, []);

  async function handleSave() {
    setLoading(true);
    setMessage("");
    setError("");

    const body: Record<string, string> = {};
    if (name && name !== account.name) body.name = name;
    if (password) body.password = password;
    if (parentPassword) body.parentPassword = parentPassword;
    if (password || parentPassword) body.currentPassword = currentPassword;

    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (res.ok) {
      setMessage("保存成功");
      setAccount({ username: data.username, name: data.name });
      setCurrentPassword("");
      setPassword("");
      setParentPassword("");
    } else {
      setError(data.error);
    }
    setLoading(false);
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">账户信息</h2>
          <div className="mt-4 space-y-3">
            <div>
              <label className="text-sm text-gray-500">账户名</label>
              <p className="font-medium text-gray-900">{account.username}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">家庭名称</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-orange-400"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">修改密码</h2>
          <p className="mt-1 text-sm text-gray-500">修改密码时需要输入当前登录密码</p>
          <div className="mt-4 space-y-3">
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="当前登录密码"
              className="w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-orange-400"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="新登录密码（留空不修改）"
              className="w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-orange-400"
            />
            <input
              type="password"
              value={parentPassword}
              onChange={(e) => setParentPassword(e.target.value)}
              placeholder="新家长密码（留空不修改）"
              className="w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-orange-400"
            />
          </div>
          <button
            onClick={handleSave}
            disabled={loading}
            className="mt-4 rounded-xl bg-orange-500 px-6 py-2 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
          >
            {loading ? "保存中..." : "保存"}
          </button>
          {message && <p className="mt-2 text-sm text-green-600">{message}</p>}
          {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="font-semibold text-amber-800">安全提示</h2>
          <ul className="mt-2 space-y-1 text-sm text-amber-700">
            <li>• 登录密码用于 Web 家长端和儿童端登录</li>
            <li>• 家长密码用于进入管理后台和发布视频，请勿告诉孩子</li>
            <li>• 儿童端地址：/watch</li>
            <li>• 三方平台视频链接可能随时失效，请定期检查</li>
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
}
