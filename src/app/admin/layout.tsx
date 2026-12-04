import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";

import { getRuntime } from "@/bootstrap";
import { resolveActiveSession } from "@/platform/auth/session";

async function AdminGuard({ children }: { children: ReactNode }) {
  await connection();
  const runtime = getRuntime();
  const session = await resolveActiveSession(runtime.config, runtime.backend);

  if (!session) {
    redirect("/login");
  }
  if (session.role !== "admin") {
    redirect("/app");
  }

  return <>{children}</>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#f7f8fa] text-sm text-slate-500">
          Admin paneli yükleniyor...
        </div>
      }
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
