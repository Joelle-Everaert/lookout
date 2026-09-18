"use client";

import { CodeIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/nav-items";

/**
 * Frontend and Backend share one "Dev" tab here: six categories plus Réglages
 * left every icon squeezed on a 320px screen. The desktop sidebar still lists
 * them apart, and the page header carries the switch between the two.
 * Workspaces without that pair (archi) are left untouched.
 */
const DEV_HREFS = ["/frontend", "/backend"];

/** À lire is reached from the page header instead: a seventh tab was too tight. */
const TAB_ITEMS = NAV_ITEMS.filter(
  (item) => item.href !== "/later" && item.href !== "/backend",
).map((item) =>
  item.href === "/frontend"
    ? { ...item, label: "Dev", icon: CodeIcon }
    : item,
);

export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Catégories"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      {/* Column count follows the workspace's own category count (dev: 6,
          archi: 5) rather than a fixed grid-cols-N, which only happened to
          match dev's five categories plus Réglages. */}
      <ul
        className="grid"
        style={{ gridTemplateColumns: `repeat(${TAB_ITEMS.length}, minmax(0, 1fr))` }}
      >
        {TAB_ITEMS.map(({ href, label, icon: IconComponent }) => {
          // Stays lit on /frontend/react too, and on /backend for the Dev tab.
          const active =
            pathname === href ||
            pathname.startsWith(`${href}/`) ||
            (href === "/frontend" &&
              DEV_HREFS.some((h) => pathname.startsWith(h)));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                // 11px keeps the longest label in either workspace ("Réglages",
                // "Architecture") inside its share of a 320px screen, so the
                // truncate below rarely has to fire.
                className="group flex flex-col items-center gap-1 px-0.5 pt-1.5 pb-2 text-[11px] text-muted-foreground transition-colors duration-200 ease-fluid focus-visible:outline-none aria-[current=page]:text-primary"
              >
                {/* rounded-full is left on for the focus ring alone: the active
                    tab is now told by colour, not by a filled pill. */}
                <span className="flex h-6 w-11 items-center justify-center rounded-full transition-all duration-300 ease-fluid group-focus-visible:ring-3 group-focus-visible:ring-ring/50 group-active:scale-95">
                  <IconComponent
                    className="size-5"
                    weight={active ? "fill" : "regular"}
                    aria-hidden
                  />
                </span>
                <span className="w-full truncate text-center">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
