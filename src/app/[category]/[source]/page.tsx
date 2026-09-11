import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/category-view";
import { feedsFor, isCategory } from "@/lib/feeds";

export async function generateMetadata({
  params,
}: PageProps<"/[category]/[source]">): Promise<Metadata> {
  const { category, source } = await params;
  const feed = isCategory(category)
    ? feedsFor(category).find((candidate) => candidate.id === source)
    : undefined;
  return { title: feed?.name ?? "Introuvable" };
}

/**
 * Same list as /[category], narrowed to one source. Rendered on demand rather
 * than prerendered: it reuses the category's cached fetches anyway.
 */
export default async function SourcePage({
  params,
}: PageProps<"/[category]/[source]">) {
  const { category, source } = await params;
  if (!isCategory(category)) notFound();
  if (!feedsFor(category).some((feed) => feed.id === source)) notFound();

  return <CategoryView category={category} source={source} />;
}
