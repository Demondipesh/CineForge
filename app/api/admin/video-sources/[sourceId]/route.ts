import { NextResponse } from "next/server";
import { isAdminConfigured, isAuthorizedAdmin } from "@/src/lib/admin-auth";
import { prisma } from "@/src/lib/prisma";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ sourceId: string }> },
) {
  if (!isAuthorizedAdmin(request)) {
    const status = isAdminConfigured() ? 401 : 503;
    return NextResponse.json({
      error: isAdminConfigured()
        ? "Administrator access is required."
        : "Admin source management is not configured on this server.",
    }, { status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must contain valid JSON." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || !("enabled" in body) || typeof body.enabled !== "boolean") {
    return NextResponse.json({ error: "Set enabled to true or false." }, { status: 400 });
  }

  const { sourceId } = await params;
  try {
    const result = await prisma.videoSource.updateMany({
      where: { id: sourceId },
      data: { availabilityStatus: body.enabled ? "available" : "disabled" },
    });
    if (result.count === 0) {
      return NextResponse.json({ error: "Video source was not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, availabilityStatus: body.enabled ? "available" : "disabled" });
  } catch (error) {
    console.error("Could not update video source availability.", error);
    return NextResponse.json({ error: "Could not update this source. Check the database configuration." }, { status: 503 });
  }
}
