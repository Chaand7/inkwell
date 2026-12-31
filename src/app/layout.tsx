import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#A84A28",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://inkwell-orcin-pi.vercel.app",
  ),
  title: {
    default: "Inkwell — Poetry, Stories and Podcasting",
    template: "%s | Inkwell",
  },
  description:
    "Write poetry, stories and podcast scripts in English, Hindi and Indian languages. Publish, discover and listen to independent writing on Inkwell.",
  applicationName: "Inkwell",
  keywords: [
    "Inkwell",
    "poetry",
    "story writing",
    "Hindi writing",
    "English writing",
    "Indian languages",
    "podcasting",
    "literary community",
  ],
  authors: [{ name: "Inkwell" }],
  creator: "Inkwell",
  publisher: "Inkwell",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "Inkwell",
    title: "Inkwell — Poetry, Stories and Podcasting",
    description:
      "Write poetry, stories and podcast scripts in English, Hindi and Indian languages.",
    images: [
      {
        url: "/icon-512.png",
        width: 512,
        height: 512,
        alt: "Inkwell",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Inkwell — Poetry, Stories and Podcasting",
    description:
      "Write poetry, stories and podcast scripts in English, Hindi and Indian languages.",
    images: ["/icon-512.png"],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Inkwell",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192" }],
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Script id="pwa-registration" strategy="afterInteractive">
          {`
            if ("serviceWorker" in navigator) {
              window.addEventListener("load", () => {
                navigator.serviceWorker.register("/sw.js").catch(() => {});
              });
            }
          `}
        </Script>
      </body>
    </html>
  );
}
