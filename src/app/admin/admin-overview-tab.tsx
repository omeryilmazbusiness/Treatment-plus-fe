"use client";

import {
  ArrowUpRight,
  FileText,
  MessageSquareWarning,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import type {
  AdminDailyMetric,
  AdminOverview,
  AdminPlan,
} from "@/modules/admin/domain/admin";
import { isFreeStarterPlan } from "@/modules/subscription/domain/subscription";

type RangeKey = 7 | 14 | 30;

const TR_MONTHS_SHORT = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
];

function formatShortDateTR(isoDay: string): string {
  const parts = isoDay.split("-");
  if (parts.length !== 3) return isoDay;
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (Number.isNaN(monthIdx) || Number.isNaN(day) || monthIdx < 0 || monthIdx > 11) {
    return isoDay;
  }
  return `${day} ${TR_MONTHS_SHORT[monthIdx]}`;
}

function buildFallbackDaily(days: number): AdminDailyMetric[] {
  const out: AdminDailyMetric[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    out.push({ date: `${y}-${m}-${day}`, newUsers: 0, documents: 0 });
  }
  return out;
}

export function AdminOverviewTab({
  overview,
  plans,
  onNavigateUsers,
  onNavigateComplaints,
}: {
  overview: AdminOverview;
  plans: AdminPlan[];
  onNavigateUsers: (account?: "disabled") => void;
  onNavigateComplaints: () => void;
}) {
  const [range, setRange] = useState<RangeKey>(14);
  const [showUsersSeries, setShowUsersSeries] = useState(true);
  const [showDocsSeries, setShowDocsSeries] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const clinicCount = overview.clinicUsers + overview.personalUsers;

  const planActiveById = useMemo(
    () => new Map(plans.map((p) => [p.id, p.isActive])),
    [plans]
  );

  const visiblePlanBreakdown = useMemo(
    () =>
      overview.planBreakdown.filter((item) => {
        if (isFreeStarterPlan(item.planId) || item.planId.startsWith("test_")) {
          return false;
        }
        if (item.users > 0) return true;
        return planActiveById.get(item.planId) ?? true;
      }),
    [overview.planBreakdown, planActiveById]
  );

  const totalPlanUsers = visiblePlanBreakdown.reduce((acc, item) => acc + item.users, 0);
  const maxBreakdown = Math.max(1, ...visiblePlanBreakdown.map((item) => item.users));

  // Daily activity series
  const activitySeries = useMemo(() => {
    const source =
      overview.dailyActivity && overview.dailyActivity.length > 0
        ? overview.dailyActivity
        : buildFallbackDaily(30);
    return source.slice(-range);
  }, [overview.dailyActivity, range]);

  const periodUsersSum = activitySeries.reduce((acc, d) => acc + d.newUsers, 0);
  const periodDocsSum = activitySeries.reduce((acc, d) => acc + d.documents, 0);

  // Donut segments for subscription status
  const statusSegments = useMemo(
    () => [
      { label: "Ücretli", value: overview.paidUsers, color: "#0b1f4d" },
      { label: "Ücretsiz", value: overview.freeUsers, color: "#3b82f6" },
      { label: "Süresi Dolmuş", value: overview.expiredSubscriptions, color: "#f59e0b" },
    ],
    [
      overview.paidUsers,
      overview.freeUsers,
      overview.expiredSubscriptions,
    ]
  );
  const statusTotal = statusSegments.reduce((acc, s) => acc + s.value, 0);

  return (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <KpiCard
          label="Toplam Hesap"
          value={overview.totalUsers}
          sub={`${clinicCount} Klinik · ${overview.adminUsers} Admin`}
          icon={Users}
          iconClass="bg-[#0b1f4d]/10 text-[#0b1f4d]"
          onClick={() => onNavigateUsers()}
        />
        <KpiCard
          label="Oluşturulan Planlar"
          value={overview.documentsTotal}
          sub={`${overview.documentsReady} hazır · ${Math.max(0, overview.documentsTotal - overview.documentsReady)} taslak`}
          icon={FileText}
          iconClass="bg-emerald-50 text-emerald-700"
        />
        <KpiCard
          label="Açık Şikayetler"
          value={overview.openComplaints}
          sub={
            overview.openComplaints > 0
              ? "Yanıt bekleyen kullanıcı bildirimi var"
              : "Bekleyen açık şikayet bulunmuyor"
          }
          badge={overview.openComplaints > 0 ? "İncele" : undefined}
          badgeTone="amber"
          icon={MessageSquareWarning}
          iconClass={
            overview.openComplaints > 0
              ? "bg-amber-50 text-amber-700"
              : "bg-slate-100 text-slate-600"
          }
          onClick={onNavigateComplaints}
        />
        <KpiCard
          label="Askıdaki Hesaplar"
          value={overview.disabledUsers}
          sub={
            overview.disabledUsers > 0
              ? "Erişimi kısıtlanmış hesap bulunuyor"
              : "Askıya alınmış hesap bulunmuyor"
          }
          icon={ShieldAlert}
          iconClass={
            overview.disabledUsers > 0
              ? "bg-rose-50 text-rose-700"
              : "bg-slate-100 text-slate-600"
          }
          onClick={() => onNavigateUsers("disabled")}
        />
      </div>

      {/* Middle Row: Plan Breakdown + Subscription Status Donut */}
      <div className="grid min-w-0 gap-4 lg:grid-cols-5">
        {/* Plan breakdown */}
        <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5 lg:col-span-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900">Paket Dağılımı</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Kayıtlı hesapların kullandığı paketlere göre dağılımı
              </p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {totalPlanUsers} abone
            </span>
          </div>
          <div className="mt-4 space-y-3.5">
            {visiblePlanBreakdown.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
                Henüz aktif paket verisi bulunmuyor.
              </div>
            ) : (
              visiblePlanBreakdown.map((item) => {
                const barPct = Math.round((item.users / maxBreakdown) * 100);
                const sharePct =
                  totalPlanUsers > 0 ? Math.round((item.users / totalPlanUsers) * 100) : 0;
                return (
                  <div key={item.planId} className="min-w-0">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="min-w-0 truncate font-medium text-slate-800">
                        {item.planName}{" "}
                        <span className="hidden text-slate-400 sm:inline">({item.planId})</span>
                      </span>
                      <span className="shrink-0 whitespace-nowrap font-bold text-slate-900">
                        {item.users} hesap{" "}
                        <span className="font-medium text-slate-400">(%{sharePct})</span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#0b1f4d] transition-all duration-500"
                        style={{ width: `${Math.max(item.users > 0 ? 4 : 0, barPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Subscription Status Donut */}
        <div className="flex min-w-0 flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5 lg:col-span-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Abonelik Durumu</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Klinik hesaplarının abonelik dağılımı
            </p>
          </div>
          <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
            <StatusDonut segments={statusSegments} total={statusTotal} />
            <div className="w-full min-w-0 flex-1 space-y-2">
              {statusSegments.map((seg) => {
                const pct = statusTotal > 0 ? Math.round((seg.value / statusTotal) * 100) : 0;
                return (
                  <div key={seg.label} className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex min-w-0 items-center gap-2 text-slate-600">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="truncate">{seg.label}</span>
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-semibold text-slate-900">
                      {seg.value}{" "}
                      <span className="font-normal text-slate-400">(%{pct})</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: General Platform Activity Chart */}
      <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-[#0b1f4d]" />
              <h2 className="text-sm font-bold text-slate-900">
                Genel Platform Aktivitesi
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Seçili dönemde{" "}
              <span className="font-semibold text-slate-700">{periodUsersSum} yeni hesap</span>{" "}
              ve{" "}
              <span className="font-semibold text-slate-700">
                {periodDocsSum} tedavi planı
              </span>{" "}
              oluşturuldu
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Series Toggles */}
            <button
              type="button"
              onClick={() => {
                if (showUsersSeries && !showDocsSeries) return;
                setShowUsersSeries((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                showUsersSeries
                  ? "border-[#0b1f4d]/25 bg-[#0b1f4d]/5 text-[#0b1f4d]"
                  : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              <span className="size-2 rounded-full bg-[#0b1f4d]" />
              Yeni Hesap
            </button>
            <button
              type="button"
              onClick={() => {
                if (showDocsSeries && !showUsersSeries) return;
                setShowDocsSeries((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                showDocsSeries
                  ? "border-sky-500/30 bg-sky-50 text-sky-700"
                  : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              <span className="size-2 rounded-full bg-sky-500" />
              Tedavi Planı
            </button>

            {/* Range Selector */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              {([7, 14, 30] as RangeKey[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRange(r);
                    setHoveredIdx(null);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    range === r
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {r}g
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5">
          <ActivityAreaChart
            data={activitySeries}
            showUsers={showUsersSeries}
            showDocs={showDocsSeries}
            hoveredIdx={hoveredIdx}
            onHover={setHoveredIdx}
          />
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  badge,
  badgeTone = "emerald",
  icon: Icon,
  iconClass,
  onClick,
}: {
  label: string;
  value: string | number;
  sub: string;
  badge?: string;
  badgeTone?: "emerald" | "blue" | "amber";
  icon: typeof Users;
  iconClass: string;
  onClick?: () => void;
}) {
  const badgeClasses =
    badgeTone === "blue"
      ? "bg-blue-50 text-blue-700"
      : badgeTone === "amber"
        ? "bg-amber-50 text-amber-700"
        : "bg-emerald-50 text-emerald-700";

  const content = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
            <Icon className="size-4" />
          </span>
          <span className="text-xs font-semibold leading-tight text-slate-500">{label}</span>
        </div>
        {badge && (
          <span
            className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeClasses}`}
          >
            {badge}
            {onClick && <ArrowUpRight className="size-3" />}
          </span>
        )}
      </div>
      <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </div>
      <div className="mt-1 text-xs leading-snug text-slate-500">{sub}</div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full min-w-0 cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-sm transition hover:border-slate-300 hover:shadow-md sm:p-5"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm sm:p-5">
      {content}
    </div>
  );
}

function StatusDonut({
  segments,
  total,
}: {
  segments: Array<{ label: string; value: number; color: string }>;
  total: number;
}) {
  const size = 128;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const arcs = useMemo(() => {
    if (total <= 0) return [];
    let offset = 0;
    return segments
      .filter((s) => s.value > 0)
      .map((s) => {
        const len = (s.value / total) * circumference;
        const item = { ...s, len, offset };
        offset += len;
        return item;
      });
  }, [segments, total, circumference]);

  return (
    <div className="relative flex size-32 shrink-0 items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f1f5f9"
          strokeWidth={strokeWidth}
        />
        {arcs.map((arc) => (
          <circle
            key={arc.label}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={arc.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${arc.len} ${circumference - arc.len}`}
            strokeDashoffset={-arc.offset}
            strokeLinecap="butt"
          />
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-bold leading-none text-slate-900">{total}</span>
        <span className="mt-1 text-[10px] font-medium text-slate-400">Klinik</span>
      </div>
    </div>
  );
}

function ActivityAreaChart({
  data,
  showUsers,
  showDocs,
  hoveredIdx,
  onHover,
}: {
  data: AdminDailyMetric[];
  showUsers: boolean;
  showDocs: boolean;
  hoveredIdx: number | null;
  onHover: (idx: number | null) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(640);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) setContainerWidth(next);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isCompact = containerWidth < 480;
  const width = Math.max(260, containerWidth);
  const height = isCompact ? 190 : 220;
  const pad = isCompact
    ? { top: 14, right: 10, bottom: 26, left: 28 }
    : { top: 16, right: 16, bottom: 28, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = useMemo(() => {
    let m = 0;
    for (const d of data) {
      if (showUsers && d.newUsers > m) m = d.newUsers;
      if (showDocs && d.documents > m) m = d.documents;
    }
    return Math.max(4, Math.ceil(m * 1.15));
  }, [data, showUsers, showDocs]);

  const yTicks = useMemo(() => {
    const steps = 4;
    const ticks: number[] = [];
    for (let i = 0; i <= steps; i++) {
      ticks.push(Math.round((maxVal / steps) * i));
    }
    return Array.from(new Set(ticks));
  }, [maxVal]);

  const xAt = (idx: number) => {
    if (data.length <= 1) return pad.left + plotW / 2;
    return pad.left + (idx / (data.length - 1)) * plotW;
  };

  const yAt = (val: number) => pad.top + plotH - (val / maxVal) * plotH;

  const buildPath = (values: number[]) => {
    if (values.length === 0) return "";
    return values
      .map((v, i) => `${i === 0 ? "M" : "L"} ${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`)
      .join(" ");
  };

  const buildArea = (values: number[]) => {
    if (values.length === 0) return "";
    const line = buildPath(values);
    const baseY = (pad.top + plotH).toFixed(1);
    return `${line} L ${xAt(values.length - 1).toFixed(1)} ${baseY} L ${xAt(0).toFixed(1)} ${baseY} Z`;
  };

  const userVals = data.map((d) => d.newUsers);
  const docVals = data.map((d) => d.documents);

  const labelStep = isCompact
    ? data.length <= 7
      ? 2
      : data.length <= 14
        ? 4
        : 7
    : data.length <= 7
      ? 1
      : data.length <= 14
        ? 2
        : 5;
  const hovered = hoveredIdx !== null ? data[hoveredIdx] : null;
  const hoveredXPercent =
    hoveredIdx !== null && data.length > 1
      ? ((xAt(hoveredIdx) / width) * 100)
      : 50;

  return (
    <div ref={containerRef} className="w-full min-w-0">
      <div className="relative w-full select-none" onMouseLeave={() => onHover(null)}>
      {/* Hover Tooltip */}
      {hovered && hoveredIdx !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl border border-slate-200 bg-white/95 px-2.5 py-1.5 text-xs shadow-lg backdrop-blur-sm sm:px-3 sm:py-2"
          style={{
            left: `${Math.min(isCompact ? 76 : 86, Math.max(isCompact ? 24 : 14, hoveredXPercent))}%`,
          }}
        >
          <div className="font-bold text-slate-900">{formatShortDateTR(hovered.date)}</div>
          <div className="mt-1 space-y-0.5 text-[11px]">
            {showUsers && (
              <div className="flex items-center justify-between gap-3 text-slate-600 sm:gap-4">
                <span className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="size-2 rounded-full bg-[#0b1f4d]" />
                  Yeni Hesap
                </span>
                <span className="font-bold text-slate-900">{hovered.newUsers}</span>
              </div>
            )}
            {showDocs && (
              <div className="flex items-center justify-between gap-3 text-slate-600 sm:gap-4">
                <span className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="size-2 rounded-full bg-sky-500" />
                  Tedavi Planı
                </span>
                <span className="font-bold text-slate-900">{hovered.documents}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label="Genel Platform Aktivitesi Grafiği"
      >
        <defs>
          <linearGradient id="tpUsersGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b1f4d" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0b1f4d" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="tpDocsGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines + Y labels */}
        {yTicks.map((tick) => {
          const y = yAt(tick);
          return (
            <g key={tick}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray={tick === 0 ? undefined : "3 4"}
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={y + 3.5}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-medium"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Areas & Lines */}
        {showDocs && (
          <>
            <path d={buildArea(docVals)} fill="url(#tpDocsGrad)" />
            <path
              d={buildPath(docVals)}
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="2.25"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </>
        )}
        {showUsers && (
          <>
            <path d={buildArea(userVals)} fill="url(#tpUsersGrad)" />
            <path
              d={buildPath(userVals)}
              fill="none"
              stroke="#0b1f4d"
              strokeWidth="2.25"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Active vertical crosshair */}
        {hoveredIdx !== null && (
          <line
            x1={xAt(hoveredIdx)}
            x2={xAt(hoveredIdx)}
            y1={pad.top}
            y2={pad.top + plotH}
            stroke="#94a3b8"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
        )}

        {/* Points */}
        {data.map((d, i) => {
          const cx = xAt(i);
          const isHovered = hoveredIdx === i;
          return (
            <g key={d.date}>
              {showDocs && (isHovered || data.length <= 14) && (
                <circle
                  cx={cx}
                  cy={yAt(d.documents)}
                  r={isHovered ? 4.5 : 2.5}
                  fill="#0ea5e9"
                  stroke="#ffffff"
                  strokeWidth={isHovered ? 2 : 1.25}
                />
              )}
              {showUsers && (isHovered || data.length <= 14) && (
                <circle
                  cx={cx}
                  cy={yAt(d.newUsers)}
                  r={isHovered ? 4.5 : 2.5}
                  fill="#0b1f4d"
                  stroke="#ffffff"
                  strokeWidth={isHovered ? 2 : 1.25}
                />
              )}
            </g>
          );
        })}

        {/* X axis labels */}
        {data.map((d, i) => {
          const isEdge = i === 0 || i === data.length - 1;
          if (!isEdge && i % labelStep !== 0) return null;
          if (!isEdge && data.length - 1 - i < Math.max(1, Math.floor(labelStep / 2))) {
            return null;
          }
          return (
            <text
              key={`lbl-${d.date}`}
              x={xAt(i)}
              y={height - 6}
              textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}
              className="fill-slate-400 text-[10px] font-medium"
            >
              {formatShortDateTR(d.date)}
            </text>
          );
        })}

        {/* Invisible hover hit targets */}
        {data.map((d, i) => {
          const step = data.length > 1 ? plotW / (data.length - 1) : plotW;
          const x = Math.max(pad.left, xAt(i) - step / 2);
          const w = Math.min(width - pad.right - x, step);
          return (
            <rect
              key={`hit-${d.date}`}
              x={x}
              y={pad.top}
              width={Math.max(4, w)}
              height={plotH}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => onHover(i)}
              onClick={() => onHover(hoveredIdx === i ? null : i)}
            />
          );
        })}
      </svg>
      </div>
    </div>
  );
}
