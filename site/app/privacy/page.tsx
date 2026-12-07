// Privacy policy (English). Text lives in content/privacy.html (edited by hand, read at build time).
import { LegalPage } from "@/components/static-pages/legal-page";
import { PageJsonLd } from "@/components/page-json-ld";
import { pageMetadata } from "@/lib/seo";
import { pageBooking } from "@/lib/page-booking";
import { uiStrings } from "@/lib/ui-strings";

export const metadata = pageMetadata("privacy", "en");

const ui = uiStrings("en");

export default function Page() {
  return (
    <LegalPage
      locale="en"
      name="privacy"
      crumb={ui.privacy}
      h1={ui.privacyH1}
      booking={pageBooking("privacy")}
    >
      <PageJsonLd id="privacy" locale="en" />
    </LegalPage>
  );
}
