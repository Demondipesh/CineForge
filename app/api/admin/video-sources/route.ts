import { NextResponse } from "next/server";
import { isAdminConfigured, isAuthorizedAdmin } from "@/src/lib/admin-auth";
import { prisma } from "@/src/lib/prisma";
import {
  getConfiguredProviders,
  isVideoSourceType,
  requireLanguage,
  validatePlaybackUrl,
  validateSubtitleUrl,
  VideoProviderConfigurationError,
  VideoSourceValidationError,
} from "@/src/lib/video-sources";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function unauthorizedResponse() {
  if (!isAdminConfigured()) {
    return NextResponse.json({ error: "Admin source management is not configured on this server." }, { status: 503 });
  }
  return NextResponse.json({ error: "Administrator access is required." }, { status: 401 });
}

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) return unauthorizedResponse();

  try {
    const [providers, sources] = await Promise.all([
      Promise.resolve(getConfiguredProviders()),
      prisma.videoSource.findMany({
        include: { provider: { select: { name: true } } },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      providers,
      sources: sources.map((source) => ({
        id: source.id,
        movieId: source.movieId,
        providerName: source.provider.name,
        playbackUrl: source.playbackUrl,
        sourceType: source.sourceType,
        language: source.language,
        subtitlesAvailable: source.subtitlesAvailable,
        subtitleUrl: source.subtitleUrl,
        subtitleLanguage: source.subtitleLanguage,
        authorizationStatus: source.authorizationStatus,
        authorizationReference: source.authorizationReference,
        availabilityStatus: source.availabilityStatus,
      })),
    });
  } catch (error) {
    if (error instanceof VideoProviderConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("Could not load authorized video sources.", error);
    return NextResponse.json({ error: "Could not load video sources. Check the database and provider configuration." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!isAuthorizedAdmin(request)) return unauthorizedResponse();

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Request body must be an object." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Request body must contain valid JSON." }, { status: 400 });
  }

  try {
    const movieId = Number(body.movieId);
    if (!Number.isSafeInteger(movieId) || movieId < 1) {
      return NextResponse.json({ error: "Movie ID must be a positive TMDB movie ID." }, { status: 400 });
    }
    if (typeof body.providerName !== "string") {
      return NextResponse.json({ error: "Choose a configured provider." }, { status: 400 });
    }
    const sourceType = body.sourceType;
    if (!isVideoSourceType(sourceType)) {
      return NextResponse.json({ error: "Choose a supported source type." }, { status: 400 });
    }
    if (typeof body.playbackUrl !== "string" || body.playbackUrl.length > 2048) {
      return NextResponse.json({ error: "Playback URL is required and must be no longer than 2048 characters." }, { status: 400 });
    }
    if (body.authorizationConfirmed !== true) {
      return NextResponse.json({ error: "Confirm that this source is authorized for CineForge playback." }, { status: 400 });
    }
    const authorizationReference = body.authorizationReference;
    if (typeof authorizationReference !== "string"
      || authorizationReference.trim().length < 3
      || authorizationReference.trim().length > 500) {
      return NextResponse.json({ error: "Provide a licensing or authorization reference (3–500 characters)." }, { status: 400 });
    }
    const subtitlesAvailable = body.subtitlesAvailable;
    if (typeof subtitlesAvailable !== "boolean") {
      return NextResponse.json({ error: "Set whether subtitles are available." }, { status: 400 });
    }

    const providers = getConfiguredProviders();
    const provider = providers.find((item) => item.name === body.providerName);
    if (!provider) {
      return NextResponse.json({ error: "That provider is not configured on this server." }, { status: 400 });
    }

    const playbackUrl = validatePlaybackUrl(body.playbackUrl, sourceType, provider);
    const language = requireLanguage(body.language, "Language");
    const subtitleUrl = body.subtitleUrl
      ? validateSubtitleUrl(String(body.subtitleUrl), provider)
      : null;
    const subtitleLanguage = subtitleUrl
      ? requireLanguage(body.subtitleLanguage, "Subtitle language")
      : null;
    if (subtitlesAvailable && !subtitleUrl && sourceType !== "iframe" && sourceType !== "youtube") {
      return NextResponse.json({ error: "A WebVTT subtitle URL is required for HTML5 and HLS sources with subtitles." }, { status: 400 });
    }

    const source = await prisma.$transaction(async (transaction) => {
      const savedProvider = await transaction.provider.upsert({
        where: { name: provider.name },
        create: {
          name: provider.name,
          allowedDomains: JSON.stringify(provider.allowedDomains),
          supportedTypes: JSON.stringify(provider.supportedTypes),
        },
        update: {
          allowedDomains: JSON.stringify(provider.allowedDomains),
          supportedTypes: JSON.stringify(provider.supportedTypes),
        },
      });

      return transaction.videoSource.create({
        data: {
          movieId,
          providerId: savedProvider.id,
          playbackUrl,
          sourceType,
          language,
          subtitlesAvailable,
          subtitleUrl,
          subtitleLanguage,
          authorizationStatus: "authorized",
          authorizationReference: authorizationReference.trim(),
          availabilityStatus: body.enabled === false ? "disabled" : "available",
        },
        include: { provider: { select: { name: true } } },
      });
    });

    return NextResponse.json({
      source: {
        id: source.id,
        movieId: source.movieId,
        providerName: source.provider.name,
        playbackUrl: source.playbackUrl,
        sourceType: source.sourceType,
        language: source.language,
        subtitlesAvailable: source.subtitlesAvailable,
        subtitleUrl: source.subtitleUrl,
        subtitleLanguage: source.subtitleLanguage,
        authorizationStatus: source.authorizationStatus,
        authorizationReference: source.authorizationReference,
        availabilityStatus: source.availabilityStatus,
      },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof VideoSourceValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof VideoProviderConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("Could not add video source.", error);
    return NextResponse.json({ error: "Could not save this source. Check the database configuration." }, { status: 503 });
  }
}
