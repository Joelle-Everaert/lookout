import { notFound } from "next/navigation";
import { CategoryView } from "@/components/category-view";
import { CATEGORIES, isCategory } from "@/lib/feeds";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

export default async function CategoryPage({
  params,
}: PageProps<"/[category]">) {
  const { category } = await params;
  if (!isCategory(category)) notFound();

  return <CategoryView category={category} />;
}
