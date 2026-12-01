import type { PdfDoctorItem, StatItem } from "./types";

export interface RawDoctorInput {
  name?: string | null;
  title?: string | null;
  subtitle?: string | null;
  bio?: string | null;
  photo_key?: string | null;
  photoKey?: string | null;
  photoUrl?: string | null;
  stats?: Array<{
    value?: string | null;
    label?: string | null;
    description?: string | null;
  }> | null;
}

function cleanStats(
  stats?: RawDoctorInput["stats"]
): StatItem[] | undefined {
  if (!Array.isArray(stats) || stats.length === 0) return undefined;
  const cleaned: StatItem[] = [];
  for (const st of stats) {
    const value = String(st?.value ?? "").trim();
    const label = String(st?.label ?? "").trim();
    if (value || label) {
      cleaned.push({
        value,
        label,
        ...(st?.description ? { description: String(st.description).trim() } : {}),
      });
    }
  }
  return cleaned.length > 0 ? cleaned : undefined;
}

function normalizeNameKey(name?: string | null): string {
  return String(name ?? "")
    .trim()
    .toLocaleLowerCase("tr-TR");
}

/**
 * Resolves the doctors assigned to a plan and enriches each doctor with the
 * latest profile fields saved in the clinic's doctor directory (team / doctor).
 */
export function resolvePdfDoctors(params: {
  planDoctors?: RawDoctorInput[] | null;
  planDoctor?: RawDoctorInput | null;
  clinicTeam?: RawDoctorInput[] | null;
  clinicDoctor?: RawDoctorInput | null;
  resolveMediaUrl: (key?: string | null) => string | null;
}): PdfDoctorItem[] {
  const { planDoctors, planDoctor, clinicTeam, clinicDoctor, resolveMediaUrl } =
    params;

  // Build latest profile lookup from clinic team + primary clinic doctor
  const profileByName = new Map<string, RawDoctorInput>();
  if (clinicDoctor?.name?.trim()) {
    profileByName.set(normalizeNameKey(clinicDoctor.name), clinicDoctor);
  }
  if (Array.isArray(clinicTeam)) {
    for (const member of clinicTeam) {
      if (member?.name?.trim()) {
        profileByName.set(normalizeNameKey(member.name), member);
      }
    }
  }

  // Determine which doctors are selected for this plan
  let selected: RawDoctorInput[] = [];
  if (Array.isArray(planDoctors)) {
    selected = planDoctors.filter((d) => Boolean(d?.name?.trim()));
  }
  if (selected.length === 0 && planDoctor?.name?.trim()) {
    selected = [planDoctor];
  }
  if (selected.length === 0 && clinicDoctor?.name?.trim()) {
    selected = [clinicDoctor];
  }
  if (selected.length === 0 && Array.isArray(clinicTeam)) {
    const firstValid = clinicTeam.find((d) => Boolean(d?.name?.trim()));
    if (firstValid) selected = [firstValid];
  }

  const seen = new Set<string>();
  const resolved: PdfDoctorItem[] = [];

  for (const snap of selected) {
    const key = normalizeNameKey(snap.name);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const profile = profileByName.get(key);

    const name = (profile?.name?.trim() || snap.name?.trim() || "");
    const title = profile?.title?.trim() || snap.title?.trim() || undefined;
    const subtitle =
      profile?.subtitle?.trim() || snap.subtitle?.trim() || undefined;
    const bio = profile?.bio?.trim() || snap.bio?.trim() || undefined;

    const photoKey =
      profile?.photo_key?.trim() ||
      profile?.photoKey?.trim() ||
      snap.photo_key?.trim() ||
      snap.photoKey?.trim() ||
      null;

    const photoUrl =
      profile?.photoUrl ||
      snap.photoUrl ||
      resolveMediaUrl(photoKey) ||
      null;

    const stats = cleanStats(profile?.stats) ?? cleanStats(snap.stats);

    resolved.push({
      name,
      title,
      subtitle,
      bio,
      photoUrl,
      stats,
    });
  }

  return resolved;
}
