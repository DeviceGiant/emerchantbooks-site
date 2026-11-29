import { BlogClient, readingTimeMinutes, type BlogArticle, type BlogArticleSummary } from "babylovegrowth-next-js-blog";

// BabyLoveGrowth articles render under /blog/. Server-side only: never expose the key to the client.
const client = new BlogClient({ apiKey: process.env.BABYLOVEGROWTH_BLOG_API_KEY, revalidate: 86400 });

// A BLG outage or missing key must never break the build or the page: fall back to no extra articles.
export async function blgArticles(): Promise<BlogArticleSummary[]> {
  if (!process.env.BABYLOVEGROWTH_BLOG_API_KEY) return [];
  try {
    return await client.getAllArticles({ publishedOnly: true });
  } catch {
    return [];
  }
}

export async function blgArticle(slug: string): Promise<BlogArticle | null> {
  if (!process.env.BABYLOVEGROWTH_BLOG_API_KEY) return null;
  try {
    return await client.getArticleBySlug(slug);
  } catch {
    return null;
  }
}

export const blgDate = (a: BlogArticleSummary) => (a.published_at || a.created_at).slice(0, 10);
export const blgMinutes = (a: BlogArticle) => readingTimeMinutes(a.content_markdown || a.content_html);
