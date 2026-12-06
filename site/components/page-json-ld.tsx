import { sitePageGraph } from "@/lib/structured-data-site";
import { serializeJsonLd } from "@/lib/structured-data";

// One <script type="application/ld+json"> per object of the page's graph.
// Put it as the last element inside <main>.
export function PageJsonLd({ id }: { id: string }) {
  return (
    <>
      {sitePageGraph(id).map((entry, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(entry) }}
        />
      ))}
    </>
  );
}
