// One route for the 11 German challenge pages (P1-WP-12). The address segment is German (content/pages.json
// addressDe); the copy is content/de/challenges/<English slug>.json.
import type { Metadata } from "next";
import { ChallengePageView } from "@/components/challenge-page";
import {
  challengeSlugs,
  germanSegment,
  loadChallenge,
  sharedFor,
  slugForGerman,
} from "@/lib/challenges";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return challengeSlugs().map((slug) => ({ slug: germanSegment(slug) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return pageMetadata(loadChallenge(slugForGerman(slug), "de").pageId, "de");
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { page, booking, video, pageUrl, pageId } = loadChallenge(
    slugForGerman(slug),
    "de",
  );
  return (
    <ChallengePageView
      locale="de"
      pageId={pageId}
      page={page}
      shared={sharedFor("de")}
      booking={booking}
      video={video}
      pageUrl={pageUrl}
    />
  );
}
