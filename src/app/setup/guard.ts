import type { ClinicSettings } from "@/modules/clinic/domain/clinic";
import { needsSetup } from "@/modules/clinic/domain/setup";

/** Oturum çerezi: kullanıcı kurulumu bu oturum için erteledi (değer = clinicId). */
export const SETUP_LATER_COOKIE = "tp_setup_later";

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  for (const part of document.cookie.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

/** /app açılışında kurulum sihirbazına yönlendirilmeli mi? */
export async function shouldRunSetup(
  settings: ClinicSettings,
  treatmentCount: number,
  clinicId: string
): Promise<boolean> {
  if (!needsSetup(settings, treatmentCount)) return false;
  return readCookie(SETUP_LATER_COOKIE) !== clinicId;
}

export async function clearSetupDeferral(): Promise<void> {
  if (typeof document === "undefined") return;
  document.cookie = `${SETUP_LATER_COOKIE}=; path=/; max-age=0`;
}
