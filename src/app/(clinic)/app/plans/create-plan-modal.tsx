"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Loader2,
  Search,
  UserPlus,
  X,
} from "lucide-react";

import type { ClinicDoctor } from "@/modules/clinic/domain/clinic";
import type { Patient } from "@/modules/plan/domain/plan";
import { CountrySelect } from "@/ui/country-select";
import { createPatientAction, createPlanAction } from "./actions";

type Props = {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  patients: Patient[];
  doctors?: ClinicDoctor[];
  onPatientCreated?: (patient: Patient) => void;
  currency?: "TRY" | "EUR" | "USD";
  initialPatientId?: string;
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0];
  const last = parts[parts.length - 1];
  if (!first) return "H";
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return (first.charAt(0) + last.charAt(0)).toUpperCase();
}

function getMediaUrl(key?: string | null): string | null {
  if (!key || !key.trim()) return null;
  const trimmed = key.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  const cleanKey = trimmed.replace(/\\/g, "/").replace(/^\/+/, "");
  return `/api/media/${cleanKey}`;
}

export function CreatePlanModal({
  open,
  onClose,
  workspaceId,
  patients,
  doctors = [],
  onPatientCreated,
  currency,
  initialPatientId,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const [isCreatingPatient, setIsCreatingPatient] = useState(
    patients.length === 0
  );
  const [patientPickerOpen, setPatientPickerOpen] = useState(false);
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const patientPickerRef = useRef<HTMLDivElement>(null);
  const [selectedPatientId, setSelectedPatientId] = useState(
    initialPatientId || patients[0]?.id || ""
  );
  const [selectedDoctorIndices, setSelectedDoctorIndices] = useState<number[]>(
    doctors.length > 0 ? [0] : []
  );
  const [newPatientName, setNewPatientName] = useState("");
  const [newPatientContact, setNewPatientContact] = useState("");
  const [newPatientCountry, setNewPatientCountry] = useState("");
  const [planTitle, setPlanTitle] = useState("");
  const [patientSearch, setPatientSearch] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setPlanTitle("");
    setPatientSearch("");
    setNewPatientName("");
    setNewPatientContact("");
    setNewPatientCountry("");
    setPatientPickerOpen(false);
    const nextId = initialPatientId || patients[0]?.id || "";
    setSelectedPatientId(nextId);
    setIsCreatingPatient(patients.length === 0 || !nextId);
    setSelectedDoctorIndices(doctors.length > 0 ? [0] : []);
  }, [open, initialPatientId, patients, doctors.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (patientPickerOpen) {
          setPatientPickerOpen(false);
          setPatientSearch("");
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, patientPickerOpen]);

  useEffect(() => {
    if (!patientPickerOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        patientPickerRef.current &&
        !patientPickerRef.current.contains(e.target as Node)
      ) {
        setPatientPickerOpen(false);
        setPatientSearch("");
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [patientPickerOpen]);

  const filteredPatients = useMemo(() => {
    if (!patientSearch.trim()) return patients;
    const q = patientSearch.toLowerCase().trim();
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.contact && p.contact.toLowerCase().includes(q))
    );
  }, [patients, patientSearch]);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) ?? null,
    [patients, selectedPatientId]
  );

  const selectedDoctors = useMemo(
    () =>
      selectedDoctorIndices
        .filter((idx) => idx >= 0 && idx < doctors.length)
        .map((idx) => doctors[idx]!),
    [doctors, selectedDoctorIndices]
  );

  const toggleDoctor = (idx: number) => {
    setSelectedDoctorIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const patientReady = isCreatingPatient
    ? newPatientName.trim().length > 1
    : Boolean(selectedPatientId);
  const titleReady = planTitle.trim().length > 0;
  const canSubmit = patientReady && titleReady && !isPending;

  const handleCreate = () => {
    setError("");
    if (!patientReady) {
      setError(isCreatingPatient ? "Hasta adını yazın." : "Bir hasta seçin.");
      return;
    }
    if (!titleReady) {
      setError("Plan başlığı gerekli.");
      return;
    }

    startTransition(async () => {
      let patientId = selectedPatientId;

      if (isCreatingPatient) {
        const patRes = await createPatientAction(
          newPatientName.trim(),
          newPatientContact.trim(),
          workspaceId,
          newPatientCountry.trim()
        );
        if (!patRes.success || !patRes.data) {
          setError(patRes.error || "Hasta eklenemedi.");
          return;
        }
        patientId = patRes.data.id;
        onPatientCreated?.(patRes.data);
      }

      if (!patientId) {
        setError("Hasta seçimi eksik.");
        return;
      }

      const planRes = await createPlanAction(
        patientId,
        planTitle.trim(),
        [],
        workspaceId,
        currency,
        selectedDoctors
      );

      if (!planRes.success || !planRes.data) {
        setError(planRes.error || "Plan oluşturulamadı.");
        return;
      }

      onClose();
      router.push(`/app/plans/${planRes.data.id}`);
    });
  };

  if (!open) return null;

  return (
    <div className="tp-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4 backdrop-blur-sm">
      <button
        type="button"
        aria-label="Kapat"
        className="absolute inset-0"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-plan-title"
        className="tp-modal-enter relative z-10 flex max-h-[min(90dvh,640px)] w-full max-w-[460px] flex-col rounded-[1.75rem] bg-white shadow-[0_24px_70px_-20px_rgba(11,31,77,0.3)] ring-1 ring-slate-900/[0.06]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between px-6 pt-6 pb-2">
          <h3
            id="create-plan-title"
            className="text-lg font-bold tracking-tight text-[#0b1f4d]"
          >
            Yeni Plan
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Kapat"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Body */}
        <div
          className={`min-h-0 flex-1 space-y-5 px-6 py-4 [scrollbar-width:thin] ${
            patientPickerOpen || countryPickerOpen ? "overflow-visible" : "overflow-y-auto"
          }`}
        >
          {error ? (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-600">
              {error}
            </p>
          ) : null}

          {/* 1. Hasta */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-500">Hasta</label>
              {patients.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingPatient((prev) => !prev);
                    setPatientPickerOpen(false);
                    setPatientSearch("");
                    setError("");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0b1f4d] transition hover:opacity-75"
                >
                  {isCreatingPatient ? (
                    "Kayıtlı hastadan seç"
                  ) : (
                    <>
                      <UserPlus className="size-3.5" />
                      Yeni hasta
                    </>
                  )}
                </button>
              ) : null}
            </div>

            {!isCreatingPatient && patients.length > 0 ? (
              <div ref={patientPickerRef} className="relative">
                <button
                  type="button"
                  aria-expanded={patientPickerOpen}
                  aria-haspopup="listbox"
                  onClick={() =>
                    setPatientPickerOpen((prev) => {
                      if (prev) setPatientSearch("");
                      return !prev;
                    })
                  }
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition ${
                    patientPickerOpen
                      ? "bg-white ring-2 ring-[#0b1f4d]/20"
                      : "bg-slate-50 ring-1 ring-slate-900/[0.06] hover:bg-slate-100/70"
                  }`}
                >
                  {selectedPatient ? (
                    <>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0b1f4d] text-[11px] font-bold text-white">
                        {getInitials(selectedPatient.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-[#0b1f4d]">
                          {selectedPatient.name}
                        </span>
                        {(selectedPatient.contact || selectedPatient.country) ? (
                          <span className="block truncate text-xs text-slate-400">
                            {[selectedPatient.contact, selectedPatient.country].filter(Boolean).join(" · ")}
                          </span>
                        ) : null}
                      </span>
                    </>
                  ) : (
                    <span className="flex-1 text-sm text-slate-400">
                      Hasta seçin…
                    </span>
                  )}
                  <ChevronDown
                    className={`size-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      patientPickerOpen ? "rotate-180 text-[#0b1f4d]" : ""
                    }`}
                  />
                </button>

                {patientPickerOpen ? (
                  <div
                    role="listbox"
                    className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_-12px_rgba(11,31,77,0.24)] ring-1 ring-slate-200"
                  >
                    <div className="relative border-b border-slate-100 bg-slate-50/60 px-3 py-2.5">
                      <Search className="pointer-events-none absolute left-4 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="search"
                        autoFocus
                        value={patientSearch}
                        onChange={(e) => setPatientSearch(e.target.value)}
                        placeholder="Hasta ara…"
                        className="h-7 w-full bg-transparent pl-6 pr-2 text-xs text-[#0b1f4d] placeholder:text-slate-400 outline-hidden"
                      />
                    </div>
                    <div className="max-h-56 overflow-y-auto p-1.5 [scrollbar-width:thin]">
                      {filteredPatients.length === 0 ? (
                        <p className="py-5 text-center text-xs text-slate-400">
                          Sonuç bulunamadı
                        </p>
                      ) : (
                        filteredPatients.map((pat) => {
                          const active = pat.id === selectedPatientId;
                          return (
                            <button
                              key={pat.id}
                              type="button"
                              role="option"
                              aria-selected={active}
                              onClick={() => {
                                setSelectedPatientId(pat.id);
                                setPatientPickerOpen(false);
                                setPatientSearch("");
                                setError("");
                              }}
                              className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                                active
                                  ? "bg-[#0b1f4d]/[0.06] text-[#0b1f4d]"
                                  : "text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              <span
                                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                  active
                                    ? "bg-[#0b1f4d] text-white"
                                    : "bg-slate-200/70 text-[#0b1f4d]"
                                }`}
                              >
                                {getInitials(pat.name)}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-semibold">
                                  {pat.name}
                                </span>
                                {(pat.contact || pat.country) ? (
                                  <span className="block truncate text-[11px] text-slate-400">
                                    {[pat.contact, pat.country].filter(Boolean).join(" · ")}
                                  </span>
                                ) : null}
                              </span>
                              {active ? (
                                <Check className="size-3.5 shrink-0 text-[#0b1f4d]" strokeWidth={2.5} />
                              ) : null}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  autoFocus={isCreatingPatient || patients.length === 0}
                  value={newPatientName}
                  onChange={(e) => {
                    setNewPatientName(e.target.value);
                    setError("");
                  }}
                  placeholder="Ad Soyad"
                  className="h-11 w-full rounded-2xl bg-slate-50 px-3.5 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.06] transition focus:bg-white focus:ring-[#0b1f4d]/25"
                />
                <input
                  type="text"
                  value={newPatientContact}
                  onChange={(e) => setNewPatientContact(e.target.value)}
                  placeholder="Telefon"
                  className="h-11 w-full rounded-2xl bg-slate-50 px-3.5 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.06] transition focus:bg-white focus:ring-[#0b1f4d]/25"
                />
                <CountrySelect
                  value={newPatientCountry}
                  onChange={setNewPatientCountry}
                  placeholder="Ülke seçin"
                  variant="pill"
                  className="sm:col-span-2"
                  onOpenChange={setCountryPickerOpen}
                />
              </div>
            )}
          </div>

          {/* 2. Hekim */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-500">
                {doctors.length > 1 ? "Hekimler" : "Hekim"}
              </label>
              {doctors.length > 1 ? (
                <span className="text-[11px] font-medium text-slate-400">
                  {selectedDoctors.length > 0
                    ? `${selectedDoctors.length} seçili`
                    : "Birden fazla seçebilirsiniz"}
                </span>
              ) : null}
            </div>

            {doctors.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-400">
                Kayıtlı hekim bulunmuyor
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {doctors.map((doc, idx) => {
                  const active = selectedDoctorIndices.includes(idx);
                  const photoUrl = getMediaUrl(doc.photoKey);
                  return (
                    <button
                      key={`${doc.name}-${idx}`}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleDoctor(idx)}
                      className={`inline-flex max-w-full cursor-pointer items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-xs font-semibold transition ${
                        active
                          ? "bg-[#0b1f4d] text-white shadow-sm shadow-[#0b1f4d]/20"
                          : "bg-slate-50 text-slate-700 ring-1 ring-slate-900/[0.06] hover:bg-slate-100"
                      }`}
                    >
                      <span
                        className={`flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full text-[10px] font-bold ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.06]"
                        }`}
                      >
                        {photoUrl ? (
                          <img
                            src={photoUrl}
                            alt={doc.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          getInitials(doc.name)
                        )}
                      </span>
                      <span className="truncate">{doc.name}</span>
                      {active ? (
                        <Check className="size-3.5 shrink-0 text-white/90" strokeWidth={2.5} />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Plan Başlığı */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-500">
              Plan Başlığı
            </label>
            <input
              type="text"
              value={planTitle}
              onChange={(e) => {
                setPlanTitle(e.target.value);
                setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && canSubmit) {
                  e.preventDefault();
                  handleCreate();
                }
              }}
              placeholder="Plan başlığı"
              className="h-11 w-full rounded-2xl bg-slate-50 px-3.5 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.06] transition focus:bg-white focus:ring-[#0b1f4d]/25"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-6 pb-6 pt-2">
          <button
            type="button"
            onClick={handleCreate}
            disabled={!canSubmit}
            className={`tp-btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition ${
              canSubmit
                ? "tp-btn-primary cursor-pointer bg-[#0b1f4d] text-white shadow-lg shadow-[#0b1f4d]/20"
                : "cursor-not-allowed bg-slate-100 text-slate-400"
            }`}
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Oluşturuluyor…
              </>
            ) : (
              <>
                Planı Başlat
                <ArrowRight className="size-4" strokeWidth={2.2} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
