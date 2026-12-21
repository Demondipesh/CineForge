import { NextResponse } from "next/server";
import { getPlayableVideoSources } from "@/src/lib/video-sources";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ movieId: string; sourceId: string }> },
) {
  const { movieId: movieIdParam, sourceId } = await params;
  const movieId = Number(movieIdParam);
  if (!Number.isSafeInteger(movieId) || movieId < 1 || !sourceId) {
    return NextResponse.json({ error: "Playback source was not found." }, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  try {
    const [source] = await getPlayableVideoSources(movieId, sourceId);
    if (!source) {
      return NextResponse.json({ error: "Playback source was not found." }, {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    return NextResponse.json({
      source: {
        sourceType: source.sourceType,
        playbackUrl: source.playbackUrl,
        subtitleUrl: source.subtitleUrl,
        subtitleLanguage: source.subtitleLanguage,
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load eligible playback source.", error);
    return NextResponse.json({ error: "Playback is temporarily unavailable." }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
