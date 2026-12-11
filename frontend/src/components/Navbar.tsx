const NAV_LINKS = [
  { label: "Plan a trip", href: "#plan" },
  { label: "Your plan", href: "#planning" },
  { label: "Live graph", href: "#live-plan" },
] as const;

/** VoyageSync mark: a dependency path where the last task stays untouched (white). */
export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="16" fill="#0047ab" />
      <path d="M9 20.5 L16 11.5 L23 20.5" fill="none" stroke="#9fe870" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="20.5" r="3" fill="#9fe870" />
      <circle cx="16" cy="11.5" r="3" fill="#9fe870" />
      <circle cx="23" cy="20.5" r="3" fill="#ffffff" />
    </svg>
  );
}

/** Top bar: wordmark, pill section switcher, engine status. */
export default function Navbar({ engineMode }: { engineMode: string | null }) {
  const online = engineMode !== null;
  return (
    <header
      className="sticky top-0 z-30"
      style={{ backgroundColor: "var(--vs-paper)", boxShadow: "0 1px 0 var(--vs-hairline)" }}
    >
      <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-4 px-5 sm:px-8 h-16">
        <a href="/" className="flex items-center gap-2.5" aria-label="VoyageSync home">
          <Mark />
          <span className="text-[1.25rem] font-black tracking-[-0.035em]" style={{ color: "var(--vs-cobalt)" }}>
            VoyageSync
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul className="flex items-center gap-1 list-none m-0 p-1 rounded-full" style={{ background: "var(--vs-cobalt-wash)" }}>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-flex items-center px-4 h-9 rounded-full text-[0.9375rem] font-medium transition-colors hover:bg-white hover:text-[var(--vs-cobalt)]"
                  style={{ color: "var(--vs-forest)" }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <span
          className={`tag ${online ? "" : "tag-fog"}`}
          style={{ fontSize: "0.8125rem", padding: "0.375rem 0.875rem" }}
          title={online ? "Planning engine reachable" : "Start the backend on port 8000"}
        >
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ background: online ? "var(--vs-spruce)" : "var(--vs-red)" }}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">{online ? `Engine online · ${engineMode} mode` : "Engine offline"}</span>
          <span className="sm:hidden">{online ? `${engineMode} mode` : "Offline"}</span>
        </span>
      </div>
    </header>
  );
}
