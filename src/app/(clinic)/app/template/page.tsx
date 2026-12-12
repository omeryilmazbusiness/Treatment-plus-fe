"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function TemplatePage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/app/clinic?tab=template");
  }, [router]);
  return null;
}
