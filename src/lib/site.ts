import type { Metadata } from "next";

/**
 * Site facts repeated by every page, feed and structured-data block. Product wording comes from
 * docs/agents/product.md; change it there first. SEO rules live in docs/agents/seo.md.
 */
export const SITE_URL = "https://www.nimzo.com";
export const SITE_NAME = "Nimzo";
export const SITE_TITLE = "Nimzo · Cloud infrastructure factory with governance for platform teams";
export const SITE_DESCRIPTION =
  "Nimzo is a cloud infrastructure factory with governance for platform teams. It checks every Terraform change against your rules and fixes what breaks them.";
/** "What it is", from product.md. */
export const ORG_DESCRIPTION =
  "Nimzo is a cloud infrastructure factory with governance for platform teams. It lets developers and AI agents build infrastructure within your standards without the platform team reviewing every change.";
export const BLOG_TITLE = "Nimzo blog: Terraform and policy as code guides";
export const BLOG_DESCRIPTION =
  "Practical guides on running a cloud infrastructure factory with governance: Terraform, policy as code, OPA, drift, IaC scanners and AI agent guardrails.";

export const RSS_ALTERNATE = { "application/rss+xml": [{ url: "/blog/rss.xml", title: "Nimzo blog" }] };

export const abs = (path: string) => (path === "/" ? SITE_URL : new URL(path, SITE_URL).toString());

/* ---------- structured data (schema.org JSON-LD) ---------- */

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

export const organizationLd = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: abs("/brand/nimzo-mark-512.png"), width: 512, height: 512 },
  description: ORG_DESCRIPTION,
  // the company's own profiles: they tell this Nimzo from the other companies and the chess opening of the same name
  sameAs: ["https://www.linkedin.com/company/getnimzo"],
};

export const websiteLd = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE_URL,
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  publisher: { "@id": ORG_ID },
  inLanguage: "en",
};

/** Home > … > current page. `items` are [name, path] pairs, root first. */
export function breadcrumbLd(items: [string, string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}

/** Serialises JSON-LD for a script tag. `<` is escaped so no string in the data can close the tag. */
export const ldJson = (graph: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");

/* ---------- page metadata ---------- */

type PageMeta = {
  /** Full title as it should appear in search results. */
  title: string;
  description: string;
  path: string;
  /** Title for social cards, without the " · Nimzo" suffix (the card shows the site name). */
  socialTitle?: string;
  article?: { author: string; publishedTime: string; modifiedTime: string; tags: string[] };
};

/** Title, description, canonical URL, Open Graph and Twitter card for one page, so no page forgets one of them. */
export function pageMetadata({ title, description, path, socialTitle, article }: PageMeta): Metadata {
  const social = socialTitle ?? title;
  return {
    title: { absolute: title },
    description,
    ...(article && { authors: [{ name: article.author }] }), // any other page has the layout's, the company
    // alternates replaces the layout's whole object (metadata merges shallowly), so the feed link is repeated here
    alternates: { canonical: path, types: RSS_ALTERNATE },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    openGraph: {
      type: article ? "article" : "website",
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      title: social,
      description,
      ...(article && {
        publishedTime: article.publishedTime,
        modifiedTime: article.modifiedTime,
        tags: article.tags,
        section: article.tags[0],
      }),
    },
    twitter: { card: "summary_large_image", title: social, description },
  };
}
