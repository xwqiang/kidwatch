"use client";

import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import Link from "next/link";

type Stats = {
  videoCount: number;
  username: string;
  name: string;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/account")
      .then((r) => r.json())
      .then(setStats);
  }, []);

  return (
    <AdminLayout>
      <div className="grid gap-6 sm:grid-cols-2">
        {[
          { label: "已发布视频", value: stats?.videoCount ?? "-", icon: "🎬", href: "/admin/videos" },
          { label: "家庭名称", value: stats?.name ?? "-", icon: "🏠", href: "/admin/settings" },
        ].map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{card.icon}</span>
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">快速开始</h2>
        <ol className="mt-4 space-y-3 text-sm text-gray-600">
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-600">1</span>
            在抖音 App 收藏想给孩子看的视频
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-600">2</span>
            在「视频管理」绑定抖音 Cookie，从收藏列表添加到播放列表
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-600">3</span>
            <span>
              儿童端地址：
              <Link href="/watch" className="ml-1 text-orange-600 hover:underline">
                /watch
              </Link>
            </span>
          </li>
        </ol>
      </div>
    </AdminLayout>
  );
}
