import { TagList } from "@/components/blog/post-card";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { TableOfContents } from "@/components/blog/table-of-contents";
import { ArchitectureDiagram } from "@/components/project/architecture-diagram";
import { ClaimCheck } from "@/components/project/claim-check";
import { LifecycleWalkthrough } from "@/components/project/lifecycle-walkthrough";
import { RetrievalComparison } from "@/components/project/retrieval-comparison";
import { DATA } from "@/data/resume";
import { mdxComponents } from "@/mdx-components";
import { MDXContent } from "@content-collections/mdx/react";
import { allProjectPages } from "content-collections";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Params = { params: Promise<{ slug: string }> };

const components = {
  ...mdxComponents,
  ArchitectureDiagram,
  ClaimCheck,
  LifecycleWalkthrough,
  RetrievalComparison,
};

const getPage = (slug: string) =>
  allProjectPages.find((page) => page._meta.path === slug);

export async function generateStaticParams() {
  return allProjectPages.map((page) => ({ slug: page._meta.path }));
}

export async function generateMetadata({
  params,
}: Params): Promise<Metadata | undefined> {
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) return undefined;

  const { title, summary: description, tags } = page;
  const url = `${DATA.url}/projects/${slug}/`;
  const images = [`${DATA.url}/opengraph-image`];

  return {
    title,
    description,
    keywords: tags,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: "article",
      url,
      siteName: DATA.name,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) notFound();

  return (
    <section id="project">
      <ReadingProgress targetId="project-body" />

      <nav aria-label="Breadcrumb" className="mb-6">
        <Link
          href="/#projects"
          className="group inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft
            className="size-3 transition-transform group-hover:-translate-x-px"
            aria-hidden
          />
          Back to Projects
        </Link>
      </nav>

      <header className="flex flex-col gap-4">
        <TagList tags={page.tags} />
        <h1 className="text-3xl font-semibold leading-tight tracking-tighter text-balance md:text-4xl">
          {page.title}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground text-pretty">
          {page.summary}
        </p>
        <p className="text-sm font-medium">
          {page.role} · {page.year}
        </p>
      </header>

      <TableOfContents headings={page.headings} />

      <article
        id="project-body"
        className="prose max-w-full text-pretty font-sans leading-relaxed text-muted-foreground dark:prose-invert"
      >
        <MDXContent code={page.mdx} components={components} />
      </article>
    </section>
  );
}
