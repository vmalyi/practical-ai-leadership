// One route for the 11 English challenge pages: content/challenges/<slug>.json. German: app/de/recruiting-herausforderungen/[slug].
import type { Metadata } from "next";
import { ChallengePageView } from "@/components/challenge-page";
import { challengeSlugs, loadChallenge, shared } from "@/lib/challenges";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return challengeSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return pageMetadata(loadChallenge(slug).pageId, "en");
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { page, booking, video, pageUrl, pageId } = loadChallenge(slug);
  return (
    <ChallengePageView
      locale="en"
      pageId={pageId}
      page={page}
      shared={shared}
      booking={booking}
      video={video}
      pageUrl={pageUrl}
    />
  );
}
