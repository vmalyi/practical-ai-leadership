# PAL link tagging

Every link to practical-ai-leadership.com that leaves the site carries tags. They let PostHog show where each visitor
first came from. This page is the one reference for those tags.

## Which links get tags

A link gets tags when it sits in a text that leaves the site and points to practical-ai-leadership.com:

- LinkedIn posts, articles, comments and messages
- emails, including the signature
- slides and handouts
- directory and partner listings

Links between pages of the site stay untagged. A tag there would replace the visitor's real first source. This covers
the site's own menus, footers, buttons and body links. The checker skips every file inside a folder named `site`.

Texts that never leave PAL, such as internal notes, need no tags.

## The four tags

Only these four keys are allowed. Any other key (`gclid`, `fbclid`, `utm_term`) is wrong. A key may appear once.

| Tag | Meaning | Allowed values |
|---|---|---|
| `utm_source` | Where the link was shared | One of the sources below |
| `utm_medium` | What kind of thing carried it | One of the kinds below |
| `utm_campaign` | The name of that post, email, listing or event | A short name: lowercase letters, digits and dashes, up to 64 characters, starting and ending with a letter or digit |
| `utm_content` | Which link or version inside it (optional) | Same rule as `utm_campaign` |

Name the thing, never a person: `ai-screening-launch`, not `post-for-anna`.

**Sources:** `linkedin`, `email`, `google`, `bing`, `chatgpt`, `claude`, `perplexity`, `directory`, `partner`, `event`,
`shared`, `newsletter`, `referral`, `direct`.

**Kinds:** `post`, `article`, `comment`, `dm`, `inmail`, `profile`, `signature`, `sequence`, `listing`, `qr`, `slides`,
`chat`, `call`, `organic`, `social`, `email`, `referral`, `cpc`.

## Which addresses

A link points to one of the 16 pages. The address starts with `https://practical-ai-leadership.com` (no `www`) and ends
with a slash. The list is in [page addresses](../2026-12-07_page-addresses.md). Any other path is wrong, also a page
address without the closing slash.

## Build a link

```sh
node ops/scripts/link.mjs <source> <medium> <campaign> [content|-] [path]
node ops/scripts/link.mjs linkedin post ai-screening-launch
# https://practical-ai-leadership.com/?utm_source=linkedin&utm_medium=post&utm_campaign=ai-screening-launch
node ops/scripts/link.mjs email sequence post-call cta /challenges/candidate-outreach/
```

The command refuses a value outside the rules. Use `-` for no content. The path defaults to `/`.

**A comment under a LinkedIn post** gets its link from `--comment`. It puts the post's ID into `utm_content`, so a click
can be traced to the post:

```sh
node ops/scripts/link.mjs --comment <linkedin-post-url> <campaign> [path]
```

The post address looks like `…/feed/update/urn:li:activity:…` or `…/posts/…-activity-…`. The tag is one letter for the
kind of post (`a` activity, `u` ugcPost, `s` share) and its ID. A linkedin/comment link without a post ID is refused.

## Before you send

Check every outward text before you send or publish it:

```sh
node ops/scripts/link-check.mjs <file> [file ...]
# 2 practical-ai-leadership.com links, all tagged.
```

The check fails and prints file and line when a link has no tags, a value outside the rules, a key that is not allowed,
`www`, or a path that is not a page. Bare `practical-ai-leadership.com/...` text counts, because LinkedIn and most
editors turn it into a link. For a Markdown or HTML link the check reads the target, not the visible text. Mail
addresses and other subdomains are skipped.

Run the tests with `node --test ops/scripts/link.test.mjs`.

## Per channel

| Channel | source | medium | campaign | content |
|---|---|---|---|---|
| LinkedIn post | `linkedin` | `post` | post name | link position, if more than one |
| LinkedIn article | `linkedin` | `article` | article name | none |
| LinkedIn comment | `linkedin` | `comment` | short topic of the post | the post ID, from `--comment` |
| LinkedIn message | `linkedin` | `dm` or `inmail` | the outreach run | message version |
| LinkedIn profile | `linkedin` | `profile` | `viktor-profile` | `featured` or `website` |
| Email to a contact | `email` | `sequence` | `pre-call`, `post-call` | which link |
| Email signature | `email` | `signature` | `viktor` | none |
| Newsletter | `newsletter` | `email` | issue name | which link |
| Directory listing | `directory` | `listing` | site name | none |
| Partner material | `partner` | `listing` | partner name | none |
| Conference QR code or slides | `event` | `qr` or `slides` | event name | none |
| Link shared by hand (chat, call) | `shared` | `chat` or `call` | short reason | none |

## Email

Tag every link in an email. There is no open or click tracking. Signature line:

```text
https://practical-ai-leadership.com/?utm_source=email&utm_medium=signature&utm_campaign=viktor
```

## Visits without tags

A visit without tags still shows its kind of origin: search, AI assistant, social, direct or other. Organic Google
results never carry tags.
