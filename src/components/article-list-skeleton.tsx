import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the real rows so the layout does not jump when data lands. */
const ROWS = [
  { title: "w-4/5", excerpt: "w-11/12" },
  { title: "w-3/5", excerpt: "w-4/5" },
  { title: "w-11/12", excerpt: "w-3/4" },
  { title: "w-2/3", excerpt: "w-10/12" },
  { title: "w-3/4", excerpt: "w-1/2" },
  { title: "w-5/6", excerpt: "w-11/12" },
  { title: "w-1/2", excerpt: "w-2/3" },
  { title: "w-4/5", excerpt: "w-3/4" },
];

export function ArticleListSkeleton() {
  return (
    <div aria-hidden>
      <div className="flex items-center gap-3 pt-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="ml-auto h-7 w-40 rounded-lg" />
      </div>

      <section className="-mx-2 mt-3">
        <div className="flex items-center gap-3 px-2">
          <Skeleton className="h-3 w-24" />
          <span className="h-px flex-1 bg-border" />
        </div>

        <ul className="mt-1 divide-y divide-border/60">
          {ROWS.map((row) => (
            <li
              key={row.title + row.excerpt}
              className="grid grid-cols-[auto_1fr_auto] items-start gap-x-2.5 py-3 pr-3 pl-2"
            >
              <span className="mt-2 size-1.5 rounded-full bg-input" />
              <div className="min-w-0">
                <Skeleton className="h-5 w-20 rounded-4xl" />
                <Skeleton className={`mt-2 h-4 ${row.title}`} />
                <Skeleton className={`mt-2.5 h-3 ${row.excerpt}`} />
              </div>
              <Skeleton className="mt-0.5 h-3 w-12" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
