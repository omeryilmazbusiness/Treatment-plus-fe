import type { Metadata } from "next";
import { SetupContent } from "./setup-content";

export const metadata: Metadata = {
  title: "Klinik Kurulumu",
  robots: { index: false, follow: false },
};

function SetupFallback() {
  return (
    <div className="setup-night relative isolate flex min-h-dvh items-center justify-center">
      <div aria-hidden className="setup-aurora fixed inset-0 -z-10" />
      <span
        role="status"
        aria-label="Yükleniyor"
        className="size-8 animate-spin rounded-full border-2 border-white/60 border-t-transparent"
      />
    </div>
  );
}

export default function SetupPage() {
  return <SetupContent fallback={<SetupFallback />} />;
}
