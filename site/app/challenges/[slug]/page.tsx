// One route for the 11 challenge pages: content/challenges/<slug>.json.
// P1-WP-09 changes the title and description (they come from `meta` in the JSON for now).
import type { Metadata } from "next";
import { ChallengePageView } from "../../../components/challenge-page";
import { challengeSlugs, loadChallenge, shared } from "../../../lib/challenges";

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
  const { page } = loadChallenge(slug);
  return { title: page.meta.title, description: page.meta.description };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { page, booking, video, pageUrl } = loadChallenge(slug);
  return (
    <ChallengePageView
      page={page}
      shared={shared}
      booking={booking}
      video={video}
      pageUrl={pageUrl}
    />
  );
}
