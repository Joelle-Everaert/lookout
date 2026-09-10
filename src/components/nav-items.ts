import {
  BrowserIcon,
  GameControllerIcon,
  GearIcon,
  HardDrivesIcon,
  type Icon,
  NewspaperIcon,
  SparkleIcon,
} from "@phosphor-icons/react";
import { CATEGORIES, type Category, feedsFor } from "@/lib/feeds";

const ICONS: Record<Category, Icon> = {
  ai: SparkleIcon,
  frontend: BrowserIcon,
  backend: HardDrivesIcon,
  tech: NewspaperIcon,
  gaming: GameControllerIcon,
};

export type NavItem = {
  href: string;
  label: string;
  icon: Icon;
  /** Number of sources, shown in the sidebar. Undefined outside categories. */
  sources?: number;
};

export const NAV_ITEMS: NavItem[] = [
  ...CATEGORIES.map((c) => ({
    href: `/${c.id}`,
    label: c.label,
    icon: ICONS[c.id],
    sources: feedsFor(c.id).length,
  })),
  { href: "/reglages", label: "Réglages", icon: GearIcon },
];
