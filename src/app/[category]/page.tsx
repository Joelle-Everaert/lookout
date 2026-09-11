import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/category-view";
import { isCategory } from "@/lib/feeds";
import { workspace } from "@/workspaces";

export function generateStaticParams() {
  return workspace.categories.map((c) => ({ category: c.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[category]">): Promise<Metadata> {
  const { category } = await params;
  const label = workspace.categories.find((c) => c.id === category)?.label;
  if (label === undefined) return { title: "Introuvable" };

  // "/" redirects here (the workspace's first category), and a shared link
  // or "Add to Home Screen" preview follows that redirect and reads this
  // page's title. `absolute` skips the "%s · <name>" template so the app's
  // own entry point reads as "Lookout", not "AI · Lookout".
  const isDefaultCategory = category === workspace.categories[0]?.id;
  return { title: isDefaultCategory ? { absolute: workspace.name } : label };
}

export default async function CategoryPage({
  params,
}: PageProps<"/[category]">) {
  const { category } = await params;
  if (!isCategory(category)) notFound();

  return <CategoryView category={category} />;
}
