# LEO Investment Finder

A research finder for **small, revenue-generating, social-impact pre-public
companies in Latin America** that could put **$10,000 of debt financing**
(with repayment options) to work.

Built for **LEO**, a nonprofit run by Columbia Business School students and alumni, whose
members source, diligence, and pitch small LATAM companies for $10K debt deals.

**Live demo:** enable GitHub Pages on this repo (Settings → Pages → deploy
from `main`, root folder) and the finder is online — no build step.

## What it does

- **78 companies** (as of 2026-12-26) across Mexico, Colombia, Argentina,
  Brazil, Peru, Chile, and more, each with:
  - a **$10K debt-fit rating** (High / Medium / Low) with the reasoning,
  - **revenue status** — evidenced revenue-generating, or honestly labelled
    *unvetted lead* when revenue isn't published,
  - impact area, sector, stage, and LATAM presence,
  - an investment thesis, what $10,000 could concretely fund, risks &
    diligence notes, and **linked sources** for every claim,
  - a verified company website / LinkedIn link where one could be confirmed
    (links are only included when a source states them — never guessed).
- **Search** across names, sectors, countries, and descriptions.
- **Filters** by country, impact area, debt-fit level, and revenue status.
- **Sort** by best $10K fit, newest, or name.
- **Watchlist** — star companies; your list is saved in your browser
  (`localStorage`), no account needed.
- **Full brief** on every card: thesis, impact, revenue evidence, use of
  proceeds, size, risks, and sources.

## A note on the data

These are private, pre-public companies. They don't publish balance sheets,
so there are no debt/equity ratios to report — the finder rates *fit* from
business model, scale, and evidenced sales instead, and says plainly when
revenue is unknown. Figures are as reported by the linked sources, not
audited financials. Treat every card as a research lead for diligence, not
investment advice.

## Run it locally

No dependencies and no build step. Either open `index.html` directly in a
browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
leo-investment-finder/
├── index.html          # page shell
├── assets/
│   ├── styles.css      # all styling
│   └── app.js          # search, filters, sorting, watchlist, rendering
├── data/
│   ├── companies.json  # the dataset (source of truth, easy to reuse)
│   └── companies.js    # same data as window.LEO_DATA so index.html works from file://
├── LICENSE
└── README.md
```

## Updating the dataset

Edit `data/companies.json`, then regenerate `data/companies.js` from it:

```bash
python3 - <<'EOF'
import json
data = json.load(open('data/companies.json'))
with open('data/companies.js', 'w') as f:
    f.write('window.LEO_DATA = ')
    json.dump(data, f, ensure_ascii=False)
    f.write(';\n')
EOF
```

Each company record carries: `name`, `country`, `sector`, `impactArea`,
`impactDescription`, `description`, `stage`, `sizeText`, `latamPresence`,
`revenueStatus` (`Generating` | `Unknown`), `revenueText`, `debtFit`
(`High` | `Medium` | `Low`), `debtFitReason`, `fundingNeed`, `thesis`,
`risks`, `websiteUrl`, `linkedinUrl`, `sources` (title + URL pairs), and
`discoveredAt`.

## Background

The finder started as a live research tool that refreshes daily and tracks
per-company club status, assigned researchers, and member notes. This repo
is the portable, shareable snapshot: the same company research as a static
site anyone can browse, fork, and extend.

## License

MIT — see [LICENSE](LICENSE). Company data is compiled from the public
sources linked on each card.
