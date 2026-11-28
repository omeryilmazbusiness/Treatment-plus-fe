/**
 * Hekim adını gösterim için normalize eder.
 * Unvan (Dr./Dt./Prof. vb.) otomatik eklenmez — kullanıcı yazdıysa korunur.
 */
export function doctorDisplayName(name: string | undefined | null): string {
  return (name ?? "").trim().replace(/\s+/g, " ");
}
