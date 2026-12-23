import { PostCards } from "@/components/blog/PostCards";
import { PageShell } from "@/components/sections/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { Section, SectionHead } from "@/components/ui/primitives";
import { indexPosts } from "@/lib/posts";
import { BLOG_DESCRIPTION, BLOG_ID, BLOG_TITLE, ORG_ID, abs, breadcrumbLd, organizationLd, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({ title: BLOG_TITLE, description: BLOG_DESCRIPTION, path: "/blog" });

export default function BlogIndex() {
  const posts = indexPosts();
  return (
    <PageShell>
      <Section first>
        <SectionHead as="h1" eyebrow="Blog" lead="Practical guides on IaC, policy as code and running infrastructure safely." className="text-balance">
          The infrastructure <em>factory</em> blog.
        </SectionHead>
        <PostCards posts={posts} heading="h2" feature className="mt-16" />
      </Section>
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
    </PageShell>
  );
}
