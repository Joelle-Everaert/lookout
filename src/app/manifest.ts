import type { MetadataRoute } from "next";
import { workspace } from "@/workspaces";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: workspace.name,
    short_name: workspace.name,
    description: workspace.description,
    lang: "fr",
    // Root, not the first category: `/` redirects there anyway, and a launch
    // URL that hardcoded a category would break the day one is renamed.
    start_url: "/",
    display: "standalone",
    // The splash screen is painted before the theme script runs, so it follows
    // DEFAULT_SETTINGS.theme ("dark") rather than the system preference:
    // `--background` from `.dark` in globals.css.
    background_color: "#0a0c12",
    theme_color: "#0a0c12",
    icons: [
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      // Same file: the glyph sits inside the 80% safe zone, so Android can
      // crop it to whatever shape the launcher uses without clipping it.
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
