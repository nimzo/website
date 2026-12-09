import { BlogShell } from "@/components/blog/BlogShell";
import { PostCards } from "@/components/blog/PostCards";
import { JsonLd } from "@/components/seo/JsonLd";
import { Eyebrow } from "@/components/ui/primitives";
import { getPosts } from "@/lib/posts";
import { BLOG_DESCRIPTION, BLOG_ID, BLOG_TITLE, ORG_ID, abs, breadcrumbLd, organizationLd, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({ title: BLOG_TITLE, description: BLOG_DESCRIPTION, path: "/blog" });

export default function BlogIndex() {
  const posts = getPosts();
  return (
    <BlogShell>
      <header className="max-w-3xl">
        <Eyebrow>Blog</Eyebrow>
        <h1 className="display mt-6 text-balance text-[40px] leading-[1.05] sm:text-[56px]">
          Practical guides on infrastructure <em>factory.</em>
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-[17px] leading-relaxed text-muted">
          IaC, policy as code and running infrastructure safely, whoever or whatever writes the change.
        </p>
      </header>
      <PostCards posts={posts} heading="h2" className="mt-16" />
      <JsonLd
        graph={[
          organizationLd,
          {
            "@type": "Blog",
            "@id": BLOG_ID,
            url: abs("/blog"),
            name: "Nimzo blog",
            description: BLOG_DESCRIPTION,
            publisher: { "@id": ORG_ID },
            inLanguage: "en",
            blogPost: posts.map((p) => ({
              "@type": "BlogPosting",
              "@id": `${abs(`/blog/${p.slug}`)}#article`,
              headline: p.title,
              description: p.description,
              url: abs(`/blog/${p.slug}`),
              datePublished: p.date.toISOString(),
              dateModified: p.updated.toISOString(),
            })),
          },
          breadcrumbLd([
            ["Home", "/"],
            ["Blog", "/blog"],
          ]),
        ]}
      />
    </BlogShell>
  );
}
