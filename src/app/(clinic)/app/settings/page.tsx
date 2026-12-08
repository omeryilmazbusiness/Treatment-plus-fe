import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { fetchDashboardDataAction } from "../actions";
import { SettingsClient } from "./settings-client";

async function SettingsContent() {
  await connection();
  const result = await fetchDashboardDataAction();

  if (result.unauthenticated) {
    redirect("/login");
  }

  return <SettingsClient isStaff={result.data?.userRole === "staff"} />;
}

export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <SettingsContent />
    </Suspense>
  );
}
