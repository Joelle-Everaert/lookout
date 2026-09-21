import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/category-view";
import { isArticleId } from "@/lib/articles";
import { feedsFor, isCategory } from "@/lib/feeds";
import { workspace } from "@/workspaces";

export async function generateMetadata({
  params,
}: PageProps<"/[category]/[source]">): Promise<Metadata> {
  const { category, source } = await params;
  if (isCategory(category) && isArticleId(source)) {
    return {
      title: workspace.categories.find((c) => c.id === category)?.label,
    };
  }
  const feed = isCategory(category)
    ? feedsFor(category).find((candidate) => candidate.id === source)
    : undefined;
  return { title: feed?.name ?? "Introuvable" };
}

/**
 * Same list as /[category], narrowed to one source. Rendered on demand rather
 * than prerendered: it reuses the category's cached fetches anyway.
 *
 * The second segment can also be an article id, from a shared link: the whole
 * category then, with that article open in the reader.
 */
export default async function SourcePage({
  params,
}: PageProps<"/[category]/[source]">) {
  const { category, source } = await params;
  if (!isCategory(category)) notFound();
  if (isArticleId(source)) {
    return <CategoryView category={category} articleId={source} />;
  }
  if (!feedsFor(category).some((feed) => feed.id === source)) notFound();

  return <CategoryView category={category} source={source} />;
}
