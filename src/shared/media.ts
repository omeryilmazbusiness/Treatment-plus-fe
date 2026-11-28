/** Backend `media.domain.MaxBytes` ile aynı (5 MB). */
export const MEDIA_MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Görsel yüklemeden önce istemci doğrulaması. Hata metni veya null. */
export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.has(file.type)) {
    return "Yalnızca JPEG, PNG veya WEBP yükleyebilirsiniz.";
  }
  if (file.size > MEDIA_MAX_BYTES) {
    return `Dosya çok büyük (${formatBytes(file.size)}). En fazla ${formatBytes(MEDIA_MAX_BYTES)} yükleyebilirsiniz. Lütfen daha küçük bir görsel seçin.`;
  }
  return null;
}

export function isBodySizeLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /body exceeded|body size limit|1 MB limit/i.test(msg);
}
