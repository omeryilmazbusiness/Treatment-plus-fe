"use client";

import { PageLoader, redirectTo } from "@/ui/page-loader";

import { fetchDashboardDataAction } from "../actions";
import { SettingsClient } from "./settings-client";

export default function SettingsPage() {
  return (
    <PageLoader
      fallback={null}
      load={async () => {
        const result = await fetchDashboardDataAction();
        if (result.unauthenticated) return redirectTo("/login");
        return <SettingsClient isStaff={result.data?.userRole === "staff"} />;
      }}
    />
  );
}
