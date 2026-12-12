import { PatientPage } from "./patient-page";

// Static export: one placeholder page; the Go server serves it for any token
// and the client reads the real token from the URL.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ token: "_" }];
}

export default function Page() {
  return <PatientPage />;
}
