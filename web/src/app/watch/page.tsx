"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ParentGate } from "@/components/ParentGate";

type Video = {
  id: string;
  title: string;
  coverUrl: string | null;
  platform: string;
  duration: number | null;
};

export default function WatchPage() {
  const router = useRouter();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showParentGate, setShowParentGate] = useState(false);

  const loadVideos = useCallback(async () => {
    setLoading(true);
    setError("");

    const res = await fetch("/api/videos");
    if (res.status === 401) {
      router.replace("/setup?next=/watch");
      return;
    }

    const data = await res.json();
    if (res.ok) {
      setVideos(data.videos ?? []);
    } else {
      setError(data.error || "加载失败");
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  if (showParentGate) {
    return (
      <ParentGate
        onSuccess={() => {
          router.push("/admin");
        }}
        onCancel={() => setShowParentGate(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50">
      <header className="sticky top-0 z-10 border-b border-blue-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">📺</span>
            <div>
              <h1 className="text-xl font-bold text-gray-900">我的视频</h1>
              <p className="text-xs text-gray-500">KidWatch 儿童端</p>
            </div>
          </div>
          <button
            onClick={() => setShowParentGate(true)}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 text-xl transition hover:bg-blue-200"
            title="家长模式"
          >
            🔒
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-24">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-500" />
          </div>
        ) : error ? (
          <p className="py-24 text-center text-red-500">{error}</p>
        ) : videos.length === 0 ? (
          <div className="py-24 text-center">
            <div className="text-6xl">🎬</div>
            <p className="mt-4 text-lg font-medium text-gray-700">暂无视频</p>
            <p className="mt-1 text-sm text-gray-400">请家长在后台发布视频</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {videos.map((video) => (
              <Link
                key={video.id}
                href={`/watch/${video.id}`}
                className="group overflow-hidden rounded-3xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-blue-100">
                  {video.coverUrl ? (
                    <img
                      src={video.coverUrl}
                      alt=""
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-5xl">
                      🎬
                    </div>
                  )}
                </div>
                <p className="line-clamp-2 px-4 py-3 text-center text-sm font-semibold text-gray-800">
                  {video.title}
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
