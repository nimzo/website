import { ldJson } from "@/lib/site";

/** One schema.org @graph per page. Nodes reference each other by @id, so every page includes the nodes it points to. */
export function JsonLd({ graph }: { graph: object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(graph) }} />;
}
