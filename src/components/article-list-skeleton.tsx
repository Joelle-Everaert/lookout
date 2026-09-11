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
      <div className="flex items-center gap-3 pt-4">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="ml-auto h-7 w-40 rounded-lg" />
      </div>

      <section className="-mx-3 mt-4">
        <div className="flex items-center gap-3 px-3">
          <Skeleton className="h-3 w-24" />
          <span className="rule-fade flex-1" />
        </div>

        <ul className="mt-1.5 flex flex-col gap-0.5">
          {ROWS.map((row) => (
            <li
              key={row.title + row.excerpt}
              className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 px-3 py-3.5 sm:grid-cols-[6rem_minmax(0,1fr)]"
            >
              <Skeleton className="aspect-[4/3] rounded-lg" />
              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <span className="size-1.5 shrink-0 rounded-full bg-input" />
                  <Skeleton className="h-5 w-20 rounded-4xl" />
                  <Skeleton className="ml-auto h-3 w-12" />
                </div>
                <Skeleton className={`h-4 ${row.title}`} />
                <Skeleton className={`h-3 ${row.excerpt}`} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
