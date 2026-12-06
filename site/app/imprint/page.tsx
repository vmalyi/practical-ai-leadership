// Imprint. Text lives in content/imprint.html (edited by hand, read at build time).
import { LegalPage } from "../../components/static-pages/legal-page";
import { pageBooking } from "../../lib/page-booking";

export const metadata = { title: "Imprint" };

export default function Page() {
  return (
    <LegalPage
      name="imprint"
      crumb="Imprint"
      h1="Imprint"
      booking={pageBooking("imprint")}
    />
  );
}
