import SpeedTest from "@/components/SpeedTest";

export default function Page() {
  return (
    <main className="wrap">
      <section className="hero">
        <span className="eyebrow">Free tool</span>
        <h1>Website speed test &amp; audit</h1>
        <p>
          Check your <strong>performance</strong>, <strong>SEO</strong>, and <strong>accessibility</strong> scores
          with Google Lighthouse — plus the exact fixes that would make your site faster.
        </p>
      </section>
      <SpeedTest />
    </main>
  );
}
