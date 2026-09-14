"use client";

import { BinocularsIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/nav-items";
import { ThemeToggle } from "@/components/theme-toggle";
import { useSavedArticles } from "@/hooks/use-saved-articles";
import { useSettings } from "@/hooks/use-settings";
import { useUnreadCounts } from "@/hooks/use-unread-counts";
import { feedsFor, isCategory } from "@/lib/feeds";
import { workspace } from "@/workspaces";

export function Sidebar() {
  const pathname = usePathname();
  const { disabledSources } = useSettings();
  const { categories, sources: sourceUnread } = useUnreadCounts();
  const { saved } = useSavedArticles();
  // /frontend/react gives the category then the focused source.
  const [, segment = "", activeSource = ""] = pathname.split("/");
  const sources = isCategory(segment) ? feedsFor(segment) : [];

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-r border-border bg-sidebar px-3 py-5 md:flex">
      {/* "/" rather than a category: it redirects to the workspace's first one. */}
      <Link
        href="/"
        className="flex items-center gap-2.5 rounded-lg px-2 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
      >
        {/* Solid weight, matching icon.svg and apple-icon.tsx: this is the
            brand mark, not a nav glyph, so it gets its own fill rather than
            the outline the rest of the sidebar uses. */}
        <BinocularsIcon
          className="size-8 shrink-0 text-primary"
          weight="fill"
          aria-hidden
        />
        {/* Sized to match the page h1 (text-2xl, same tracking): a proper
            logotype rather than a caption next to the icon, so it can carry
            the icon's new size instead of being outweighed by it. */}
        <span className="text-2xl font-medium tracking-[-0.02em]">
          {workspace.name}
        </span>
      </Link>

      <nav className="flex flex-col gap-0.5" aria-label="Catégories">
        {NAV_ITEMS.filter((item) => item.category !== undefined).map(
          ({ href, label, icon: IconComponent, category }) => {
            // Stays lit on /frontend/react too.
            const active = pathname === href || pathname.startsWith(`${href}/`);
            const count = category === undefined ? undefined : categories[category];
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className="group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors duration-200 ease-fluid hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none active:translate-y-px aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:ring-1 aria-[current=page]:ring-border"
              >
                <IconComponent
                  className="size-4.5 shrink-0 text-muted-foreground transition-colors duration-200 ease-fluid group-hover:text-foreground group-aria-[current=page]:text-primary"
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
          },
        )}
      </nav>

      {sources.length > 0 && (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <p className="px-2.5 font-mono text-[0.625rem] tracking-[0.1em] text-muted-foreground uppercase">
            Sources
          </p>
          <ul className="mt-1.5 flex flex-col gap-0.5">
            {sources.map((feed) => {
              const off = disabledSources.has(feed.id);
              const active = activeSource === feed.id;
              const count = sourceUnread[feed.id];

              // A disabled source has nothing to filter on, so it stays inert.
              if (off) {
                return (
                  <li
                    key={feed.id}
                    className="flex items-center gap-2.5 px-2.5 py-1.5 text-[0.8125rem] text-muted-foreground"
                  >
                    <span
                      className="size-1.5 shrink-0 rounded-full ring-1 ring-input ring-inset"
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
                    className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[0.8125rem] text-muted-foreground transition-colors duration-200 ease-fluid hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none aria-[current=true]:bg-card aria-[current=true]:text-foreground"
                    aria-label={
                      count === undefined
                        ? feed.name
                        : `${feed.name}, ${count} non lus`
                    }
                  >
                    {/* Filled accent means "has unread", hollow ring means
                        caught up. Matches the mock and the article rows' own
                        read/unread dot; selection is carried by the row
                        background, not by dimming the dot. */}
                    <span
                      className={`size-1.5 shrink-0 rounded-full ${
                        count === undefined || count === 0
                          ? "ring-1 ring-input ring-inset"
                          : "bg-primary"
                      }`}
                      aria-hidden
                    />
                    <span className="truncate">{feed.name}</span>
                    {count === undefined || count === 0 ? null : (
                      <span
                        aria-hidden
                        className="ml-auto font-mono text-[0.6875rem] text-muted-foreground"
                      >
                        {count}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="mt-auto flex flex-col gap-2">
        <span className="rule-fade" aria-hidden />
        {NAV_ITEMS.filter((item) => item.category === undefined).map(
          ({ href, label, icon: IconComponent }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.8125rem] text-muted-foreground transition-colors duration-200 ease-fluid hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none active:translate-y-px aria-[current=page]:bg-card aria-[current=page]:text-foreground"
            >
              <IconComponent className="size-4.5 shrink-0" aria-hidden />
              {label}
              {href === "/a-lire" && saved.length > 0 ? (
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                  {saved.length}
                  <span className="sr-only"> articles</span>
                </span>
              ) : null}
            </Link>
          ),
        )}
        <ThemeToggle className="w-full" />
      </div>
    </aside>
  );
}
