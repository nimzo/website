/**
 * Every link that leaves the page opens in a new tab, so the page the reader is on stays open. A link to a section
 * of the page it is on (`#faq`) scrolls there in place. Links to other sites also send no referrer.
 */
const rel = (href: string) => (/^https?:\/\//.test(href) ? "noopener noreferrer" : "noopener");

/** For an `<a>` or a `<Link>`: `<a href={href} {...newTab(href)}>`. */
export const newTab = (href: string) => (href.startsWith("#") ? {} : { target: "_blank", rel: rel(href) });

/** The same rule for rendered HTML (the articles' markdown). */
export const newTabLinks = (html: string) =>
  html.replace(/<a href="([^"]*)"/g, (a, href: string) => (href.startsWith("#") ? a : `${a} target="_blank" rel="${rel(href)}"`));
