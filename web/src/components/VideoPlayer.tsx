"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type VideoPlayerProps = {
  src: string;
  title: string;
  poster?: string | null;
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function VideoPlayer({ src, title, poster }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [seeking, setSeeking] = useState(false);
  const [error, setError] = useState("");

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  useEffect(() => {
    setError("");
    setCurrentTime(0);
    setDuration(0);
    setPlaying(true);
  }, [src]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      video.pause();
      setPlaying(false);
    }
  }, []);

  const handleSeek = useCallback(
    (value: number) => {
      const video = videoRef.current;
      if (!video || !duration) return;
      const next = (value / 100) * duration;
      video.currentTime = next;
      setCurrentTime(next);
    },
    [duration],
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onTimeUpdate = () => {
      if (!seeking) setCurrentTime(video.currentTime);
    };
    const onDurationChange = () => setDuration(video.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onLoadedMetadata = () => setDuration(video.duration || 0);
    const onError = () => setError("视频加载失败，请重新导入后再试");

    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("durationchange", onDurationChange);
    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("error", onError);

    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("durationchange", onDurationChange);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("error", onError);
    };
  }, [seeking, src]);

  return (
    <div className="flex h-screen flex-col bg-black">
      <div className="relative min-h-0 flex-1">
        <video
          key={src}
          ref={videoRef}
          src={src}
          poster={poster ?? undefined}
          autoPlay
          playsInline
          className="h-full w-full object-contain"
          onClick={togglePlay}
        />
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 px-6 text-center text-sm text-white">
            {error}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-white/10 bg-black/90 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <p className="mb-3 truncate text-base font-semibold text-white">{title}</p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-xl text-white transition hover:bg-white/25"
            aria-label={playing ? "暂停" : "播放"}
          >
            {playing ? "⏸" : "▶️"}
          </button>

          <span className="w-12 shrink-0 text-sm tabular-nums text-white/80">
            {formatTime(currentTime)}
          </span>

          <input
            type="range"
            min={0}
            max={100}
            step={0.1}
            value={progress}
            onChange={(e) => {
              setSeeking(true);
              handleSeek(Number(e.target.value));
            }}
            onPointerUp={() => setSeeking(false)}
            onPointerCancel={() => setSeeking(false)}
            className="h-3 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-orange-500 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-orange-500"
            aria-label="播放进度"
          />

          <span className="w-12 shrink-0 text-right text-sm tabular-nums text-white/80">
            {formatTime(duration)}
          </span>
        </div>
      </div>
    </div>
  );
}
