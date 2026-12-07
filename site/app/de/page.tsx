// Home page (German). Text lives in content/de/home.json (the SEO session reads `faq.items`).
import { HomePageView, type HomePage } from "@/components/home-page";
import { readContentJson } from "@/lib/content";
import { filmFor, homeTiles } from "@/lib/films";
import { pageBooking } from "@/lib/page-booking";
import { pageMetadata } from "@/lib/seo";

const page = readContentJson<HomePage>("de", "home.json");

export const metadata = pageMetadata("home", "de");

export default function Page() {
  return (
    <HomePageView
      locale="de"
      page={page}
      booking={pageBooking("home")}
      videos={{ hero: filmFor("home", "de"), tiles: homeTiles("de") }}
    />
  );
}
