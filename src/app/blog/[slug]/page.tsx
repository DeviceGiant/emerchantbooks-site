import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs, CtaBand } from "@/components/Sections";
import { og } from "@/lib/og";
import { blgArticle, blgArticles, blgDate, blgMinutes } from "@/lib/blg";

export const revalidate = 86400;
// true so articles published in BabyLoveGrowth after a build still render; unknown slugs 404.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await blgArticles()).map((a) => ({ slug: a.slug }));
}

async function load(slug: string) {
  const a = await blgArticle(slug);
  return a && a.published ? a : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = await load((await params).slug);
  if (!a) return {};
  const desc = a.meta_description || a.excerpt;
  return {
    title: { absolute: a.title },
    description: desc,
    alternates: { canonical: `/blog/${a.slug}/` },
    openGraph: { ...og(a.title, desc, `/blog/${a.slug}/`), type: "article", publishedTime: blgDate(a), ...(a.hero_image_url ? { images: [a.hero_image_url] } : {}) },
  };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const a = await load((await params).slug);
  if (!a) notFound();
  const date = blgDate(a);
  return (
    <>
      <Breadcrumbs items={[{ href: "/blog/", label: "Blog" }, { href: `/blog/${a.slug}/`, label: a.title }]} />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="text-xs text-slate-500">
          {new Date(date + "T12:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} · {blgMinutes(a)} min read
        </p>
        <h1 className="mt-3 text-4xl font-bold leading-tight text-navy-900">{a.title}</h1>
        {a.hero_image_url && (
          <Image src={a.hero_image_url} alt={a.title} width={1600} height={900} priority className="mt-7 h-auto w-full rounded-2xl border border-slate-200 shadow-sm" />
        )}
        <div
          className="prose-emb mt-8 space-y-5 leading-relaxed text-slate-700 [&_a]:font-medium [&_a]:text-brand-600 [&_a]:underline [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-navy-900 [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-navy-900 [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-navy-900 [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_td]:border [&_td]:border-slate-200 [&_td]:p-2.5 [&_th]:border [&_th]:border-slate-200 [&_th]:bg-slate-50 [&_th]:p-2.5 [&_th]:text-left [&_ul]:space-y-1.5 [&_img]:rounded-xl"
          dangerouslySetInnerHTML={{ __html: a.content_html }}
        />
      </article>
      <CtaBand source={`blog-${a.slug}`} heading="Want this handled for you?" sub="Exit-grade books for $100K+/mo brands in your own QuickBooks, Xero or NetSuite, closed by day 10, guaranteed." />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: a.title,
            datePublished: date,
            dateModified: (a.updated_at || date).slice(0, 10),
            ...(a.hero_image_url ? { image: a.hero_image_url } : {}),
            author: { "@type": "Organization", name: "eMerchant Books" },
            publisher: { "@type": "Organization", name: "eMerchant Books", url: "https://emerchantbooks.com" },
            mainEntityOfPage: `https://emerchantbooks.com/blog/${a.slug}/`,
            description: a.meta_description || a.excerpt,
          }),
        }}
      />
    </>
  );
}
