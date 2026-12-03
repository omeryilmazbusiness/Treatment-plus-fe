import "server-only";

import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

function findChromeExecutable(): string | null {
  const candidates = [
    process.env.CHROME_BIN,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    // Windows
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    // Linux
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    // macOS
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  ].filter((p): p is string => Boolean(p && p.trim()));

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

/**
 * HTML içeriğini yerel headless Chromium/Chrome/Edge ile gerçek binary PDF'e çevirir.
 * Tarayıcı bulunamazsa veya hata oluşursa null döner (çağıran taraf fallback yapabilir).
 */
export async function renderHtmlToPdfBuffer(html: string): Promise<Buffer | null> {
  const chromePath = findChromeExecutable();
  if (!chromePath) return null;

  const jobId = randomUUID();
  const tmpDir = os.tmpdir();
  const htmlPath = path.join(tmpDir, `tp-pdf-${jobId}.html`);
  const pdfPath = path.join(tmpDir, `tp-pdf-${jobId}.pdf`);

  try {
    await writeFile(htmlPath, html, "utf8");
    const fileUrl = pathToFileURL(htmlPath).toString();

    await execFileAsync(
      chromePath,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--disable-extensions",
        "--run-all-compositor-stages-before-draw",
        "--virtual-time-budget=8000",
        "--no-pdf-header-footer",
        `--print-to-pdf=${pdfPath}`,
        fileUrl,
      ],
      { timeout: 30000, windowsHide: true }
    );

    if (!existsSync(pdfPath)) return null;
    const buf = await readFile(pdfPath);
    return buf.length > 0 ? buf : null;
  } catch (err) {
    console.error("renderHtmlToPdfBuffer failed:", err);
    return null;
  } finally {
    await Promise.all([
      rm(htmlPath, { force: true }).catch(() => {}),
      rm(pdfPath, { force: true }).catch(() => {}),
    ]);
  }
}

/**
 * HTML içindeki /api/media/<key> görsellerini backend'den yetkili olarak çekip
 * data: URI olarak gömer; böylece headless PDF motoru tüm görselleri eksiksiz çizer.
 */
export async function inlineMediaUrls(
  html: string,
  backendUrl: string,
  authHeaders: Record<string, string>
): Promise<string> {
  const regex = /\/api\/media\/([^"'()\s<>]+)/g;
  const matches = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = regex.exec(html)) !== null) {
    if (m[1]) matches.add(m[1]);
  }
  if (matches.size === 0) return html;

  const replacements = new Map<string, string>();
  await Promise.all(
    Array.from(matches).map(async (key) => {
      try {
        const res = await fetch(`${backendUrl}/v1/media/${key}`, {
          headers: authHeaders,
        });
        if (!res.ok) return;
        const ct = res.headers.get("content-type") || "image/jpeg";
        const arr = Buffer.from(await res.arrayBuffer());
        replacements.set(`/api/media/${key}`, `data:${ct};base64,${arr.toString("base64")}`);
      } catch {
        // ignore single missing asset
      }
    })
  );

  let out = html;
  for (const [orig, dataUri] of replacements.entries()) {
    out = out.split(orig).join(dataUri);
  }
  return out;
}
