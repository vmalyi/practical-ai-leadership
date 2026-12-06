// Privacy policy. Text lives in content/privacy.html (edited by hand, read at build time).
import { LegalPage } from "../../components/static-pages/legal-page";
import { pageMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/page-json-ld";
import { pageBooking } from "../../lib/page-booking";

export const metadata = pageMetadata("privacy");

export default function Page() {
  return (
    <LegalPage
      name="privacy"
      crumb="Privacy"
      h1="Privacy Policy"
      booking={pageBooking("privacy")}
    >
      <PageJsonLd id="privacy" />
    </LegalPage>
  );
}
