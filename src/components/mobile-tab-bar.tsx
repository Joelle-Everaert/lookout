"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/nav-items";

/** À lire is reached from the page header instead: a seventh tab was too tight. */
const TAB_ITEMS = NAV_ITEMS.filter((item) => item.href !== "/a-lire");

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
          // Stays lit on /frontend/react too.
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                // 11px keeps the longest label in either workspace ("Réglages",
                // "Architecture") inside its share of a 320px screen, so the
                // truncate below rarely has to fire.
                className="group flex flex-col items-center gap-1 px-0.5 pt-1.5 pb-2 text-[11px] text-muted-foreground transition-colors duration-200 ease-fluid focus-visible:outline-none aria-[current=page]:text-foreground"
              >
                <span className="flex h-6 w-11 items-center justify-center rounded-full transition-all duration-300 ease-fluid group-focus-visible:ring-3 group-focus-visible:ring-ring/50 group-active:scale-95 group-aria-[current=page]:bg-primary/15 group-aria-[current=page]:text-primary">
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
