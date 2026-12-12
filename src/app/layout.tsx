import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import {
  IBM_Plex_Sans,
  Inter,
  Noto_Sans_Arabic,
  Source_Serif_4,
} from "next/font/google";

import { UiLocaleProvider } from "@/ui/i18n/locale-provider";

import "./globals.css";

const sans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-sans",
  display: "swap",
});

/** Landing sayfası için; diğer ekranlar IBM Plex Sans kullanmaya devam eder. */
const landing = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const serif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600"],
  variable: "--font-source-serif",
  display: "swap",
});

/** Arapça sayfa için; yalnızca RTL içerik kullanıldığında indirilir. */
const arabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-noto-arabic",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#172647",
};

export const metadata: Metadata = {
  // Build-time public URL for absolute metadata links (static export).
  metadataBase: new URL(
    process.env.APP_URL ||
      (process.env.RAILWAY_PUBLIC_DOMAIN
        ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
        : "http://localhost:3000")
  ),
  title: {
    default: "Treatment Plus",
    template: "%s · Treatment Plus",
  },
  description: "Klinik tedavi planı platformu. Oturum çerezi FE sunucusunda kalır.",
  appleWebApp: {
    capable: true,
    title: "Treatment+",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="tr"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${serif.variable} ${arabic.variable} ${landing.variable}`}
    >
      <body className="antialiased">
        <UiLocaleProvider>{children}</UiLocaleProvider>
      </body>
    </html>
  );
}
