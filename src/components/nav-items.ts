import {
  BookmarkSimpleIcon,
  BooksIcon,
  BrowserIcon,
  BuildingsIcon,
  GameControllerIcon,
  GearIcon,
  HardDrivesIcon,
  type Icon,
  NewspaperIcon,
  PaintBrushIcon,
  SparkleIcon,
  VinylRecordIcon,
} from "@phosphor-icons/react";
import type { Category } from "@/lib/feeds";
import { workspace } from "@/workspaces";

/**
 * Every icon key any workspace's categories use, resolved here rather than
 * in src/workspaces/: a phosphor-icons component crashes the server build if
 * it reaches the RSC import graph, and workspace data is shared with server
 * code (articles.ts, layout.tsx). This file is only ever imported by
 * "use client" components (Sidebar, MobileTabBar), so it's the one place a
 * component reference is safe.
 */
const NAV_ICONS: Record<string, Icon> = {
  sparkle: SparkleIcon,
  browser: BrowserIcon,
  "hard-drives": HardDrivesIcon,
  newspaper: NewspaperIcon,
  "game-controller": GameControllerIcon,
  buildings: BuildingsIcon,
  books: BooksIcon,
  "vinyl-record": VinylRecordIcon,
  "paint-brush": PaintBrushIcon,
};

export type NavItem = {
  href: string;
  label: string;
  icon: Icon;
  /** Undefined outside categories, where there is nothing to count. */
  category?: Category;
};

export const NAV_ITEMS: NavItem[] = [
  ...workspace.categories.map((c) => ({
    href: `/${c.id}`,
    label: c.label,
    icon: NAV_ICONS[c.icon] ?? GearIcon,
    category: c.id,
  })),
  { href: "/a-lire", label: "À lire", icon: BookmarkSimpleIcon },
  { href: "/reglages", label: "Réglages", icon: GearIcon },
];
