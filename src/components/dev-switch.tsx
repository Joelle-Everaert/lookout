import Link from "next/link";
import type { Category } from "@/lib/feeds";
import { workspace } from "@/workspaces";

/**
 * The categories the mobile tab bar folds into its single "Dev" tab. Empty in
 * a workspace that has neither (archi), which is what makes every helper here
 * a no-op there rather than a special case.
 */
const DEV_IDS = ["frontend", "backend"];
const DEV = workspace.categories.filter((c) => DEV_IDS.includes(c.id));

export function isDevCategory(category: Category) {
  return DEV.some((c) => c.id === category);
}

/** Mobile only: picks a half of the Dev tab. The sidebar lists them apart. */
export function DevSwitch({ category }: { category: Category }) {
  if (!isDevCategory(category)) return null;

  return (
    <nav aria-label="Dev" className="flex w-full gap-1.5 md:hidden">
      {DEV.map(({ id, label }) => {
        const active = id === category;
        return (
          <Link
            key={id}
            href={`/${id}`}
            aria-current={active ? "page" : undefined}
            className={`rounded-4xl border px-3 py-1 text-xs transition-colors duration-200 ease-fluid focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none ${
              active
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:bg-muted"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
