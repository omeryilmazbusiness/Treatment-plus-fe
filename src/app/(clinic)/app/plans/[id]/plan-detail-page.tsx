"use client";

import { usePathname } from "next/navigation";

import { PageLoader, pageNotFound, redirectTo, segmentAfter } from "@/ui/page-loader";

import { fetchPlanDetailAction } from "../actions";
import { ClassicPlanClient } from "./classic-plan-client";

export function PlanDetailPage() {
  const id = segmentAfter(usePathname(), "/app/plans/");
  return (
    <PageLoader
      loadKey={id}
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-ink-soft">
          Plan ayrıntıları yükleniyor...
        </div>
      }
      load={async () => {
        if (!id || id === "_") return pageNotFound();
        const result = await fetchPlanDetailAction(id);
        if (result.unauthenticated) return redirectTo("/login");
        if (!result.success || !result.data) return pageNotFound();
        return (
          <ClassicPlanClient
            key={`${result.data.workspaceId}-${result.data.plan.id}`}
            workspaceId={result.data.workspaceId}
            initialPlan={result.data.plan}
            patients={result.data.patients}
            diagnosesCatalog={result.data.diagnoses}
            treatmentsCatalog={result.data.treatments}
            priceLists={result.data.priceLists}
            clinicSettings={result.data.clinicSettings}
            allowsWebPresentation={result.data.allowsWebPresentation}
          />
        );
      }}
    />
  );
}
