import { Suspense } from "react";
import { AuthSliderCard } from "@/ui/auth/auth-slider-card";

export default function RegisterPage() {
  const googleClientId =
    process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  return (
    <Suspense fallback={null}>
      <AuthSliderCard initialMode="register" googleClientId={googleClientId} />
    </Suspense>
  );
}
