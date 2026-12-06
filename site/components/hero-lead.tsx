// HeroLead: the subheader under a hero h1. It renders one `<p class="lead">` per sentence inside
// `div.lead-group`, so the founder's "distinct paragraphs" show without any word change. The split
// happens on the finished HTML string at a sentence end (". ", "! " or "? " followed by a capital letter),
// which never falls inside a tag or a link with a domain name. The words stay identical.
//   <HeroLead leadHtml="First sentence. Second sentence." />
const html = (value: string) => ({ __html: value });

export function splitSentences(leadHtml: string): string[] {
  return leadHtml.split(/(?<=[.!?])\s+(?=[A-Z])/).filter((part) => part !== "");
}

export function HeroLead({ leadHtml }: { leadHtml: string }) {
  return (
    <div className="lead-group">
      {splitSentences(leadHtml).map((sentence, index) => (
        <p
          className="lead"
          key={index}
          dangerouslySetInnerHTML={html(sentence)}
        />
      ))}
    </div>
  );
}
