import { NextResponse } from "next/server";
import { rateLimit, ipFrom } from "@/lib/ratelimit";

export const maxDuration = 120;

const PSI = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

function validUrl(raw: string): URL | null {
  try {
    const u = new URL(raw.includes("://") ? raw : `https://${raw}`);
    if (!/^https?:$/.test(u.protocol)) return null;
    if (!u.hostname.includes(".") || u.hostname === "localhost") return null;
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(u.hostname)) return null; // no raw IPs
    return u;
  } catch { return null; }
}

export async function GET(req: Request) {
  const rl = rateLimit(`audit:${ipFrom(req)}`, 6, 10 * 60 * 1000);
  if (!rl.ok) return NextResponse.json({ error: "Too many audits — try again in a few minutes." }, { status: 429 });

  const url = validUrl(new URL(req.url).searchParams.get("url") || "");
  if (!url) return NextResponse.json({ error: "Please enter a valid website URL." }, { status: 400 });

  const qs = new URLSearchParams({ url: url.href, strategy: "mobile" });
  for (const c of ["PERFORMANCE", "SEO", "ACCESSIBILITY", "BEST_PRACTICES"]) qs.append("category", c);
  if (process.env.PAGESPEED_API_KEY) qs.set("key", process.env.PAGESPEED_API_KEY);

  let j: Record<string, any>;
  try {
    const r = await fetch(`${PSI}?${qs}`, { signal: AbortSignal.timeout(100_000) });
    j = await r.json();
    if (!r.ok) {
      const msg = j?.error?.message || "";
      const friendly = msg.includes("FAILED_DOCUMENT_REQUEST")
        ? "We couldn't reach that site — is the URL correct and public?"
        : r.status === 429 || msg.includes("Quota exceeded")
          ? "The audit service is at capacity right now — please try again in a few minutes."
          : "Audit failed — please try again.";
      return NextResponse.json({ error: friendly }, { status: 502 });
    }
  } catch {
    return NextResponse.json({ error: "The audit timed out — the site may be very slow or unreachable." }, { status: 504 });
  }

  const lh = j.lighthouseResult;
  if (!lh) return NextResponse.json({ error: "No results for that URL." }, { status: 502 });

  const score = (id: string) => Math.round((lh.categories?.[id]?.score ?? 0) * 100);
  const audit = (id: string) => lh.audits?.[id]?.displayValue || "—";

  const opportunities = Object.values(lh.audits || {})
    .filter((a: any) => a?.details?.type === "opportunity" && (a.details.overallSavingsMs || 0) > 100)
    .sort((a: any, b: any) => b.details.overallSavingsMs - a.details.overallSavingsMs)
    .slice(0, 6)
    .map((a: any) => ({ title: a.title, savings: Math.round(a.details.overallSavingsMs) }));

  return NextResponse.json({
    ok: true,
    url: url.href,
    scores: {
      performance: score("performance"),
      seo: score("seo"),
      accessibility: score("accessibility"),
      bestPractices: score("best-practices"),
    },
    metrics: {
      "First Contentful Paint": audit("first-contentful-paint"),
      "Largest Contentful Paint": audit("largest-contentful-paint"),
      "Total Blocking Time": audit("total-blocking-time"),
      "Cumulative Layout Shift": audit("cumulative-layout-shift"),
    },
    opportunities,
  });
}
