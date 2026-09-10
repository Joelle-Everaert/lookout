import { Skeleton } from "@/components/ui/skeleton";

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
    <ul className="-mx-3 divide-y divide-border" aria-hidden>
      {ROWS.map((row, index) => (
        <li key={index} className="px-3 py-3">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-20 rounded-4xl" />
            <Skeleton className="h-3 w-14" />
          </div>
          <Skeleton className={`mt-2 h-4 ${row.title}`} />
          <Skeleton className={`mt-2 h-3 ${row.excerpt}`} />
        </li>
      ))}
    </ul>
  );
}
