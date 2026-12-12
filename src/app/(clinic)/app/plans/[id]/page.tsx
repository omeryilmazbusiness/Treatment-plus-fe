import { PlanDetailPage } from "./plan-detail-page";

// Static export: one placeholder page; the Go server serves it for any id and
// the client reads the real id from the URL.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ id: "_" }];
}

export default function Page() {
  return <PlanDetailPage />;
}
