import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/category-view";
import { isArticleId } from "@/lib/articles";
import { feedsFor, isCategory } from "@/lib/feeds";

export async function generateMetadata({
  params,
}: PageProps<"/[category]/[source]/[article]">): Promise<Metadata> {
  const { category, source } = await params;
  const feed = isCategory(category)
    ? feedsFor(category).find((candidate) => candidate.id === source)
    : undefined;
  return { title: feed?.name ?? "Introuvable" };
}

/** An article opened from a list narrowed to one source, filter kept. */
export default async function SourceArticlePage({
  params,
}: PageProps<"/[category]/[source]/[article]">) {
  const { category, source, article } = await params;
  if (!isCategory(category) || !isArticleId(article)) notFound();
  if (!feedsFor(category).some((feed) => feed.id === source)) notFound();

  return <CategoryView category={category} source={source} articleId={article} />;
}
