export const VIDEO_SOURCE_TYPES = ["iframe", "html5", "hls", "youtube"] as const;

export type VideoSourceType = (typeof VIDEO_SOURCE_TYPES)[number];
export type NativePlaybackSourceType = Extract<VideoSourceType, "html5" | "hls">;
export type VideoSourceAvailability = "available" | "disabled";
export type VideoAuthorizationStatus = "authorized" | "revoked";

export interface PublicVideoSource {
  id: string;
  providerName: string;
  playbackUrl: string;
  sourceType: NativePlaybackSourceType;
  language: string;
  subtitlesAvailable: boolean;
  subtitleUrl: string | null;
  subtitleLanguage: string | null;
}

export type PlaybackSourceOption = Pick<
  PublicVideoSource,
  "id" | "providerName" | "sourceType" | "language" | "subtitlesAvailable"
>;

export type PlaybackSourceDetails = Pick<
  PublicVideoSource,
  "playbackUrl" | "sourceType" | "subtitleUrl" | "subtitleLanguage"
>;

export interface ConfiguredVideoProvider {
  name: string;
  allowedDomains: string[];
  supportedTypes: VideoSourceType[];
}
