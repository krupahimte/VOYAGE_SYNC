import type { ReactNode } from "react";
import Navbar, { Mark } from "./Navbar";

/** Application shell: white nav, page content, deep cobalt footer. */
export default function Layout({ children, engineMode }: { children: ReactNode; engineMode: string | null }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "var(--vs-paper)" }}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn-primary"
      >
        Skip to content
      </a>
      <Navbar engineMode={engineMode} />

      <main id="main-content" className="flex-1 w-full">
        {children}
      </main>

      <footer className="on-dark" style={{ backgroundColor: "var(--vs-cobalt-deep)", color: "var(--vs-on-dark-soft)" }}>
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-center gap-3">
            <Mark size={36} />
            <div>
              <p className="text-lg font-black tracking-[-0.03em]" style={{ color: "var(--vs-lime)" }}>VoyageSync</p>
              <p className="text-sm">Dependency-aware, risk-tiered multi-agent travel planning · DJSCE 2025-26</p>
            </div>
          </div>
          <p className="text-sm max-w-md md:text-right">
            Bookings go through the VoyageSync sandbox, and only after you approve them. No real payments are made.
          </p>
        </div>
      </footer>
    </div>
  );
}
