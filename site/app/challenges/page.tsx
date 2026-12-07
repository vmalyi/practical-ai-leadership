// Recruitment challenges list (English). The view: components/static-pages/challenges-list.tsx.
import { ChallengesListView } from "@/components/static-pages/challenges-list";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("challenges", "en");

export default function Page() {
  return <ChallengesListView locale="en" />;
}
