"use client";

import { useState } from "react";
import { CheckCircle2, LoaderCircle, LockKeyhole } from "lucide-react";
import type { ConfiguredVideoProvider, VideoSourceType } from "@/src/types/video-source";

interface AdminSource {
  id: string;
  movieId: number;
  providerName: string;
  playbackUrl: string;
  sourceType: string;
  language: string;
  subtitlesAvailable: boolean;
  subtitleUrl: string | null;
  subtitleLanguage: string | null;
  authorizationStatus: string;
  authorizationReference: string;
  availabilityStatus: string;
}

interface AdminData {
  providers: ConfiguredVideoProvider[];
  sources: AdminSource[];
}

export function VideoSourceAdmin() {
  const [token, setToken] = useState("");
  const [data, setData] = useState<AdminData | null>(null);
  const [providerName, setProviderName] = useState("");
  const [sourceType, setSourceType] = useState<VideoSourceType>("youtube");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadSources(accessToken: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/video-sources", {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load video sources.");
      const nextData = result as AdminData;
      setData(nextData);
      const selectedProvider = nextData.providers.find((provider) => provider.name === providerName) ?? nextData.providers[0];
      setProviderName((current) => current || selectedProvider?.name || "");
      setSourceType((current) => {
        const available = selectedProvider?.supportedTypes ?? [];
        return available.includes(current) ? current : available[0] ?? "youtube";
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load video sources.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await loadSources(token);
  }

  async function handleAddSource(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/video-sources", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          movieId: form.get("movieId"),
          providerName,
          sourceType,
          playbackUrl: form.get("playbackUrl"),
          language: form.get("language"),
          subtitlesAvailable: form.get("subtitlesAvailable") === "on",
          subtitleUrl: form.get("subtitleUrl"),
          subtitleLanguage: form.get("subtitleLanguage"),
          authorizationConfirmed: form.get("authorizationConfirmed") === "on",
          authorizationReference: form.get("authorizationReference"),
          enabled: form.get("enabled") === "on",
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save this source.");
      setNotice("Authorized source added.");
      formElement.reset();
      await loadSources(token);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this source.");
    } finally {
      setBusy(false);
    }
  }

  async function setEnabled(source: AdminSource, enabled: boolean) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/video-sources/${encodeURIComponent(source.id)}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ enabled }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update source.");
      await loadSources(token);
      setNotice(enabled ? "Playback source enabled." : "Playback source disabled.");
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update source.");
    } finally {
      setBusy(false);
    }
  }

  const selectedProvider = data?.providers.find((provider) => provider.name === providerName);
  const configuredSourceTypes = selectedProvider?.supportedTypes ?? [];

  return (
    <section className="mt-8 space-y-8">
      {!data ? (
        <form onSubmit={handleLogin} className="max-w-xl rounded-xl border border-white/[0.08] bg-panel p-5 sm:p-6">
          <label htmlFor="admin-token" className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <LockKeyhole size={15} className="text-violet-300" /> Administrator token
          </label>
          <p className="mb-4 text-xs leading-5 text-white/45">Token is kept in memory for this page only and sent in an Authorization header. Use HTTPS in production.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="admin-token"
              type="password"
              autoComplete="current-password"
              required
              value={token}
              onChange={(event) => setToken(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
              placeholder="Server-configured admin token"
            />
            <button type="submit" disabled={busy} className="rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-ink transition hover:bg-violet-100 disabled:opacity-50">
              {busy ? "Checking..." : "Continue"}
            </button>
          </div>
        </form>
      ) : (
        <>
          <form onSubmit={handleAddSource} className="grid gap-4 rounded-xl border border-white/[0.08] bg-panel p-5 sm:grid-cols-2 sm:p-6">
            <h2 className="text-lg font-bold sm:col-span-2">Add playback source</h2>
            <label className="space-y-2 text-xs font-semibold text-white/70">
              TMDB movie ID
              <input name="movieId" type="number" min="1" step="1" required className="w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400" placeholder="e.g. 550" />
            </label>
            <label className="space-y-2 text-xs font-semibold text-white/70">
              Provider
              <select
                value={providerName}
                onChange={(event) => {
                  const nextProvider = data.providers.find((item) => item.name === event.target.value);
                  setProviderName(event.target.value);
                  setSourceType(nextProvider?.supportedTypes[0] ?? "youtube");
                }}
                required
                className="w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400"
              >
                {data.providers.map((provider) => <option key={provider.name} value={provider.name}>{provider.name}</option>)}
              </select>
              {selectedProvider && <span className="block font-normal text-white/35">Allowed: {selectedProvider.allowedDomains.join(", ")}</span>}
            </label>
            <label className="space-y-2 text-xs font-semibold text-white/70">
              Source type
              <select
                value={sourceType}
                onChange={(event) => setSourceType(event.target.value as VideoSourceType)}
                className="w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400"
              >
                {configuredSourceTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label className="space-y-2 text-xs font-semibold text-white/70">
              Playback URL
              <input name="playbackUrl" type="url" required maxLength={2048} className="w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400" placeholder="https://..." />
            </label>
            <label className="space-y-2 text-xs font-semibold text-white/70">
              Audio language
              <input name="language" required minLength={2} maxLength={32} className="w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400" placeholder="English" />
            </label>
            <div className="space-y-3 rounded-lg border border-white/[0.07] p-4 sm:col-span-2">
              <label className="flex items-center gap-2 text-xs text-white/70">
                <input name="subtitlesAvailable" type="checkbox" className="accent-violet-400" /> Subtitles available from provider or WebVTT track
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <input name="subtitleUrl" type="url" maxLength={2048} className="rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400" placeholder="Optional .vtt subtitle URL" />
                <input name="subtitleLanguage" maxLength={32} className="rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400" placeholder="Subtitle language (e.g. en)" />
              </div>
            </div>
            <label className="space-y-2 text-xs font-semibold text-white/70 sm:col-span-2">
              Licensing / authorization record
              <textarea name="authorizationReference" required minLength={3} maxLength={500} rows={3} className="w-full resize-y rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400" placeholder="Internal license ID, contract reference, or authorization details (do not enter credentials)" />
            </label>
            <div className="flex flex-col gap-3 text-xs text-white/70 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <label className="flex items-center gap-2"><input name="authorizationConfirmed" type="checkbox" required className="accent-violet-400" /> I confirm CineForge is authorized to distribute this source.</label>
                <label className="flex items-center gap-2"><input name="enabled" type="checkbox" defaultChecked className="accent-violet-400" /> Enable source immediately</label>
              </div>
              <button type="submit" disabled={busy || !selectedProvider} className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-xs font-bold text-ink transition hover:bg-violet-100 disabled:opacity-50">
                {busy && <LoaderCircle size={14} className="animate-spin" />} Add source
              </button>
            </div>
          </form>

          <section>
            <h2 className="mb-4 text-lg font-bold">Registered sources</h2>
            {data.sources.length === 0 ? (
              <p className="rounded-xl border border-white/[0.08] bg-panel p-5 text-sm text-white/45">No video sources registered.</p>
            ) : (
              <div className="space-y-3">
                {data.sources.map((source) => (
                  <article key={source.id} className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-panel p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold">{source.providerName} <span className="text-white/35">· Movie {source.movieId} · {source.language}</span></p>
                      <p className="mt-1 truncate text-xs text-white/40">{source.sourceType} · {source.playbackUrl}</p>
                      <p className="mt-1 text-[11px] text-white/45">Authorization: {source.authorizationStatus} · Record: {source.authorizationReference}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-xs text-white/55">{source.availabilityStatus === "available" ? "Enabled" : "Disabled"}</span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setEnabled(source, source.availabilityStatus !== "available")}
                        className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold transition hover:bg-white/10 disabled:opacity-50"
                      >
                        {source.availabilityStatus === "available" ? "Disable" : "Enable"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {error && <p role="alert" className="rounded-lg border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
      {notice && <p role="status" className="inline-flex items-center gap-2 rounded-lg border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-200"><CheckCircle2 size={16} />{notice}</p>}
    </section>
  );
}
