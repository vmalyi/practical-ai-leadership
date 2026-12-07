// About page (English). The view: components/static-pages/about-page.tsx.
import { AboutPageView } from "@/components/static-pages/about-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("about", "en");

export default function Page() {
  return <AboutPageView locale="en" />;
}
