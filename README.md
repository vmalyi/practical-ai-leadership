# practical-ai-leadership.com

Website of Practical AI Leadership (PAL), Viktor Malyi's AI consulting practice for recruitment teams.

The site is a static Next.js export with 16 pages. The code is in [`site/`](site/). The release tooling is in
[`ops/`](ops/README.md). The concept, design, films and work packages are in [`docs/`](docs/README.md).

## Quick start

```sh
cd site
just dev-ready   # install packages and test browsers
just check       # format, lint, types, build, tests, page checks, Lighthouse
just serve       # serve the built site at http://127.0.0.1:8788 (set PAL_SITE_PORT to change)
```

Agents and contributors: read [AGENTS.md](AGENTS.md) first. Project documentation: [docs/README.md](docs/README.md).
