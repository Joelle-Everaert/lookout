import { notFound } from "next/navigation";
import { CATEGORIES, feedsFor, isCategory } from "@/lib/feeds";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

export default async function CategoryPage({
  params,
}: PageProps<"/[category]">) {
  const { category } = await params;
  if (!isCategory(category)) notFound();

  const label = CATEGORIES.find((c) => c.id === category)?.label ?? category;

  return (
    <div className="mx-auto w-full max-w-[45rem] px-4 py-6 md:px-8">
      <header className="flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">{label}</h1>
        <p className="font-mono text-xs text-muted-foreground">
          {feedsFor(category).length} sources
        </p>
      </header>
    </div>
  );
}
