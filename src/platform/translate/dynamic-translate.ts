import "server-only";

import type { UltimatePlanDTO } from "@/modules/share/domain/share";

export type SupportedLocale = "tr" | "en" | "ar" | "ru";

const VALID_LOCALES: readonly SupportedLocale[] = ["tr", "en", "ar", "ru"];
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 2500;
const MYMEMORY_CHUNK_LIMIT = 420;
const FETCH_TIMEOUT_MS = 4500;
const CONCURRENCY = 6;

const DEFAULT_SLOGAN_SUFFIX = " · Dijital Tedavi Planlama";
const TURKISH_CHAR_RE = /[ğüşöçıİĞÜŞÖÇ]/;
const ARABIC_CHAR_RE = /[\u0600-\u06FF]/;
const CYRILLIC_CHAR_RE = /[\u0400-\u04FF]/;

interface CacheEntry {
  value: string;
  expiresAt: number;
}

// Persist across Next.js HMR reloads in dev via globalThis
const globalForTranslate = globalThis as typeof globalThis & {
  __tpDynamicTranslateCache?: Map<string, CacheEntry>;
};

const translationCache: Map<string, CacheEntry> =
  globalForTranslate.__tpDynamicTranslateCache ??
  (globalForTranslate.__tpDynamicTranslateCache = new Map<string, CacheEntry>());

export function normalizeLocale(raw?: string | null): SupportedLocale | null {
  const s = (raw || "").trim().toLowerCase();
  if ((VALID_LOCALES as readonly string[]).includes(s)) {
    return s as SupportedLocale;
  }
  return null;
}

function getCached(key: string): string | null {
  const entry = translationCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    translationCache.delete(key);
    return null;
  }
  return entry.value;
}

function setCached(key: string, value: string): void {
  if (translationCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = translationCache.keys().next().value;
    if (oldestKey) translationCache.delete(oldestKey);
  }
  translationCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function detectSourceLocale(
  text: string,
  fallback: SupportedLocale
): SupportedLocale {
  if (ARABIC_CHAR_RE.test(text)) return "ar";
  if (CYRILLIC_CHAR_RE.test(text)) return "ru";
  if (TURKISH_CHAR_RE.test(text)) return "tr";
  return fallback;
}

function shouldSkipText(raw?: string | null): boolean {
  const t = (raw || "").trim();
  if (!t) return true;
  if (t.length < 2) return true;
  if (t === "—" || t === "-") return true;
  // Pure numbers, currencies, percentages, dates, phone numbers
  if (/^[\d\s.,+%$€₺\-/:()★*#]+$/.test(t)) return true;
  // URLs or emails
  if (/^(https?:\/\/|www\.|[^\s@]+@[^\s@]+\.[^\s@]+$)/i.test(t)) return true;
  // Default auto-generated slogan handled by localizeClinicSlogan
  if (t.endsWith(DEFAULT_SLOGAN_SUFFIX)) return true;
  // Default Turkish visit/phase labels handled by localizeVisitLabel
  if (/^\d+\.\s*(seans|ziyaret|aşama|asama|faz)$/i.test(t)) return true;
  return false;
}

function splitLongLine(line: string, maxLen: number): string[] {
  if (line.length <= maxLen) return [line];
  const sentences = line.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const s of sentences) {
    if (!current) {
      if (s.length <= maxLen) {
        current = s;
      } else {
        // Hard-wrap very long sentence on whitespace
        const words = s.split(/\s+/);
        let buf = "";
        for (const w of words) {
          if (buf && buf.length + 1 + w.length > maxLen) {
            chunks.push(buf);
            buf = w;
          } else {
            buf = buf ? `${buf} ${w}` : w;
          }
        }
        if (buf) current = buf;
      }
    } else if (current.length + 1 + s.length <= maxLen) {
      current = `${current} ${s}`;
    } else {
      chunks.push(current);
      current = s;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

async function translateChunkMyMemory(
  chunk: string,
  sourceLocale: SupportedLocale,
  targetLocale: SupportedLocale
): Promise<string> {
  const email = process.env.MYMEMORY_EMAIL?.trim();
  const params = new URLSearchParams({
    q: chunk,
    langpair: `${sourceLocale}|${targetLocale}`,
  });
  if (email) params.set("de", email);

  const res = await fetch(
    `https://api.mymemory.translated.net/get?${params.toString()}`,
    {
      method: "GET",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    }
  );
  if (!res.ok) return chunk;
  const json = (await res.json()) as {
    responseStatus?: number;
    responseData?: { translatedText?: string };
  };
  if (json.responseStatus && json.responseStatus !== 200) return chunk;
  const translated = json.responseData?.translatedText?.trim();
  if (!translated) return chunk;
  // Guard against MyMemory error banners returned as translatedText
  if (/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated)) return chunk;
  return decodeHtmlEntities(translated);
}

async function translateWithMyMemory(
  text: string,
  sourceLocale: SupportedLocale,
  targetLocale: SupportedLocale
): Promise<string> {
  const lines = text.split("\n");
  const translatedLines = await Promise.all(
    lines.map(async (line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      const chunks = splitLongLine(trimmed, MYMEMORY_CHUNK_LIMIT);
      const out: string[] = [];
      for (const ch of chunks) {
        try {
          out.push(await translateChunkMyMemory(ch, sourceLocale, targetLocale));
        } catch {
          out.push(ch);
        }
      }
      return out.join(" ");
    })
  );
  return translatedLines.join("\n");
}

async function translateBatchWithGemini(
  texts: string[],
  targetLocale: SupportedLocale
): Promise<string[] | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || texts.length === 0) return null;

  const langNames: Record<SupportedLocale, string> = {
    tr: "Turkish",
    en: "English",
    ar: "Arabic",
    ru: "Russian",
  };

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text:
                    `You are a professional medical/dental translator. Translate every string in the following JSON array into natural, polite, patient-facing ${langNames[targetLocale]}. ` +
                    `Preserve line breaks (\\n), placeholders like [Klinik/Hekim Adı], and brand/proper names. ` +
                    `If a string is already in ${langNames[targetLocale]}, return it unchanged. ` +
                    `Return ONLY a valid JSON array of strings of the exact same length.\n\n` +
                    JSON.stringify(texts),
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
          },
        }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== texts.length) return null;
    return parsed.map((v, i) =>
      typeof v === "string" && v.trim() ? v : (texts[i] ?? "")
    );
  } catch {
    return null;
  }
}

async function translateUniqueTexts(
  uniqueTexts: string[],
  sourceFallback: SupportedLocale,
  targetLocale: SupportedLocale
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const toTranslate: Array<{ text: string; src: SupportedLocale; cacheKey: string }> = [];

  for (const text of uniqueTexts) {
    if (shouldSkipText(text)) {
      result.set(text, text);
      continue;
    }
    const src = detectSourceLocale(text, sourceFallback);
    if (src === targetLocale) {
      result.set(text, text);
      continue;
    }
    const cacheKey = `${src}:${targetLocale}:${text}`;
    const hit = getCached(cacheKey);
    if (hit !== null) {
      result.set(text, hit);
      continue;
    }
    toTranslate.push({ text, src, cacheKey });
  }

  if (toTranslate.length === 0) return result;

  // 1. Optional Gemini batch translation when GEMINI_API_KEY is configured
  const geminiBatch = await translateBatchWithGemini(
    toTranslate.map((item) => item.text),
    targetLocale
  );
  if (geminiBatch) {
    toTranslate.forEach((item, idx) => {
      const translated = geminiBatch[idx] || item.text;
      result.set(item.text, translated);
      if (translated !== item.text) {
        setCached(item.cacheKey, translated);
      }
    });
    return result;
  }

  // 2. Zero-config fallback: MyMemory public translation API with bounded concurrency
  let cursor = 0;
  const workers = Array.from(
    { length: Math.min(CONCURRENCY, toTranslate.length) },
    async () => {
      while (cursor < toTranslate.length) {
        const idx = cursor++;
        const item = toTranslate[idx];
        if (!item) break;
        const translated = await translateWithMyMemory(
          item.text,
          item.src,
          targetLocale
        );
        result.set(item.text, translated);
        if (translated !== item.text) {
          setCached(item.cacheKey, translated);
        }
      }
    }
  );
  await Promise.all(workers);

  return result;
}

type Setter = (translated: string) => void;

class TextCollector {
  private entries: Array<{ original: string; set: Setter }> = [];

  add(value: string | undefined | null, set: Setter): void {
    if (typeof value !== "string") return;
    const trimmed = value.trim();
    if (!trimmed || shouldSkipText(trimmed)) return;
    this.entries.push({ original: value, set });
  }

  async translateAll(
    sourceFallback: SupportedLocale,
    targetLocale: SupportedLocale
  ): Promise<void> {
    if (this.entries.length === 0) return;
    const unique = Array.from(new Set(this.entries.map((e) => e.original)));
    const map = await translateUniqueTexts(unique, sourceFallback, targetLocale);
    for (const entry of this.entries) {
      const next = map.get(entry.original);
      if (next && next !== entry.original) {
        entry.set(next);
      }
    }
  }
}

function collectDoctorFields(
  collector: TextCollector,
  doc:
    | {
        title?: string;
        subtitle?: string;
        bio?: string;
        stats?: Array<{ value?: string; label?: string }>;
      }
    | undefined
    | null
): void {
  if (!doc) return;
  collector.add(doc.title, (v) => {
    doc.title = v;
  });
  collector.add(doc.subtitle, (v) => {
    doc.subtitle = v;
  });
  collector.add(doc.bio, (v) => {
    doc.bio = v;
  });
  if (Array.isArray(doc.stats)) {
    doc.stats.forEach((st) => {
      collector.add(st.label, (v) => {
        st.label = v;
      });
      collector.add(st.value, (v) => {
        st.value = v;
      });
    });
  }
}

/**
 * Translates all clinic/clinician free-text fields in an UltimatePlanDTO into
 * the patient's selected locale (leaving proper names, contact links, and
 * numbers intact). Safe to call on every request thanks to in-memory caching.
 */
export async function translateUltimatePlanDTO(
  dto: UltimatePlanDTO,
  targetLocale: SupportedLocale
): Promise<UltimatePlanDTO> {
  const sourceFallback = normalizeLocale(dto?.clinic?.locale) ?? "tr";
  const cloned: UltimatePlanDTO = structuredClone(dto);
  const collector = new TextCollector();

  const plan = cloned.plan;
  if (plan) {
    collector.add(plan.title, (v) => {
      plan.title = v;
    });
    collector.add(plan.welcome_letter, (v) => {
      plan.welcome_letter = v;
    });
    if (Array.isArray(plan.diagnoses)) {
      plan.diagnoses.forEach((d, i) => {
        collector.add(d, (v) => {
          plan.diagnoses[i] = v;
        });
      });
    }
    if (plan.situation) {
      if (Array.isArray(plan.situation.general_diagnoses)) {
        plan.situation.general_diagnoses.forEach((d, i) => {
          collector.add(d, (v) => {
            plan.situation.general_diagnoses[i] = v;
          });
        });
      }
      if (Array.isArray(plan.situation.tooth_findings)) {
        plan.situation.tooth_findings.forEach((tf) => {
          collector.add(tf.note, (v) => {
            tf.note = v;
          });
        });
      }
      collectDoctorFields(collector, plan.situation.doctor);
      if (Array.isArray(plan.situation.doctors)) {
        plan.situation.doctors.forEach((d) => collectDoctorFields(collector, d));
      }
    }
    if (Array.isArray(plan.visits)) {
      plan.visits.forEach((visit) => {
        collector.add(visit.title, (v) => {
          visit.title = v;
        });
        collector.add(visit.phase_label, (v) => {
          visit.phase_label = v;
        });
        collector.add(visit.healing_note, (v) => {
          visit.healing_note = v;
        });
        if (Array.isArray(visit.items)) {
          visit.items.forEach((it) => {
            collector.add(it.treatment_name, (v) => {
              it.treatment_name = v;
            });
            collector.add(it.description, (v) => {
              it.description = v;
            });
          });
        }
      });
    }
    if (Array.isArray(plan.items)) {
      plan.items.forEach((it) => {
        collector.add(it.treatment_name, (v) => {
          it.treatment_name = v;
        });
        collector.add(it.description, (v) => {
          it.description = v;
        });
      });
    }
    if (Array.isArray(plan.discounts)) {
      plan.discounts.forEach((d) => {
        collector.add(d.label, (v) => {
          d.label = v;
        });
      });
    }
  }

  const clinic = cloned.clinic;
  if (clinic) {
    collector.add(clinic.slogan, (v) => {
      clinic.slogan = v;
    });
    collector.add(clinic.welcome_body, (v) => {
      clinic.welcome_body = v;
    });
    collector.add(clinic.about_text, (v) => {
      clinic.about_text = v;
    });
    collector.add(clinic.intro, (v) => {
      clinic.intro = v;
    });
    collector.add(clinic.legal, (v) => {
      clinic.legal = v;
    });
    collector.add(clinic.hours, (v) => {
      clinic.hours = v;
    });
    collector.add(clinic.signer_title, (v) => {
      clinic.signer_title = v;
    });
    if (Array.isArray(clinic.highlights)) {
      clinic.highlights.forEach((h) => {
        collector.add(h.label, (v) => {
          h.label = v;
        });
        collector.add(h.value, (v) => {
          h.value = v;
        });
      });
    }
    collectDoctorFields(collector, clinic.doctor);
    if (Array.isArray(clinic.team)) {
      clinic.team.forEach((d) => collectDoctorFields(collector, d));
    }
    if (clinic.lab) {
      collector.add(clinic.lab.title, (v) => {
        clinic.lab.title = v;
      });
      collector.add(clinic.lab.text, (v) => {
        clinic.lab.text = v;
      });
      if (Array.isArray(clinic.lab.stats)) {
        clinic.lab.stats.forEach((st) => {
          collector.add(st.label, (v) => {
            st.label = v;
          });
          collector.add(st.value, (v) => {
            st.value = v;
          });
        });
      }
    }
    if (clinic.awards) {
      collector.add(clinic.awards.text, (v) => {
        clinic.awards.text = v;
      });
    }
    if (clinic.hotel) {
      collector.add(clinic.hotel.text, (v) => {
        clinic.hotel.text = v;
      });
    }
    if (Array.isArray(clinic.reviews)) {
      clinic.reviews.forEach((rev) => {
        collector.add(rev.text, (v) => {
          rev.text = v;
        });
      });
    }
    if (Array.isArray(clinic.before_after)) {
      clinic.before_after.forEach((ba) => {
        collector.add(ba.title, (v) => {
          ba.title = v;
        });
        collector.add(ba.tag, (v) => {
          ba.tag = v;
        });
        collector.add(ba.description, (v) => {
          ba.description = v;
        });
      });
    }
  }

  if (Array.isArray(cloned.before_after)) {
    cloned.before_after.forEach((ba) => {
      collector.add(ba.title, (v) => {
        ba.title = v;
      });
      collector.add(ba.tag, (v) => {
        ba.tag = v;
      });
      collector.add(ba.description, (v) => {
        ba.description = v;
      });
    });
  }

  await collector.translateAll(sourceFallback, targetLocale);
  return cloned;
}

/**
 * Translates dynamic free-text fields for the authenticated clinic PDF route
 * (`/api/plans/[id]/pdf`) where plan and clinic settings are fetched separately.
 */
export async function translatePlanAndClinicForPdf(
  rawPlan: Record<string, unknown>,
  rawClinic: Record<string, unknown> | null,
  targetLocale: SupportedLocale
): Promise<{
  plan: Record<string, unknown>;
  clinicSettings: Record<string, unknown> | null;
}> {
  const plan = structuredClone(rawPlan) as Record<string, any>;
  const clinic = rawClinic ? (structuredClone(rawClinic) as Record<string, any>) : null;
  const sourceFallback = normalizeLocale(clinic?.locale) ?? "tr";
  const collector = new TextCollector();

  collector.add(plan.title, (v) => {
    plan.title = v;
  });
  collector.add(plan.welcome_letter, (v) => {
    plan.welcome_letter = v;
  });
  if (Array.isArray(plan.diagnoses)) {
    plan.diagnoses.forEach((d: string, i: number) => {
      collector.add(d, (v) => {
        plan.diagnoses[i] = v;
      });
    });
  }
  if (plan.situation) {
    const sit = plan.situation;
    if (Array.isArray(sit.general_diagnoses)) {
      sit.general_diagnoses.forEach((d: string, i: number) => {
        collector.add(d, (v) => {
          sit.general_diagnoses[i] = v;
        });
      });
    }
    if (Array.isArray(sit.generalDiagnoses)) {
      sit.generalDiagnoses.forEach((d: string, i: number) => {
        collector.add(d, (v) => {
          sit.generalDiagnoses[i] = v;
        });
      });
    }
    const findings = sit.tooth_findings || sit.toothFindings;
    if (Array.isArray(findings)) {
      findings.forEach((tf: any) => {
        collector.add(tf.note, (v) => {
          tf.note = v;
        });
      });
    }
    collectDoctorFields(collector, sit.doctor);
    if (Array.isArray(sit.doctors)) {
      sit.doctors.forEach((d: any) => collectDoctorFields(collector, d));
    }
  }
  if (Array.isArray(plan.visits)) {
    plan.visits.forEach((visit: any) => {
      collector.add(visit.title, (v) => {
        visit.title = v;
      });
      collector.add(visit.phase_label, (v) => {
        visit.phase_label = v;
      });
      collector.add(visit.phaseLabel, (v) => {
        visit.phaseLabel = v;
      });
      collector.add(visit.healing_note, (v) => {
        visit.healing_note = v;
      });
      collector.add(visit.healingNote, (v) => {
        visit.healingNote = v;
      });
    });
  }
  if (Array.isArray(plan.items)) {
    plan.items.forEach((it: any) => {
      collector.add(it.treatment_name, (v) => {
        it.treatment_name = v;
      });
      collector.add(it.name, (v) => {
        it.name = v;
      });
      collector.add(it.description, (v) => {
        it.description = v;
      });
    });
  }
  if (Array.isArray(plan.discounts)) {
    plan.discounts.forEach((d: any) => {
      collector.add(d.label, (v) => {
        d.label = v;
      });
    });
  }

  if (clinic) {
    collector.add(clinic.slogan, (v) => {
      clinic.slogan = v;
    });
    collector.add(clinic.welcome_body, (v) => {
      clinic.welcome_body = v;
    });
    collector.add(clinic.welcomeBody, (v) => {
      clinic.welcomeBody = v;
    });
    collector.add(clinic.about_text, (v) => {
      clinic.about_text = v;
    });
    collector.add(clinic.aboutText, (v) => {
      clinic.aboutText = v;
    });
    collector.add(clinic.intro, (v) => {
      clinic.intro = v;
    });
    collector.add(clinic.legal, (v) => {
      clinic.legal = v;
    });
    collector.add(clinic.hours, (v) => {
      clinic.hours = v;
    });
    collector.add(clinic.signer_title, (v) => {
      clinic.signer_title = v;
    });
    collector.add(clinic.signerTitle, (v) => {
      clinic.signerTitle = v;
    });
    if (Array.isArray(clinic.highlights)) {
      clinic.highlights.forEach((h: any) => {
        collector.add(h.label, (v) => {
          h.label = v;
        });
        collector.add(h.value, (v) => {
          h.value = v;
        });
      });
    }
    collectDoctorFields(collector, clinic.doctor);
    if (Array.isArray(clinic.team)) {
      clinic.team.forEach((d: any) => collectDoctorFields(collector, d));
    }
    if (clinic.lab) {
      collector.add(clinic.lab.title, (v) => {
        clinic.lab.title = v;
      });
      collector.add(clinic.lab.text, (v) => {
        clinic.lab.text = v;
      });
      if (Array.isArray(clinic.lab.stats)) {
        clinic.lab.stats.forEach((st: any) => {
          collector.add(st.label, (v) => {
            st.label = v;
          });
          collector.add(st.value, (v) => {
            st.value = v;
          });
        });
      }
    }
    if (clinic.awards) {
      collector.add(clinic.awards.text, (v) => {
        clinic.awards.text = v;
      });
    }
    if (clinic.hotel) {
      collector.add(clinic.hotel.text, (v) => {
        clinic.hotel.text = v;
      });
    }
  }

  await collector.translateAll(sourceFallback, targetLocale);
  return { plan, clinicSettings: clinic };
}
