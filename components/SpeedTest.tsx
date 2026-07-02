"use client";
import { useEffect, useState } from "react";

const STAGES = [
  "Contacting Google’s Lighthouse servers…",
  "Loading your page on a simulated mobile device…",
  "Measuring Core Web Vitals…",
  "Auditing SEO & accessibility…",
  "Scoring best practices…",
  "Crunching the final report…",
];

type Result = {
  url: string;
  scores: { performance: number; seo: number; accessibility: number; bestPractices: number };
  metrics: Record<string, string>;
  opportunities: { title: string; savings: number }[];
};

const ringColor = (s: number) => (s >= 90 ? "#16a34a" : s >= 50 ? "#d97706" : "#ef4444");

function Ring({ score, label }: { score: number; label: string }) {
  const c = ringColor(score);
  return (
    <div className="ring">
      <div className="ring__circle" style={{ background: `conic-gradient(${c} ${score * 3.6}deg, var(--line) 0deg)` }}>
        <span style={{ color: c }}>{score}</span>
      </div>
      <span className="ring__label">{label}</span>
    </div>
  );
}

export default function SpeedTest() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [stage, setStage] = useState(0);

  // cycle loader messages while the audit runs
  useEffect(() => {
    if (!busy) return;
    setStage(0);
    const t = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 6000);
    return () => clearInterval(t);
  }, [busy]);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(""); setRes(null);
    try {
      const r = await fetch(`/api/audit?url=${encodeURIComponent(url)}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Audit failed.");
      setRes(j);
    } catch (e2) { setErr((e2 as Error).message); }
    finally { setBusy(false); }
  }

  const slow = res && res.scores.performance < 90;

  return (
    <div className="toolstack">
      <form className="urltool" onSubmit={run}>
        <input type="text" required placeholder="yourwebsite.com" value={url} onChange={(e) => setUrl(e.target.value)} disabled={busy} />
        <button className="btn btn--primary" disabled={busy}>{busy ? "Auditing…" : "Run free audit"}</button>
      </form>
      {busy && (
        <div className="auditload" role="status" aria-live="polite">
          <span className="auditload__spinner" aria-hidden="true" />
          <div className="auditload__bar" aria-hidden="true"><span className="auditload__fill" /></div>
          <p key={stage} className="auditload__msg">{STAGES[stage]}</p>
          <span className="opt">Usually takes 20–40 seconds — worth the wait</span>
        </div>
      )}
      {err && <p className="admin__err" role="alert">{err}</p>}

      {res && (
        <div className="audit">
          <div className="audit__rings">
            <Ring score={res.scores.performance} label="Performance" />
            <Ring score={res.scores.seo} label="SEO" />
            <Ring score={res.scores.accessibility} label="Accessibility" />
            <Ring score={res.scores.bestPractices} label="Best practices" />
          </div>
          <div className="audit__metrics">
            {Object.entries(res.metrics).map(([k, v]) => (
              <div key={k} className="audit__metric"><span>{k}</span><strong>{v}</strong></div>
            ))}
          </div>
          {res.opportunities.length > 0 && (
            <div className="audit__opps">
              <h3>Biggest opportunities</h3>
              {res.opportunities.map((o) => (
                <div key={o.title} className="audit__opp">
                  <span>{o.title}</span>
                  <span className="opt">~{(o.savings / 1000).toFixed(1)}s faster</span>
                </div>
              ))}
            </div>
          )}
          <div className="audit__cta">
            {slow ? (
              <>
                <strong>Your site is leaving speed (and customers) on the table.</strong>
                <span>We build sites that score 90+ out of the box — and we can fix yours.</span>
              </>
            ) : (
              <>
                <strong>Nice scores! Ready for your next project?</strong>
                <span>We build fast, modern websites and web apps — engineered to stay this fast.</span>
              </>
            )}
            <a href="https://avvio.agency/#contact" className="btn btn--primary">Talk to us — free</a>
          </div>
        </div>
      )}
    </div>
  );
}
