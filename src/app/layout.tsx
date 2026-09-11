import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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

export const metadata: Metadata = {
  title: { default: workspace.name, template: `%s · ${workspace.name}` },
  description: workspace.description,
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
            className="min-w-0 flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0"
          >
            {children}
          </main>
        </div>
        <MobileTabBar />
      </body>
    </html>
  );
}
