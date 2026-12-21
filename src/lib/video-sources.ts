import "server-only";

import { isIP } from "node:net";
import { prisma } from "@/src/lib/prisma";
import { VIDEO_SOURCE_TYPES } from "@/src/types/video-source";
import type {
  ConfiguredVideoProvider,
  PublicVideoSource,
  VideoSourceType,
} from "@/src/types/video-source";

const YOUTUBE_PROVIDER: ConfiguredVideoProvider = {
  name: "YouTube",
  allowedDomains: ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "youtube-nocookie.com", "www.youtube-nocookie.com"],
  supportedTypes: ["youtube"],
};

export class VideoSourceValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VideoSourceValidationError";
  }
}

export class VideoProviderConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VideoProviderConfigurationError";
  }
}

export function getConfiguredProviders(): ConfiguredVideoProvider[] {
  const raw = process.env.CINEFORGE_VIDEO_PROVIDERS;
  if (!raw) return [YOUTUBE_PROVIDER];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new VideoProviderConfigurationError("CINEFORGE_VIDEO_PROVIDERS must be valid JSON.");
  }

  if (!Array.isArray(parsed)) {
    throw new VideoProviderConfigurationError("CINEFORGE_VIDEO_PROVIDERS must be a JSON array.");
  }

  const providers: ConfiguredVideoProvider[] = [YOUTUBE_PROVIDER];
  for (const item of parsed) {
    if (!item || typeof item !== "object") {
      throw new VideoProviderConfigurationError("Each configured video provider must be an object.");
    }

    const candidate = item as Record<string, unknown>;
    if (typeof candidate.name !== "string" || !candidate.name.trim() || candidate.name.trim() === YOUTUBE_PROVIDER.name) {
      throw new VideoProviderConfigurationError("Configured provider names must be non-empty and must not replace YouTube.");
    }
    if (!Array.isArray(candidate.allowedDomains) || candidate.allowedDomains.length === 0
      || !candidate.allowedDomains.every((domain) => typeof domain === "string" && isValidDomain(domain))) {
      throw new VideoProviderConfigurationError(`Provider "${candidate.name}" must have a list of valid, exact allowed domains.`);
    }
    if (!Array.isArray(candidate.supportedTypes) || candidate.supportedTypes.length === 0
      || !candidate.supportedTypes.every((sourceType) => typeof sourceType === "string" && VIDEO_SOURCE_TYPES.includes(sourceType as VideoSourceType))) {
      throw new VideoProviderConfigurationError(`Provider "${candidate.name}" must have a list of supported source types.`);
    }

    const name = candidate.name.trim();
    if (providers.some((provider) => provider.name.toLowerCase() === name.toLowerCase())) {
      throw new VideoProviderConfigurationError(`Provider "${name}" is configured more than once.`);
    }

    providers.push({
      name,
      allowedDomains: [...new Set((candidate.allowedDomains as string[]).map((domain) => domain.toLowerCase()))],
      supportedTypes: [...new Set(candidate.supportedTypes as VideoSourceType[])],
    });
  }

  return providers;
}

function isValidDomain(domain: string) {
  if (domain !== domain.trim() || domain.includes("*") || domain.includes("/") || domain.includes(":")) return false;
  const normalized = domain.toLowerCase();
  return normalized.length <= 253
    && normalized.includes(".")
    && isIP(normalized) === 0
    && !normalized.endsWith(".")
    && normalized.split(".").every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label));
}

function parseHttpsUrl(rawUrl: string) {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new VideoSourceValidationError("Enter a valid HTTPS playback URL.");
  }
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new VideoSourceValidationError("Playback URLs must use HTTPS and cannot include credentials.");
  }
  if ([...url.searchParams.keys()].some((key) => /^(token|access_token|api_key|key|secret|password|signature|sig|auth|authorization|credential|x-amz-|x-goog-)/i.test(key))) {
    throw new VideoSourceValidationError("Do not put credentials or signed access tokens in playback URLs.");
  }
  return url;
}

function providerAllowsHost(provider: ConfiguredVideoProvider, hostname: string) {
  return provider.allowedDomains.includes(hostname.toLowerCase());
}

function normalizeYouTubeUrl(url: URL, provider: ConfiguredVideoProvider) {
  if (!provider.supportedTypes.includes("youtube")) {
    throw new VideoSourceValidationError("This provider does not support YouTube embeds.");
  }

  const host = url.hostname.toLowerCase();
  if (!providerAllowsHost(provider, host)) {
    throw new VideoSourceValidationError("YouTube URLs must use a supported YouTube domain.");
  }

  let videoId = "";
  if (host === "youtu.be") {
    videoId = url.pathname.split("/").filter(Boolean)[0] ?? "";
  } else if (url.pathname === "/watch") {
    videoId = url.searchParams.get("v") ?? "";
  } else {
    videoId = url.pathname.match(/^\/embed\/([A-Za-z0-9_-]{11})\/?$/)?.[1] ?? "";
  }
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    throw new VideoSourceValidationError("Enter a standard YouTube video or embed URL.");
  }
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
}

export function validatePlaybackUrl(rawUrl: string, sourceType: VideoSourceType, provider: ConfiguredVideoProvider) {
  if (!provider.supportedTypes.includes(sourceType)) {
    throw new VideoSourceValidationError(`${provider.name} is not configured for ${sourceType} playback.`);
  }

  const url = parseHttpsUrl(rawUrl);
  if (sourceType === "youtube") return normalizeYouTubeUrl(url, provider);
  if (!providerAllowsHost(provider, url.hostname)) {
    throw new VideoSourceValidationError("Playback URL domain is not allowlisted for this provider.");
  }

  if (sourceType === "html5" && !/\.(mp4|webm|ogv)$/i.test(url.pathname)) {
    throw new VideoSourceValidationError("HTML5 video URLs must end in .mp4, .webm, or .ogv.");
  }
  if (sourceType === "hls" && !/\.m3u8$/i.test(url.pathname)) {
    throw new VideoSourceValidationError("HLS URLs must end in .m3u8.");
  }
  return url.toString();
}

export function validateSubtitleUrl(rawUrl: string, provider: ConfiguredVideoProvider) {
  const url = parseHttpsUrl(rawUrl);
  if (!providerAllowsHost(provider, url.hostname) || !/\.vtt$/i.test(url.pathname)) {
    throw new VideoSourceValidationError("Subtitle tracks must be HTTPS WebVTT (.vtt) files on an allowlisted provider domain.");
  }
  return url.toString();
}

export function requireLanguage(value: unknown, label: string) {
  if (typeof value !== "string" || value.trim().length < 2 || value.trim().length > 32) {
    throw new VideoSourceValidationError(`${label} must be between 2 and 32 characters.`);
  }
  return value.trim();
}

export async function getPlayableVideoSources(movieId: number, sourceId?: string): Promise<PublicVideoSource[]> {
  const configuredProviders = getConfiguredProviders();
  const now = new Date();
  const sources = await prisma.videoSource.findMany({
    where: {
      ...(sourceId ? { id: sourceId } : {}),
      movieId,
      authorizationStatus: "authorized",
      availabilityStatus: "available",
      isActive: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      AND: [{
        OR: [
          { contentLicenseId: null },
          {
            contentLicense: {
              is: {
                authorizationStatus: "authorized",
                OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
              },
            },
          },
        ],
      }],
      provider: { name: { in: configuredProviders.map((provider) => provider.name) } },
    },
    include: { provider: true },
    orderBy: [{ language: "asc" }, { createdAt: "asc" }],
  });

  const validSources: PublicVideoSource[] = [];
  for (const source of sources) {
    const provider = configuredProviders.find((item) => item.name === source.provider.name);
    if (!provider) continue;

    try {
      const sourceType = source.sourceType;
      if (!isVideoSourceType(sourceType)) {
        throw new VideoSourceValidationError("Stored source type is unsupported.");
      }
      if (sourceType !== "html5" && sourceType !== "hls") continue;
      const playbackUrl = validatePlaybackUrl(source.playbackUrl, sourceType, provider);
      const subtitleUrl = source.subtitleUrl
        ? validateSubtitleUrl(source.subtitleUrl, provider)
        : null;
      validSources.push({
        id: source.id,
        providerName: source.provider.name,
        playbackUrl,
        sourceType,
        language: source.language,
        subtitlesAvailable: source.subtitlesAvailable,
        subtitleUrl,
        subtitleLanguage: source.subtitleLanguage,
      });
    } catch (error) {
      console.error(`Skipping invalid stored video source ${source.id}.`, error);
    }
  }

  return validSources;
}

export function isVideoSourceType(value: unknown): value is VideoSourceType {
  return typeof value === "string" && VIDEO_SOURCE_TYPES.includes(value as VideoSourceType);
}
