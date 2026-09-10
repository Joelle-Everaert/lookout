import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleList } from "@/components/article-list";
import { ArticleListSkeleton } from "@/components/article-list-skeleton";
import { RefreshButton } from "@/components/refresh-button";
import { getArticles } from "@/lib/articles";
import { CATEGORIES, type Category, isCategory } from "@/lib/feeds";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

async function Feed({ category }: { category: Category }) {
  const { articles, failed } = await getArticles(category);
  return <ArticleList articles={articles} failed={failed} />;
}

export default async function CategoryPage({
  params,
}: PageProps<"/[category]">) {
  const { category } = await params;
  if (!isCategory(category)) notFound();

  const label = CATEGORIES.find((c) => c.id === category)?.label ?? category;

  return (
    <div className="mx-auto w-full max-w-[45rem] px-4 pb-10 md:px-8">
      <header className="sticky top-0 z-30 -mx-4 mb-2 flex items-center gap-3 border-b border-border bg-background/85 px-4 py-3 backdrop-blur-xl md:-mx-8 md:px-8">
        <h1 className="text-xl font-semibold tracking-tight">{label}</h1>
        <div className="ml-auto flex items-center gap-2">
          <RefreshButton />
        </div>
      </header>

      <Suspense key={category} fallback={<ArticleListSkeleton />}>
        <Feed category={category} />
      </Suspense>
    </div>
  );
}
