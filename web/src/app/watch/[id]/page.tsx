"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { VideoPlayer } from "@/components/VideoPlayer";

type Video = {
  id: string;
  title: string;
  playUrl: string;
  coverUrl: string | null;
};

export default function WatchPlayerPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/videos");
      if (res.status === 401) {
        router.replace("/setup?next=/watch");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "加载失败");
        setLoading(false);
        return;
      }

      const found = (data.videos ?? []).find((v: Video) => v.id === id);
      if (!found) {
        setError("视频不存在");
      } else {
        setVideo(found);
      }
      setLoading(false);
    }

    load();
  }, [id, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-white" />
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-black text-white">
        <p>{error || "视频不存在"}</p>
        <Link href="/watch" className="text-blue-400 hover:underline">
          返回列表
        </Link>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-black">
      <Link
        href="/watch"
        className="absolute left-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-black/50 text-2xl text-white backdrop-blur transition hover:bg-black/70"
      >
        ✕
      </Link>

      <VideoPlayer
        src={`/api/videos/${video.id}/stream`}
        title={video.title}
        poster={video.coverUrl}
      />
    </div>
  );
}
