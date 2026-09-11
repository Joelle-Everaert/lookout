"use client";

import { BinocularsIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/nav-items";
import { useSettings } from "@/hooks/use-settings";
import { useUnreadCounts } from "@/hooks/use-unread-counts";
import { feedsFor, isCategory } from "@/lib/feeds";

export function Sidebar() {
  const pathname = usePathname();
  const { disabledSources } = useSettings();
  const unread = useUnreadCounts();
  // /frontend/react gives the category then the focused source.
  const [, segment = "", activeSource = ""] = pathname.split("/");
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
            {feedsFor().length} sources
          </span>
        </span>
      </div>

      <nav className="flex flex-col gap-0.5 px-2" aria-label="Catégories">
        {NAV_ITEMS.map(({ href, label, icon: IconComponent, category }) => {
          // Stays lit on /frontend/react too.
          const active = pathname === href || pathname.startsWith(`${href}/`);
          const count = category === undefined ? undefined : unread[category];
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className="group flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors duration-200 ease-fluid hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none active:translate-y-px aria-[current=page]:bg-accent aria-[current=page]:text-foreground"
            >
              <IconComponent
                className="size-4"
                weight={active ? "fill" : "regular"}
                aria-hidden
              />
              {label}
              {/* Absent until the counts land, so the slot never shows a number
                  that means something other than "unread". */}
              {count === undefined || count === 0 ? null : (
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                  {count}
                  <span className="sr-only"> non lus</span>
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {sources.length > 0 && (
        <div className="mt-6 min-h-0 flex-1 overflow-y-auto px-4 pb-6">
          <p className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
            Sources
          </p>
          <ul className="mt-1 flex flex-col gap-0.5">
            {sources.map((feed) => {
              const off = disabledSources.has(feed.id);
              const active = activeSource === feed.id;

              // A disabled source has nothing to filter on, so it stays inert.
              if (off) {
                return (
                  <li
                    key={feed.id}
                    className="flex items-center gap-2 px-1.5 py-1 text-sm text-muted-foreground"
                  >
                    <span
                      className="size-1 shrink-0 rounded-full bg-input"
                      aria-hidden
                    />
                    <span className="truncate line-through">{feed.name}</span>
                    <span className="sr-only">coupée</span>
                  </li>
                );
              }

              return (
                <li key={feed.id}>
                  <Link
                    // Clicking the active source clears the filter.
                    href={active ? `/${segment}` : `/${segment}/${feed.id}`}
                    aria-current={active ? "true" : undefined}
                    className="-mx-1.5 flex items-center gap-2 rounded-md px-1.5 py-1 text-sm text-muted-foreground transition-colors duration-200 ease-fluid hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none aria-[current=true]:bg-accent aria-[current=true]:text-foreground"
                  >
                    <span
                      className={`size-1 shrink-0 rounded-full ${active ? "bg-foreground" : "bg-input"}`}
                      aria-hidden
                    />
                    <span className="truncate">{feed.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}
