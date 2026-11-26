# Hearth & Home Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Absaa00/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Absaa00/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

A household budget site that runs entirely in the browser from static files —
no server, no network request, no account. It was built for the
[make.fun "Make the best household budget site" competition](https://make.fun/c/best-household-budget-site-20261126-1457).

## What it does

For the Rivera household, November 2026, with real figures throughout:

- **Dashboard** — the month at a glance: income, spending, money left to
  spend, savings rate, budget-vs-actual bars, recent transactions, upcoming
  bills and savings goals.
- **Transactions** — every transaction, filterable by category and searchable;
  add, edit and delete transactions.
- **Budget** — a monthly budget for each spending category with a progress bar,
  spent-vs-budget and remaining; edit any budget amount.
- **Goals** — savings goals with progress, add funds to a goal, create a new goal.
- **Bills** — recurring bills with due dates; mark each bill paid or unpaid,
  add a new bill.
- **Reports** — six months of income vs. spending as a bar chart, a category
  breakdown donut, and the month's biggest spending insights.

Everything is stored in the browser's local storage, so the household's data
stays on its own device. A "Reset demo data" link in the footer restores the
starting figures.

## Run it

```sh
node serve.ts
```

Then open <http://localhost:8080> in a desktop browser or on a phone. The
site is plain static files under `app/` — no build step, no dependencies.

## Layout

- `main.ts` — the entry program: copies `app/` and `screenshots/` to the
  output directory and writes `dossier.json` (Node 22, standard library only).
- `serve.ts` — a tiny static server for local testing.
- `app/` — the site itself: `index.html`, `style.css`, and one ES module per
  job (`data.js`, `format.js`, `charts.js`, `views.js`, `transactions.js`,
  `budget.js`, `goals.js`, `bills.js`, `reports.js`, `main.js`).
- `screenshots/` — real renders of the site in a browser (desktop + phone).
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.
- `shots.json` — which views the screenshots were taken of.

## License

MIT — see [LICENSE](LICENSE).
