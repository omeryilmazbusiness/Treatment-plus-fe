import type { Metadata } from "next";
import { ClassicPdfShowcase } from "./classic-pdf-showcase";

export const metadata: Metadata = {
  title: "Örnek Tedavi Planı · Klasik PDF",
  description:
    "Treatment+ ile hazırlanan klasik tedavi planı örneği: kliniğinizin logosuyla hastaya verilen çok sayfalı PDF kitapçığı.",
  alternates: { canonical: "/ornekler/classic" },
};

export default function ClassicShowcasePage() {
  return <ClassicPdfShowcase />;
}
