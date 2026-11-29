import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, CtaBand } from "@/components/Sections";
import { og } from "@/lib/og";
import { blgArticles, blgDate } from "@/lib/blg";

export const revalidate = 86400;

const DESCRIPTION = "Articles for ecommerce sellers on bookkeeping, taxes, cash flow and growing a profitable store.";

export const metadata: Metadata = {
  title: "Ecommerce Accounting Blog",
  description: DESCRIPTION,
  alternates: { canonical: "/blog/" },
  openGraph: og("Ecommerce Accounting Blog | eMerchant Books", DESCRIPTION, "/blog/"),
};

const fmt = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

export default async function Blog() {
  const posts = (await blgArticles()).sort((a, b) => (blgDate(a) < blgDate(b) ? 1 : -1));
  return (
    <>
      <Breadcrumbs items={[{ href: "/blog/", label: "Blog" }]} />
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <h1 className="text-4xl font-bold text-navy-900">Ecommerce accounting blog</h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">{DESCRIPTION}</p>
        <div className="mt-10 space-y-6">
          {posts.length === 0 && (
            <p className="text-slate-600">
              New articles are on the way. Meanwhile, read our <Link href="/bookkeeping-tips/" className="font-semibold text-brand-600 underline">bookkeeping tips</Link>.
            </p>
          )}
          {posts.map((p) => (
            <Link
              key={p.slug}
              href={`/blog/${p.slug}/`}
              className="block rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-500 hover:shadow-md"
            >
              <p className="text-xs text-slate-500">{fmt(blgDate(p))}</p>
              <h2 className="mt-2 text-xl font-bold text-navy-900">{p.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.excerpt || p.meta_description}</p>
              <p className="mt-3 text-sm font-semibold text-brand-600">Read the article →</p>
            </Link>
          ))}
        </div>
      </section>
      <CtaBand source="blog-blg-index" />
    </>
  );
}
