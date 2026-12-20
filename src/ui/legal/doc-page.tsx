import type { ReactNode } from "react";

/** Plain readable shell for public legal/help pages (EN + TR on one page). */
export function DocPage({ children }: { children: ReactNode }) {
  return (
    <main
      style={{
        maxWidth: 820,
        margin: "0 auto",
        padding: "40px 20px 80px",
        color: "var(--ink, #14241c)",
        lineHeight: 1.65,
        fontSize: 16,
      }}
    >
      {children}
    </main>
  );
}

export function H1({ children }: { children: ReactNode }) {
  return <h1 style={{ fontSize: 32, fontWeight: 700, margin: "0 0 8px" }}>{children}</h1>;
}

export function H2({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} style={{ fontSize: 22, fontWeight: 700, margin: "32px 0 8px" }}>
      {children}
    </h2>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code style={{ background: "#eef1ee", padding: "2px 6px", borderRadius: 6, fontSize: 14 }}>
      {children}
    </code>
  );
}
