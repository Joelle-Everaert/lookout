import { getArticles, REVALIDATE_SECONDS } from "@/lib/articles";
import { isCategory } from "@/lib/feeds";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const cat = params.get("cat");

  if (cat !== null && !isCategory(cat)) {
    return Response.json({ error: `Catégorie inconnue : ${cat}` }, { status: 400 });
  }

  const { articles, failed } = await getArticles(cat ?? undefined);
  // The sidebar only needs enough to count unread articles from the sources
  // that are still on, and the full payload with excerpts is roughly twenty
  // times larger.
  const body =
    params.get("ids") === "1"
      ? {
          ids: articles.map(({ id, sourceId }) => ({ id, sourceId })),
          failed,
        }
      : { articles, failed };

  return Response.json(
    body,
    {
      headers: {
        "Cache-Control": `s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=3600`,
      },
    },
  );
}
