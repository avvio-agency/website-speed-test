import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Free Website Speed Test & SEO Audit",
  description:
    "Test your website's speed, SEO, and accessibility for free. Powered by Google Lighthouse — get your scores, Core Web Vitals, and the biggest fixes in under a minute.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <a href="https://avvio.agency" className="top__brand">Avvio</a>
          <a href="https://github.com/avvio-agency/website-speed-test" className="top__gh">GitHub</a>
        </header>
        {children}
        <footer className="bottom">
          <span>
            Free &amp; open source by <a href="https://avvio.agency">Avvio Agency</a> · also available at{" "}
            <a href="https://avvio.agency/tools/website-speed-test">avvio.agency/tools</a>
          </span>
        </footer>
      </body>
    </html>
  );
}
