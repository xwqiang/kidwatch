"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { DouyinImportPanel } from "@/components/DouyinImportPanel";

type Video = {
  id: string;
  title: string;
  coverUrl: string | null;
  platform: string;
  duration: number | null;
  publishedAt: string;
};

const platformLabel: Record<string, string> = {
  DOUYIN: "抖音",
  XIAOHONGSHU: "小红书",
  OTHER: "其他",
};

export default function VideosPage() {
  const [videos, setVideos] = useState<Video[]>([]);

  const loadVideos = useCallback(() => {
    fetch("/api/videos")
      .then((r) => r.json())
      .then((d) => setVideos(d.videos ?? []));
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  async function handleDelete(id: string) {
    if (!confirm("确定要删除这个视频吗？")) return;
    await fetch(`/api/videos/${id}`, { method: "DELETE" });
    setVideos((prev) => prev.filter((v) => v.id !== id));
  }

  function formatDuration(seconds: number | null) {
    if (!seconds) return "";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  return (
    <AdminLayout>
      <DouyinImportPanel
        onAdded={(added) => setVideos((prev) => [...added, ...prev])}
      />

      <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          播放列表 ({videos.length})
        </h2>

        {videos.length === 0 ? (
          <p className="py-8 text-center text-gray-400">还没有添加视频</p>
        ) : (
          <div className="space-y-3">
            {videos.map((video) => (
              <div
                key={video.id}
                className="flex items-center gap-4 rounded-xl border border-gray-100 p-3 transition hover:bg-gray-50"
              >
                {video.coverUrl ? (
                  <img
                    src={video.coverUrl}
                    alt=""
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 text-2xl">
                    🎬
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-gray-900">{video.title}</p>
                  <p className="text-sm text-gray-400">
                    {platformLabel[video.platform] ?? video.platform}
                    {video.duration ? ` · ${formatDuration(video.duration)}` : ""}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(video.id)}
                  className="rounded-lg px-3 py-1.5 text-sm text-red-500 hover:bg-red-50"
                >
                  删除
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
