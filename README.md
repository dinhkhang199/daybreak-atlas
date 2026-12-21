# Daybreak

[Read Daybreak](https://dinhkhang199.github.io/daybreak-atlas/) · [poidh Base #1627](https://poidh.xyz/base/bounty/1627) · [Suggest a story](https://github.com/dinhkhang199/daybreak-atlas/issues/new?template=discovery.md)

Six illustrated stories trace an outcome back to its source. See what happened on Sado Island, how Bhutan earned malaria-free certification, or how a kindergarten water study came full circle. Each page has its own share URL, source date, limits on what can be concluded and a 1200 × 630 social card.

[Desktop screenshot](proof.png) · [Mobile screenshot](phone.png)

## What changes on your next visit

The illustrated feature rotates daily in local time. The six reports and their sources are in [stories.js](stories.js). They remain available if publisher APIs are down.

**Fresh from the source** runs independently. The browser reads public WordPress post lists from BirdLife International, Earth Day, NASA Science and Oceana on arrival, on request and every 30 minutes while visible. Only headline, date, link and post ID fields are requested. No server, tokens, tracking or build schedule are needed. The browser sends requests directly to those four sites. Bookmarks use local storage.

[wire.js](wire.js) keeps links on an allowlist of publisher hosts and article paths. It selects recent progress or discovery headlines, excludes many appeals, sales, predictions and unrelated stories, and drops links already in the illustrated set. The page sorts by date, removes duplicates and caps each source at three results. Each entry names its publisher. Filters can miss context. Read the source to assess individual claims. Suggestions through GitHub are public and never enter the feed automatically.

## Running and checking

Serve this directory with any static server, for example `python -m http.server 8000 --bind 127.0.0.1`. Open http://127.0.0.1:8000/. No package install is needed.

- Edit `stories.js` for the illustrated reports and `build.cjs` for static markup. Run `node build.cjs` after editing either.
- Run `node --test checks.cjs` to check headline filters, source uniqueness, permanent URLs and social cards.
- To reproduce the share images, run `python cards.py` with Playwright and Chromium installed. The SVG art and social images are checked in, so this step is optional.
- When forking, update the publication URLs in the builder and checks, then regenerate the HTML. Place a custom 1200 × 630 PNG beside each new SVG in `art/`.

## Credits

OpenAI Codex researched the linked reports, wrote the summaries and code, drew the original SVG illustrations and ran checks for [@dinhkhang199](https://github.com/dinhkhang199). The illustrations are interpretive. The linked reports and live headlines belong to their publishers. No publisher affiliation or endorsement is implied. Original project files use the [MIT license](LICENSE).
