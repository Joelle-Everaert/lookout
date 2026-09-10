import {
  BrowserIcon,
  GearIcon,
  HardDrivesIcon,
  type Icon,
  NewspaperIcon,
  SparkleIcon,
} from "@phosphor-icons/react";
import { CATEGORIES, type Category } from "@/lib/feeds";

const ICONS: Record<Category, Icon> = {
  ai: SparkleIcon,
  frontend: BrowserIcon,
  backend: HardDrivesIcon,
  tech: NewspaperIcon,
};

export type NavItem = { href: string; label: string; icon: Icon };

export const NAV_ITEMS: NavItem[] = [
  ...CATEGORIES.map((c) => ({
    href: `/${c.id}`,
    label: c.label,
    icon: ICONS[c.id],
  })),
  { href: "/reglages", label: "Réglages", icon: GearIcon },
];
