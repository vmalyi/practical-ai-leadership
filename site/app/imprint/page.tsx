// Imprint. Text lives in content/imprint.html (edited by hand, read at build time).
import { LegalPage } from "../../components/static-pages/legal-page";
import { pageMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/page-json-ld";
import { pageBooking } from "../../lib/page-booking";

export const metadata = pageMetadata("imprint");

export default function Page() {
  return (
    <LegalPage
      name="imprint"
      crumb="Imprint"
      h1="Imprint"
      booking={pageBooking("imprint")}
    >
      <PageJsonLd id="imprint" />
    </LegalPage>
  );
}
