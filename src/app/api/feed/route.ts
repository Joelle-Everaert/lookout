import { getArticles, REVALIDATE_SECONDS } from "@/lib/articles";
import { isCategory } from "@/lib/feeds";

export async function GET(request: Request) {
  const cat = new URL(request.url).searchParams.get("cat");

  if (cat !== null && !isCategory(cat)) {
    return Response.json({ error: `Catégorie inconnue : ${cat}` }, { status: 400 });
  }

  const { articles, failed } = await getArticles(cat ?? undefined);

  return Response.json(
    { articles, failed },
    {
      headers: {
        "Cache-Control": `s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=3600`,
      },
    },
  );
}
