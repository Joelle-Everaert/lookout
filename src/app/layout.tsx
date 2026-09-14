import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AiAnnouncement } from "@/components/ai-announcement";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { Sidebar } from "@/components/sidebar";
import { THEME_SCRIPT } from "@/lib/settings";
import { workspace } from "@/workspaces";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * iOS builds no launch screen from the manifest the way Android does: it wants
 * one image per device, and skips any whose media query does not match the
 * screen exactly. An iPhone missing from this list simply launches without a
 * splash, so the list is the current lineup down to the 13 mini, portrait only
 * (a web app is never launched in landscape from the home screen).
 *
 * Dark ground on purpose: the splash is painted before the theme script runs,
 * and DEFAULT_SETTINGS.theme is "dark".
 */
const APPLE_SPLASH = (
  [
    [375, 812], // 13 mini, 12 mini
    [390, 844], // 12, 13, 14, and their Pro
    [393, 852], // 14 Pro, 15, 15 Pro, 16
    [402, 874], // 16 Pro, 17
    [428, 926], // 12/13 Pro Max, 14 Plus
    [430, 932], // 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus
    [440, 956], // 16 Pro Max, 17 Pro Max
  ] as const
).map(([width, height]) => ({
  url: `/splash/${width * 3}x${height * 3}.png`,
  media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)`,
}));

export const metadata: Metadata = {
  title: { default: workspace.name, template: `%s · ${workspace.name}` },
  description: workspace.description,
  appleWebApp: {
    // Emits `mobile-web-app-capable`, which is what gates the launch screen
    // lookup on the WebKit side. Next never emits Apple's own older spelling
    // of it, and iOS went looking for that one, so it goes in by hand below.
    capable: true,
    // Without this the home screen label would be the full <title>.
    title: workspace.name,
    startupImage: APPLE_SPLASH,
  },
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  // The `--background` of each theme, so the iOS status bar band and the
  // Android system bars continue the page instead of sitting on a colour the
  // app never paints.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0c12" },
  ],
  // Installed on iOS there is no browser chrome left to push the tab bar off
  // the home indicator; without `cover` the safe-area insets it pads with all
  // report 0.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full">
        {/* The sidebar costs 17 tab stops before the first article. */}
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:ring-3 focus:ring-ring focus:outline-none"
        >
          Aller au contenu
        </a>
        <div className="flex min-h-dvh">
          <Sidebar />
          <main
            id="contenu"
            // Makes room for the reading panel, which is fixed to the right
            // edge at lg and marks itself with data-reader.
            className="min-w-0 flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0 lg:has-[[data-reader]]:pr-[40vw]"
          >
            {children}
          </main>
        </div>
        <MobileTabBar />
        <AiAnnouncement />
      </body>
    </html>
  );
}
