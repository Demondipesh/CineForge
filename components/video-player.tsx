"use client";

import { useEffect, useRef, useState } from "react";
import Hls, { Events, type ErrorData } from "hls.js";
import { AlertCircle, LoaderCircle, Maximize, Pause, Play, Volume2 } from "lucide-react";
import type {
  PlaybackSourceDetails,
  PlaybackSourceOption,
} from "@/src/types/video-source";

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPlaybackSourceDetails(value: unknown): value is PlaybackSourceDetails {
  if (!isRecord(value)
    || (value.sourceType !== "html5" && value.sourceType !== "hls")
    || typeof value.playbackUrl !== "string"
    || (value.subtitleUrl !== null && typeof value.subtitleUrl !== "string")
    || (value.subtitleLanguage !== null && typeof value.subtitleLanguage !== "string")) {
    return false;
  }

  try {
    const url = new URL(value.playbackUrl);
    if (url.protocol !== "https:" || url.username || url.password) return false;
    if (value.sourceType === "hls") return /\.m3u8$/i.test(url.pathname);
    return /\.(mp4|webm|ogv)$/i.test(url.pathname);
  } catch {
    return false;
  }
}

export function VideoPlayer({
  movieId,
  title,
  sources,
  developmentTestSource,
}: {
  movieId: number;
  title: string;
  sources: PlaybackSourceOption[];
  developmentTestSource?: string;
}) {
  const [selectedId, setSelectedId] = useState(sources[0]?.id ?? "");
  const [playbackSource, setPlaybackSource] = useState<PlaybackSourceDetails | null>(null);
  const isDevelopmentTest = process.env.NODE_ENV === "development"
    && developmentTestSource === "/test-media/sample.mp4";
  const [loading, setLoading] = useState(sources.length > 0 || isDevelopmentTest);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const selectedSource = sources.find((source) => source.id === selectedId) ?? sources[0];
  const selectedSourceId = selectedSource?.id ?? "";

  useEffect(() => {
    if (sources.length === 0) {
      setSelectedId("");
    } else if (!sources.some((source) => source.id === selectedId)) {
      setSelectedId(sources[0].id);
    }
  }, [selectedId, sources]);

  useEffect(() => {
    if (isDevelopmentTest) {
      setPlaybackSource(null);
      setLoading(true);
      setError("");
      setCurrentTime(0);
      setDuration(0);
      setPlaying(false);
      return;
    }

    if (!selectedSourceId) {
      setPlaybackSource(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setPlaybackSource(null);
    setLoading(true);
    setError("");
    setCurrentTime(0);
    setDuration(0);
    setPlaying(false);

    async function loadSelectedSource() {
      try {
        const response = await fetch(
          `/api/playback/${movieId}/sources/${encodeURIComponent(selectedSourceId)}`,
          { cache: "no-store", signal: controller.signal },
        );
        if (response.status === 404) {
          throw new Error("This source is no longer eligible for playback. Choose another source.");
        }
        if (!response.ok) {
          throw new Error("The selected playback source could not be loaded.");
        }

        const payload: unknown = await response.json();
        if (!isRecord(payload) || !isPlaybackSourceDetails(payload.source)) {
          throw new Error("The selected playback source has an unsupported format.");
        }
        setPlaybackSource(payload.source);
      } catch (loadError) {
        if (controller.signal.aborted) return;
        setLoading(false);
        setError(loadError instanceof Error
          ? loadError.message
          : "The selected playback source could not be loaded.");
      }
    }

    void loadSelectedSource();
    return () => controller.abort();
  }, [isDevelopmentTest, movieId, selectedSourceId]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || (!playbackSource && !isDevelopmentTest)) return;

    if (isDevelopmentTest && developmentTestSource) {
      video.src = developmentTestSource;
      video.load();
      return () => {
        video.pause();
        video.removeAttribute("src");
        video.load();
      };
    }

    if (!playbackSource) return;

    let hls: Hls | null = null;
    let handleHlsError: ((event: Events.ERROR, data: ErrorData) => void) | null = null;
    setLoading(true);
    setError("");

    if (playbackSource.sourceType === "html5") {
      video.src = playbackSource.playbackUrl;
      video.load();
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = playbackSource.playbackUrl;
      video.load();
    } else if (Hls.isSupported()) {
      hls = new Hls();
      handleHlsError = (_event, data) => {
        if (data.fatal) {
          setLoading(false);
          setError("This HLS stream could not be played. Try another authorized source.");
        }
      };
      hls.on(Events.ERROR, handleHlsError);
      hls.loadSource(playbackSource.playbackUrl);
      hls.attachMedia(video);
    } else {
      setLoading(false);
      setError("HLS playback is not supported by this browser.");
    }

    return () => {
      if (hls && handleHlsError) {
        hls.off(Events.ERROR, handleHlsError);
        hls.destroy();
      }
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [developmentTestSource, isDevelopmentTest, playbackSource]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setError("");
      void video.play().catch(() => {
        setLoading(false);
        setError("Playback could not start. Try another authorized source.");
      });
    } else {
      video.pause();
    }
  }

  function seekTo(value: string) {
    const video = videoRef.current;
    if (!video || !Number.isFinite(duration)) return;
    video.currentTime = Number(value);
  }

  function setPlaybackVolume(value: string) {
    const nextVolume = Number(value);
    const video = videoRef.current;
    if (!video || !Number.isFinite(nextVolume)) return;
    video.volume = nextVolume;
    setVolume(nextVolume);
  }

  async function toggleFullscreen() {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await player.requestFullscreen();
      }
    } catch {
      setError("Fullscreen mode is not available in this browser.");
    }
  }

  if (!selectedSource && !isDevelopmentTest) {
    return (
      <div className="grid min-h-64 place-items-center rounded-xl border border-white/10 bg-panel p-8 text-center sm:min-h-[420px]">
        <div>
          <AlertCircle className="mx-auto mb-3 text-white/40" size={30} />
          <h2 className="text-xl font-bold">Currently unavailable</h2>
          <p className="mt-2 text-sm text-white/55">No authorized MP4 or HLS playback source is currently available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {sources.length > 1 && (
        <label className="flex flex-wrap items-center gap-3 text-sm text-white/65">
          <span className="font-semibold text-white/85">Playback source</span>
          <select
            value={selectedSource.id}
            onChange={(event) => setSelectedId(event.target.value)}
            className="min-w-52 rounded-lg border border-white/15 bg-panel px-3 py-2 text-sm text-white outline-none focus:border-violet-400"
          >
            {sources.map((source) => (
              <option key={source.id} value={source.id}>
                {source.providerName} · {source.language}
              </option>
            ))}
          </select>
        </label>
      )}

      <div
        ref={playerRef}
        className="overflow-hidden rounded-xl border border-white/10 bg-black shadow-2xl fullscreen:flex fullscreen:h-screen fullscreen:w-screen fullscreen:flex-col fullscreen:rounded-none fullscreen:border-0"
      >
        <div className="relative aspect-video overflow-hidden bg-black fullscreen:flex-1 fullscreen:aspect-auto">
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-contain"
            playsInline
            preload="metadata"
            aria-label={`${title} video player`}
            onLoadStart={() => setLoading(true)}
            onWaiting={() => setLoading(true)}
            onCanPlay={() => setLoading(false)}
            onPlaying={() => { setLoading(false); setPlaying(true); }}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            onDurationChange={(event) => setDuration(event.currentTarget.duration)}
            onVolumeChange={(event) => setVolume(event.currentTarget.volume)}
            onError={() => {
              setLoading(false);
              setError("This video source could not be played. Try another authorized source.");
            }}
          >
            {playbackSource?.subtitleUrl && playbackSource.subtitleLanguage && (
              <track
                key={`${selectedSource?.id ?? "local-test"}-${playbackSource.subtitleLanguage}`}
                kind="subtitles"
                src={playbackSource.subtitleUrl}
                srcLang={playbackSource.subtitleLanguage}
                label={playbackSource.subtitleLanguage}
                default
              />
            )}
          </video>

          {loading && !error && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/50" aria-live="polite">
              <LoaderCircle className="animate-spin text-white" size={34} aria-label="Loading video" />
            </div>
          )}
          {error && (
            <div className="absolute inset-0 grid place-items-center bg-black/90 p-6 text-center" role="status">
              <div className="max-w-md">
                <AlertCircle className="mx-auto mb-3 text-rose-300" size={30} />
                <p className="text-sm font-semibold">{error}</p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 bg-[#101014] px-4 py-3 text-white">
          <input
            type="range"
            min="0"
            max={duration > 0 ? duration : 1}
            step="0.1"
            value={Math.min(currentTime, duration || 0)}
            disabled={duration <= 0}
            aria-label="Playback position"
            onChange={(event) => seekTo(event.target.value)}
            className="h-1 w-full cursor-pointer accent-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
          />

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlayback}
              disabled={(!playbackSource && !isDevelopmentTest) || Boolean(error)}
              aria-label={playing ? "Pause video" : "Play video"}
              className="rounded p-1 text-white transition hover:text-violet-300 disabled:opacity-40"
            >
              {playing ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <span className="min-w-[5.5rem] text-xs tabular-nums text-white/70">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
            <Volume2 className="shrink-0 text-white/70" size={17} />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              aria-label="Volume"
              onChange={(event) => setPlaybackVolume(event.target.value)}
              className="w-20 cursor-pointer accent-violet-400 sm:w-28"
            />
            <span className="ml-auto hidden text-xs text-white/45 sm:inline">
              {selectedSource
                ? `${selectedSource.providerName} · ${selectedSource.language}`
                : "Local development test file"}
              {playbackSource?.subtitleUrl && playbackSource.subtitleLanguage ? " · Subtitles available" : ""}
            </span>
            <button
              type="button"
              onClick={() => { void toggleFullscreen(); }}
              aria-label="Enter fullscreen"
              className="rounded p-1 text-white transition hover:text-violet-300"
            >
              <Maximize size={19} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
