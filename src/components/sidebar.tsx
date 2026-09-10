"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/nav-items";
import { ThemeToggle } from "@/components/theme-toggle";
import { feedsFor, isCategory } from "@/lib/feeds";

export function Sidebar() {
  const pathname = usePathname();
  const segment = pathname.split("/")[1] ?? "";
  const sources = isCategory(segment) ? feedsFor(segment) : [];

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-sidebar md:flex">
      <div className="px-4 py-6">
        <p className="text-base font-semibold tracking-tight">Lookout</p>
        <p className="mt-0.5 font-mono text-xs text-muted-foreground">
          {feedsFor().length} sources
        </p>
      </div>

      <nav className="flex flex-col gap-0.5 px-2" aria-label="Catégories">
        {NAV_ITEMS.map(({ href, label, icon: IconComponent }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors duration-200 ease-fluid hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-px aria-[current=page]:bg-accent aria-[current=page]:text-foreground"
            >
              <IconComponent className="size-4" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>

      {sources.length > 0 && (
        <div className="mt-6 min-h-0 flex-1 overflow-y-auto px-4">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Sources
          </p>
          <ul className="mt-2 flex flex-col gap-1.5 pb-6">
            {sources.map((feed) => (
              <li key={feed.id} className="text-sm text-muted-foreground">
                {feed.name}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-auto border-t border-border px-4 py-3">
        <ThemeToggle />
      </div>
    </aside>
  );
}
