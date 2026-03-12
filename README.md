# NetZeroLens

**Corporate Net Zero Commitment Scorecard & Greenwashing Risk Detector**

A fully client-side React application that scores corporate net zero commitments and flags greenwashing risks using the Net Zero Tracker public dataset.

## Features

- **Commitment Quality Score (CQS)**: 0-100 scoring based on target ambition, scope coverage, verification, and policy consistency
- **Greenwashing Risk Detection**: Algorithmic flags (High / Medium / Low) based on pledge-vs-performance gaps
- **Screener Table**: Sortable, filterable data table with multi-criteria filtering
- **Market Intelligence**: Aggregate analytics with charts for credibility distribution, risk breakdown, scope gaps, and sector leaderboards
- **Watchlist**: Bookmark companies for side-by-side comparison, stored in localStorage
- **CSV Export**: Export filtered results or watchlist as CSV

## Stack

- React + Vite
- Tailwind CSS v4
- Recharts (charts)
- PapaParse (CSV parsing)
- Lucide React (icons)
- date-fns (date handling)
- No backend, no API keys — fully static

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## Data Source

The app uses the Net Zero Tracker dataset from [zerotracker.net](https://zerotracker.net).

### Updating the Dataset

1. Visit [zerotracker.net](https://zerotracker.net) and download the latest public CSV
2. Replace the file at `/public/data/netzero_tracker.csv`
3. Ensure the CSV headers match the expected format (see `src/context/DataContext.jsx` for field mapping)
4. Rebuild or restart the dev server

The CSV is parsed client-side on app load using PapaParse's streaming API. No server or API keys required.

## Deployment to Vercel

1. Push this repo to GitHub
2. Import the repo in [vercel.com](https://vercel.com)
3. Framework: **Vite**
4. Build command: `npm run build`
5. Output directory: `dist`
6. Deploy

The included `vercel.json` handles SPA routing.

**No environment variables or API keys needed.**

## CQS Scoring Methodology

| Factor | Weight |
|---|---|
| Net zero target year set | +15 pts |
| Target year ≤ 2040 | +10 pts |
| Target year ≤ 2050 | +5 pts |
| Scope 1 covered | +15 pts |
| Scope 2 covered | +10 pts |
| Scope 3 covered | +15 pts |
| Interim milestone targets | +15 pts |
| Third-party verified | +10 pts |
| Policy consistency | +5 pts |
| No target set | -30 pts |
| Target year > 2060 | -10 pts |

### Tier Bands

| Tier | Score Range |
|---|---|
| Leader | 80-100 |
| Credible | 60-79 |
| Developing | 40-59 |
| Lagging | 20-39 |
| Risk | 0-19 |

## License

MIT
