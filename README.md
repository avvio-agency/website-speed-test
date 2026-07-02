# Website Speed Test

Free, open-source website speed and SEO audit, powered by Google Lighthouse via the
PageSpeed Insights API. Enter a URL, get four scores (Performance, SEO, Accessibility,
Best Practices), Core Web Vitals, and the fixes with the biggest time savings.

**Live demo → [avvio.agency/tools/website-speed-test](https://avvio.agency/tools/website-speed-test)**

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### API key (recommended)

The tool works without a key using Google's shared keyless quota, but that pool is
unreliable. For production, create a free API key in Google Cloud Console (enable the
**PageSpeed Insights API** — 25,000 queries/day free) and set:

```bash
PAGESPEED_API_KEY=your-key
```

## How it works

- [`app/api/audit/route.ts`](app/api/audit/route.ts) validates the URL, calls PageSpeed
  Insights (mobile strategy, all four categories), and trims the ~2MB response down to
  scores, Core Web Vitals, and the top opportunities.
- Requests are rate-limited per IP ([`lib/ratelimit.ts`](lib/ratelimit.ts)) to protect
  your API quota.
- [`components/SpeedTest.tsx`](components/SpeedTest.tsx) renders the score rings,
  metrics, and a staged loader (audits take 20–40 seconds).

## Stack

Next.js (App Router) · React 19 · TypeScript · PageSpeed Insights API.

## License

[MIT](LICENSE) — built by [Avvio Agency](https://avvio.agency), a web development studio.
Slow site? [We fix those](https://avvio.agency/#contact).
