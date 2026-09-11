import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/category-view";
import { CATEGORIES, isCategory } from "@/lib/feeds";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[category]">): Promise<Metadata> {
  const { category } = await params;
  const label = CATEGORIES.find((c) => c.id === category)?.label;
  return { title: label ?? "Introuvable" };
}

export default async function CategoryPage({
  params,
}: PageProps<"/[category]">) {
  const { category } = await params;
  if (!isCategory(category)) notFound();

  return <CategoryView category={category} />;
}
