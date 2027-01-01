# FileSure

Turns one company's filings into a story a business owner can understand in a minute. Every figure links to the filing it came from. The company, Tarangini Packaging Private Limited, and all its figures are made up.

**Live site:** https://filesure-company-story-dusky.vercel.app

## What it shows

- **Summary:** how the company started, what changed, where it stands, and what to check.
- **Money:** revenue and profit charts, with a table of exact figures.
- **Year by year:** each year's result and events, including the year with no accounts.
- **Checks:** each problem found in the data, why it matters, how it was handled and what is still unknown.
- **Filings:** all 19 source records, with search and filters.

## Run it

Needs Node.js 22 or later.

| Task | Command |
|---|---|
| Install | `npm ci` |
| Start | `npm run dev` |
| Unit, data and page tests | `npm test` |
| Browser and accessibility tests | `npm run test:e2e` (builds first, needs Google Chrome) |
| Lint | `npm run lint` |
| Type check and production build | `npm run build` |
| Try the production build | `npm run preview` |

## Architecture

React, TypeScript and Vite, with Recharts for the charts, Zod for validation, and Vitest and Playwright for tests. There is no backend: the browser loads one JSON file and works everything out from it.

```
public/data/filings.json    the source, never changed
src/data/                   load, validate and normalise each record
src/engine/                 duplicates, revisions, calculations, checks, story
src/components/, src/app/   display only
```

`buildCompanyViewModel` runs these steps in order. It is a pure function: the same file always gives the same page.

1. Check the file's structure.
2. Normalise each record: dates, financial years and units. A bad record is reported, never dropped.
3. Find exact duplicates and ID conflicts.
4. Pick the accounts to use for each year.
5. Build the yearly series, with margins and growth.
6. Run the checks.
7. Write the timeline, the yearly chapters and the summary.

**Formulas**

- Growth: (this year − last year) ÷ last year × 100. Only for back-to-back years, when last year's revenue is above zero.
- Margin: profit ÷ revenue × 100. Only when revenue is above zero.

## How the data is handled

`buildCompanyViewModel` in `src/engine` is a pure function that takes the JSON and returns everything the page shows.

- **Source:** `public/data/filings.json` is unchanged, and a test checks its hash. Every record stays in the register.
- **Dates:** only `YYYY-MM-DD` and `DD/MM/YYYY` are read. A slash date that could mean two different days is reported, not guessed. They are filing dates, which can differ from when an event happened.
- **Amounts:** converted to rupees, rounded to the paisa. The filed amount and unit are kept.
- **Mixed units and dates:** the accounts use rupees, lakhs and crores, and one date puts the day first. Both are listed as checks already dealt with.
- **Possible duplicates:** filings with different IDs but the same date and content are flagged, and both are kept.
- **Duplicates:** records with the same ID and content count once. The same ID with different content is not used in the figures.
- **Revisions:** a filing replaces another only when its note starts with "Revised". Otherwise the year is marked ambiguous.
- **Missing years:** shown as gaps, never as zero. Growth is not calculated across them. Years without an annual return are listed too.
- **Unusual revenue:** flagged when revenue falls by 50% or more, or rises by 500% or more, from the previous year. These limits are in `src/engine/config.ts`. A flag asks for a review and does not mean the filing is wrong.
- **Possible unit mix-ups:** when a year has an unusual change on both sides, and one other unit would make both ordinary, the page says so. The filed unit is still the one used. In this data that is FY 2023-24, filed as 8.91 lakhs.

## Deploy

Every push to `main` is deployed to Vercel. It is a static site, and Vercel detects the settings itself: build with `npm run build` and serve `dist`. It needs no environment variables.

## Known limitations

- It is written for this one company and these filing types.
- Events are placed by filing date, because the data has no event dates.
- The checks are rules. They suggest what to look at and cannot say what is true.
- Tested in Chrome only, and not with a real screen reader.
