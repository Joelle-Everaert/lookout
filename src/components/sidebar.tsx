"use client";

import { BinocularsIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/nav-items";
import { ThemeToggle } from "@/components/theme-toggle";
import { useSettings } from "@/hooks/use-settings";
import { feedsFor, isCategory } from "@/lib/feeds";

export function Sidebar() {
  const pathname = usePathname();
  const { disabledSources } = useSettings();
  const segment = pathname.split("/")[1] ?? "";
  const sources = isCategory(segment) ? feedsFor(segment) : [];

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-sidebar md:flex">
      <div className="flex items-center gap-2 px-4 py-6">
        <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-foreground">
          <BinocularsIcon className="size-4" aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block text-base leading-tight font-semibold tracking-tight">
            Lookout
          </span>
          <span className="block font-mono text-xs text-muted-foreground">
            {feedsFor().length} flux
          </span>
        </span>
      </div>

      <nav className="flex flex-col gap-0.5 px-2" aria-label="Catégories">
        {NAV_ITEMS.map(({ href, label, icon: IconComponent, sources: count }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className="group flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors duration-200 ease-fluid hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-px aria-[current=page]:bg-accent aria-[current=page]:text-foreground"
            >
              <IconComponent
                className="size-4"
                weight={active ? "fill" : "regular"}
                aria-hidden
              />
              {label}
              {count === undefined ? null : (
                <span className="ml-auto font-mono text-xs text-muted-foreground/70 transition-colors duration-200 ease-fluid group-hover:text-muted-foreground group-aria-[current=page]:text-muted-foreground">
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {sources.length > 0 && (
        <div className="mt-6 min-h-0 flex-1 overflow-y-auto px-4 pb-6">
          <p className="font-mono text-xs tracking-wide text-muted-foreground/70 uppercase">
            Sources
          </p>
          <ul className="mt-2 flex flex-col gap-2">
            {sources.map((feed) => {
              const off = disabledSources.has(feed.id);
              return (
                <li
                  key={feed.id}
                  data-off={off || undefined}
                  className="flex items-center gap-2 text-sm text-muted-foreground data-off:opacity-40"
                >
                  <span
                    className="size-1 shrink-0 rounded-full bg-input"
                    aria-hidden
                  />
                  <span className={off ? "truncate line-through" : "truncate"}>
                    {feed.name}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="mt-auto border-t border-border px-4 py-3">
        <ThemeToggle />
      </div>
    </aside>
  );
}
