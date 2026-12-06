// One route for the 11 challenge pages: content/challenges/<slug>.json.
import type { Metadata } from "next";
import { ChallengePageView } from "../../../components/challenge-page";
import { challengeSlugs, loadChallenge, shared } from "../../../lib/challenges";
import { pageMetadata } from "@/lib/seo";
import { pageIdForAddress } from "@/lib/structured-data-site";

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
  return pageMetadata(pageIdForAddress(page.finalAddress));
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
