"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  FileText,
  Loader2,
  Phone,
  Search,
  User,
  UserPlus,
  Users,
  X,
} from "lucide-react";

import type { Patient } from "@/modules/plan/domain/plan";
import { createPatientAction, createPlanAction } from "./actions";

const TITLE_SUGGESTIONS = [
  "İmplant ve Kuron",
  "Estetik Gülüş",
  "Zirkonyum",
  "Kanal & Dolgu",
  "Ortodonti",
];

type Props = {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  patients: Patient[];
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

export function CreatePlanModal({
  open,
  onClose,
  workspaceId,
  patients,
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
  const [selectedPatientId, setSelectedPatientId] = useState(
    initialPatientId || patients[0]?.id || ""
  );
  const [newPatientName, setNewPatientName] = useState("");
  const [newPatientContact, setNewPatientContact] = useState("");
  const [planTitle, setPlanTitle] = useState("");
  const [patientSearch, setPatientSearch] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setPlanTitle("");
    setPatientSearch("");
    setNewPatientName("");
    setNewPatientContact("");
    const nextId = initialPatientId || patients[0]?.id || "";
    setSelectedPatientId(nextId);
    setIsCreatingPatient(patients.length === 0 || !nextId);
  }, [open, initialPatientId, patients]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const filteredPatients = useMemo(() => {
    if (!patientSearch.trim()) return patients;
    const q = patientSearch.toLowerCase().trim();
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.contact && p.contact.toLowerCase().includes(q))
    );
  }, [patients, patientSearch]);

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
          workspaceId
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
        currency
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
    <div className="tp-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-xl">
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
        className="tp-modal-enter relative z-10 flex max-h-[min(90dvh,680px)] w-full max-w-md flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_28px_80px_-28px_rgba(15,23,42,0.45)] ring-1 ring-slate-900/[0.06]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 px-5 pt-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="size-5 shrink-0 text-[#0b1f4d]" strokeWidth={1.8} />
            <h3
              id="create-plan-title"
              className="truncate text-lg font-bold tracking-tight text-[#0b1f4d]"
            >
              Yeni Plan
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="tp-icon-btn flex size-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-50 hover:text-slate-700"
            aria-label="Kapat"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Body — scrollable, no overflow outside */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
          {error ? (
            <p className="text-sm font-medium text-rose-600">{error}</p>
          ) : null}

          {/* Patient mode */}
          {patients.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsCreatingPatient(false);
                  setError("");
                }}
                className={`tp-tab flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold ${
                  !isCreatingPatient
                    ? "bg-[#0b1f4d] text-white"
                    : "bg-slate-50 text-slate-500 hover:text-[#0b1f4d]"
                }`}
              >
                <Users className="size-4" strokeWidth={1.9} />
                Kayıtlı
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCreatingPatient(true);
                  setError("");
                }}
                className={`tp-tab flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold ${
                  isCreatingPatient
                    ? "bg-[#0b1f4d] text-white"
                    : "bg-slate-50 text-slate-500 hover:text-[#0b1f4d]"
                }`}
              >
                <UserPlus className="size-4" strokeWidth={1.9} />
                Yeni
              </button>
            </div>
          ) : null}

          {/* Patient selection — inline scroll list, no floating dropdown */}
          {!isCreatingPatient && patients.length > 0 ? (
            <div className="overflow-hidden rounded-2xl bg-slate-50 ring-1 ring-slate-900/[0.04]">
              <div className="relative border-b border-slate-200/60 px-2 py-2">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  placeholder="Hasta ara…"
                  className="h-9 w-full rounded-xl bg-transparent pl-8 pr-3 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden"
                />
              </div>
              <div className="max-h-40 space-y-0.5 overflow-y-auto p-1.5">
                {filteredPatients.length === 0 ? (
                  <div className="flex justify-center py-5">
                    <Search className="size-7 text-slate-200" strokeWidth={1.4} />
                  </div>
                ) : (
                  filteredPatients.map((pat) => {
                    const active = pat.id === selectedPatientId;
                    return (
                      <button
                        key={pat.id}
                        type="button"
                        onClick={() => {
                          setSelectedPatientId(pat.id);
                          setError("");
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                          active
                            ? "bg-[#0b1f4d] text-white"
                            : "text-slate-700 hover:bg-white"
                        }`}
                      >
                        <span
                          className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                            active
                              ? "bg-white/15 text-white"
                              : "bg-white text-[#0b1f4d]"
                          }`}
                        >
                          {getInitials(pat.name)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">
                            {pat.name}
                          </span>
                          {pat.contact ? (
                            <span
                              className={`mt-0.5 flex items-center gap-1 truncate text-xs ${
                                active ? "text-white/60" : "text-slate-400"
                              }`}
                            >
                              <Phone className="size-3 shrink-0" />
                              {pat.contact}
                            </span>
                          ) : null}
                        </span>
                        {active ? (
                          <Check className="size-4 shrink-0" strokeWidth={2.4} />
                        ) : null}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  autoFocus={isCreatingPatient || patients.length === 0}
                  value={newPatientName}
                  onChange={(e) => {
                    setNewPatientName(e.target.value);
                    setError("");
                  }}
                  placeholder="Ad Soyad"
                  className="h-11 w-full rounded-2xl bg-slate-50 pl-10 pr-3.5 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:bg-white focus:ring-[#0b1f4d]/20"
                />
              </div>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={newPatientContact}
                  onChange={(e) => setNewPatientContact(e.target.value)}
                  placeholder="Telefon"
                  className="h-11 w-full rounded-2xl bg-slate-50 pl-10 pr-3.5 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:bg-white focus:ring-[#0b1f4d]/20"
                />
              </div>
            </div>
          )}

          {/* Title */}
          <div className="space-y-2.5">
            <div className="relative">
              <FileText className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={planTitle}
                onChange={(e) => {
                  setPlanTitle(e.target.value);
                  setError("");
                }}
                placeholder="Plan başlığı"
                className="h-11 w-full rounded-2xl bg-slate-50 pl-10 pr-3.5 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:bg-white focus:ring-[#0b1f4d]/20"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TITLE_SUGGESTIONS.map((sug) => {
                const active = planTitle === sug;
                return (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => {
                      setPlanTitle(sug);
                      setError("");
                    }}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#0b1f4d] text-white"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-[#0b1f4d]"
                    }`}
                  >
                    {sug}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-slate-100 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={handleCreate}
            disabled={!canSubmit}
            className={`tp-btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold ${
              canSubmit
                ? "tp-btn-primary bg-[#0b1f4d] text-white shadow-lg shadow-[#0b1f4d]/25"
                : "cursor-not-allowed bg-slate-100 text-slate-400"
            }`}
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Oluşuyor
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
