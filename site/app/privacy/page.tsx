// Privacy policy. Text lives in content/privacy.html (edited by hand, read at build time).
import { LegalPage } from "../../components/static-pages/legal-page";
import { pageBooking } from "../../lib/page-booking";

export const metadata = { title: "Privacy Policy" };

export default function Page() {
  return (
    <LegalPage
      name="privacy"
      crumb="Privacy"
      h1="Privacy Policy"
      booking={pageBooking("privacy")}
    />
  );
}
