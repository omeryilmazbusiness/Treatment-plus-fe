import { VizPage } from "./viz-page";

// Static export: one placeholder page; the Go server serves it for any token.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ token: "_" }];
}

export default function Page() {
  return <VizPage />;
}
