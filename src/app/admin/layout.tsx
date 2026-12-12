import type { ReactNode } from "react";

/**
 * Who may open /admin is decided by the Go FE server before the page is served
 * (no session -> /login, not an admin -> /app). The page's own data call
 * repeats the check against the API.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
