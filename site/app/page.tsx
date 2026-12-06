// Home page. Text lives in content/home.json (the SEO session reads `faq.items`).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HomePageView, type HomePage } from "../components/home-page";
import { pageMetadata } from "@/lib/seo";
import { filmFor, homeTiles } from "../lib/films";
import { pageBooking } from "../lib/page-booking";

const page = JSON.parse(
  readFileSync(join(process.cwd(), "content", "home.json"), "utf8"),
) as HomePage;

export const metadata = pageMetadata("home");

export default function Page() {
  return (
    <HomePageView
      page={page}
      booking={pageBooking("home")}
      videos={{ hero: filmFor("home"), tiles: homeTiles() }}
    />
  );
}
