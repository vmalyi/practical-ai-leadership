// Home page (English). Text lives in content/home.json (the SEO session reads `faq.items`).
import { HomePageView, type HomePage } from "@/components/home-page";
import { readContentJson } from "@/lib/content";
import { filmFor, homeTiles } from "@/lib/films";
import { pageBooking } from "@/lib/page-booking";
import { pageMetadata } from "@/lib/seo";

const page = readContentJson<HomePage>("en", "home.json");

export const metadata = pageMetadata("home", "en");

export default function Page() {
  return (
    <HomePageView
      locale="en"
      page={page}
      booking={pageBooking("home")}
      videos={{ hero: filmFor("home", "en"), tiles: homeTiles("en") }}
    />
  );
}
