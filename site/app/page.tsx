// Home page. Text lives in content/home.json (the SEO session reads `faq.items`).
import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HomePageView, type HomePage } from "../components/home-page";
import { pageBooking } from "../lib/page-booking";

const page = JSON.parse(
  readFileSync(join(process.cwd(), "content", "home.json"), "utf8"),
) as HomePage;

export const metadata: Metadata = {
  title: page.meta.title,
  description: page.meta.description,
};

export default function Page() {
  return <HomePageView page={page} booking={pageBooking("home")} />;
}
