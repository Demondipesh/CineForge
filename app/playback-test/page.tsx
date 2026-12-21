import { existsSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { VideoPlayer } from "@/components/video-player";

export const dynamic = "force-dynamic";

export default function PlaybackTestPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  const samplePath = join(process.cwd(), "public", "test-media", "sample.mp4");
  const sampleExists = existsSync(samplePath);

  return (
    <main className="min-h-screen bg-ink text-white">
      <SiteHeader />
      <div className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
        <section>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">
            Development only
          </p>
          <h1 className="mb-5 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
            Test Video Player
          </h1>
          {sampleExists ? (
            <VideoPlayer
              movieId={0}
              title="Local player test"
              sources={[]}
              developmentTestSource="/test-media/sample.mp4"
            />
          ) : (
            <div className="rounded-xl border border-white/10 bg-panel p-6 text-sm leading-6 text-white/65 sm:p-8">
              <p className="font-semibold text-white">Local MP4 test file not found.</p>
              <p className="mt-2">
                Add an MP4 named <code className="text-violet-200">sample.mp4</code> to{" "}
                <code className="text-violet-200">public/test-media/sample.mp4</code>, then reload this page.
              </p>
            </div>
          )}
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
