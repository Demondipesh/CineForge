import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { VideoSourceAdmin } from "@/components/video-source-admin";

export const dynamic = "force-dynamic";

export default function VideoSourceAdminPage() {
  return (
    <main className="min-h-screen bg-ink text-white">
      <SiteHeader />
      <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">Administration</p>
        <h1 className="text-3xl font-black tracking-[-0.05em] sm:text-4xl">Video source management</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/55">
          Register only playback sources you are authorized to distribute. Provider domains are restricted by server configuration.
        </p>
        <VideoSourceAdmin />
      </div>
      <SiteFooter />
    </main>
  );
}
