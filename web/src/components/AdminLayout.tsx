"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ParentGate } from "@/components/ParentGate";
import { AdminNav } from "@/components/AdminNav";

type AdminLayoutProps = {
  children: React.ReactNode;
};

export function AdminLayout({ children }: AdminLayoutProps) {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/parent/auth")
      .then((r) => r.json())
      .then((d) => setAuthenticated(d.authenticated))
      .catch(() => setAuthenticated(false));
  }, []);

  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
      </div>
    );
  }

  if (!authenticated) {
    return <ParentGate onSuccess={() => setAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      <header className="border-b border-orange-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📺</span>
            <div>
              <h1 className="text-lg font-bold text-gray-900">KidWatch</h1>
              <p className="text-xs text-gray-500">家长管理后台</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/watch"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              儿童端
            </Link>
            <Link
              href="/"
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              首页
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-6">
        <AdminNav />
        <main className="mt-6">{children}</main>
      </div>
    </div>
  );
}
