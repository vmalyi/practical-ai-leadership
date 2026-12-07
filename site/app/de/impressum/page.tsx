// Imprint (German). Text lives in content/de/imprint.html (edited by hand, read at build time).
import { LegalPage } from "@/components/static-pages/legal-page";
import { PageJsonLd } from "@/components/page-json-ld";
import { pageMetadata } from "@/lib/seo";
import { pageBooking } from "@/lib/page-booking";
import { uiStrings } from "@/lib/ui-strings";

export const metadata = pageMetadata("imprint", "de");

const ui = uiStrings("de");

export default function Page() {
  return (
    <LegalPage
      locale="de"
      name="imprint"
      crumb={ui.imprint}
      h1={ui.imprintH1}
      booking={pageBooking("imprint")}
    >
      <PageJsonLd id="imprint" locale="de" />
    </LegalPage>
  );
}
