// About page (German). The view: components/static-pages/about-page.tsx.
import { AboutPageView } from "@/components/static-pages/about-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("about", "de");

export default function Page() {
  return <AboutPageView locale="de" />;
}
