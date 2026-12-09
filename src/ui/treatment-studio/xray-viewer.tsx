"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "@/shared/locale";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import {
  Activity,
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FlipHorizontal,
  Grid,
  ImageIcon,
  Loader2,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  RefreshCw,
  RotateCw,
  Sliders,
  Trash2,
  UploadCloud,
  X,
  ZoomIn,
} from "lucide-react";
import { validateImageFile } from "@/shared/media";
import type { XRaySettings } from "./types";
import { DEFAULT_PANORAMIC_XRAY_SVG } from "./panoramic-xray-asset";

export interface ExtendedXRaySettings extends XRaySettings {
  isFlipped?: boolean;
  showGrid?: boolean;
}

export interface FilmItem {
  id: string;
  name: string;
  type: string;
  url: string;
  date: string;
  details: string;
  isUserUploaded?: boolean;
}

interface XRayViewerProps {
  initialImageUrl?: string;
  onImageChange?: (url: string) => void;
  onUploadFile?: (file: File) => Promise<{ url: string; error?: string }>;
  onDeleteFile?: () => Promise<{ error?: string } | void>;
  isLocked?: boolean;
  patientName?: string;
}

interface InteractiveSliderProps {
  label: string;
  icon: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
}

function InteractiveSlider({
  label,
  icon,
  value,
  min,
  max,
  step = 5,
  unit = "%",
  onChange,
}: InteractiveSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const updateFromPointer = useCallback(
    (clientX: number) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      if (rect.width === 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const rawVal = min + ratio * (max - min);
      const steppedVal = Math.round(rawVal / step) * step;
      const clampedVal = Math.max(min, Math.min(max, steppedVal));
      onChange(clampedVal);
    },
    [min, max, step, onChange]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
    updateFromPointer(e.clientX);

    const onPointerMove = (ev: PointerEvent) => {
      updateFromPointer(ev.clientX);
    };

    const onPointerUp = () => {
      setIsDragging(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onChange(Math.max(min, value - step));
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onChange(Math.min(max, value + step));
    }
  };

  return (
    <div className="space-y-1 select-none">
      {/* Label and Step buttons */}
      <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
        <span className="flex items-center gap-1.5">
          {icon}
          {label}
        </span>
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-600 md:gap-0.5">
          <button
            type="button"
            onClick={() => onChange(Math.max(min, value - step))}
            disabled={value <= min}
            className="flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-20 md:size-4"
            title="Azalt"
          >
            <Minus className="size-3 stroke-[2.5] md:size-2.5" />
          </button>
          <span className="font-bold text-slate-700 min-w-[34px] text-center">
            {value}
            {unit}
          </span>
          <button
            type="button"
            onClick={() => onChange(Math.min(max, value + step))}
            disabled={value >= max}
            className="flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-20 md:size-4"
            title="Artır"
          >
            <Plus className="size-3 stroke-[2.5] md:size-2.5" />
          </button>
        </div>
      </div>

      {/* The Interactive Slider Track Area - 28px tall hit area with smooth dragging */}
      <div
        ref={trackRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        className="relative w-full h-7 flex items-center cursor-pointer touch-none group focus:outline-none"
      >
        {/* Background Track */}
        <div className="w-full h-1.5 bg-slate-200 rounded-full relative overflow-hidden">
          {/* Active Fill Track */}
          <div
            className="h-full bg-slate-900 rounded-full"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Thumb Knob */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 size-4.5 rounded-full bg-slate-900 border-2 border-white shadow-md transition-transform ${
            isDragging
              ? "scale-125 cursor-grabbing ring-4 ring-slate-900/20"
              : "group-hover:scale-110 cursor-grab"
          }`}
          style={{ left: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function XRayFilmIcon({ className = "size-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="6"
        y="8"
        width="36"
        height="32"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M11 15v-2a1 1 0 0 1 1-1h2M37 15v-2a1 1 0 0 0-1-1h-2M11 33v2a1 1 0 0 0 1 1h2M37 33v2a1 1 0 0 1-1 1h-2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M20.5 16C18.2 16 17 17.8 17 20.2C17 22.8 18.2 24.4 18.8 27.2C19.2 29.2 19.6 31.5 20.6 31.5C21.6 31.5 22.3 27.8 24 27.8C25.7 27.8 26.4 31.5 27.4 31.5C28.4 31.5 28.8 29.2 29.2 27.2C29.8 24.4 31 22.8 31 20.2C31 17.8 29.8 16 27.5 16C26.1 16 25.1 16.8 24 16.8C22.9 16.8 21.9 16 20.5 16Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const XRAY_COPY: Record<
  Locale,
  {
    uploadTitle: string;
    uploadHint: string;
    uploadButton: string;
    noXray: string;
    processing: string;
    filter: string;
    reset: string;
    natural: string;
    bone: string;
    endo: string;
    negative: string;
    zoom: string;
    brightness: string;
    contrast: string;
  }
> = {
  tr: {
    uploadTitle: "Röntgen Görüntüsü Yükleyin",
    uploadHint: "Panoramik röntgen (OPG) görüntüsünü buraya sürükleyip bırakın veya cihazınızdan seçin",
    uploadButton: "Röntgen Yükle",
    noXray: "Röntgen yüklenmedi",
    processing: "İşleniyor...",
    filter: "Filtre",
    reset: "Sıfırla",
    natural: "Doğal",
    bone: "Kemik",
    endo: "Endo",
    negative: "Negatif",
    zoom: "Zoom",
    brightness: "Parlaklık",
    contrast: "Kontrast",
  },
  en: {
    uploadTitle: "Upload X-Ray Image",
    uploadHint: "Drag and drop a panoramic X-ray (OPG) here, or select one from your device",
    uploadButton: "Upload X-Ray",
    noXray: "No X-ray uploaded",
    processing: "Processing...",
    filter: "Filter",
    reset: "Reset",
    natural: "Natural",
    bone: "Bone",
    endo: "Endo",
    negative: "Negative",
    zoom: "Zoom",
    brightness: "Brightness",
    contrast: "Contrast",
  },
  ru: {
    uploadTitle: "Загрузите рентген-снимок",
    uploadHint: "Перетащите панорамный снимок (ОПТГ) сюда или выберите файл на устройстве",
    uploadButton: "Загрузить рентген",
    noXray: "Рентген не загружен",
    processing: "Обработка...",
    filter: "Фильтр",
    reset: "Сбросить",
    natural: "Обычный",
    bone: "Кость",
    endo: "Эндо",
    negative: "Негатив",
    zoom: "Масштаб",
    brightness: "Яркость",
    contrast: "Контраст",
  },
  ar: {
    uploadTitle: "ارفع صورة الأشعة",
    uploadHint: "اسحب صورة الأشعة البانورامية (OPG) وأفلتها هنا أو اخترها من جهازك",
    uploadButton: "رفع الأشعة",
    noXray: "لم يتم رفع صورة أشعة",
    processing: "جارٍ المعالجة...",
    filter: "فلتر",
    reset: "إعادة تعيين",
    natural: "طبيعي",
    bone: "عظم",
    endo: "عصب",
    negative: "سلبي",
    zoom: "تكبير",
    brightness: "السطوع",
    contrast: "التباين",
  },
};

export function XRayViewer({
  initialImageUrl,
  onImageChange,
  onUploadFile,
  onDeleteFile,
  isLocked = false,
  patientName = "Ömer Yılmaz",
}: XRayViewerProps) {
  const { locale: uiLocale } = useUiLocale();
  const xc = XRAY_COPY[uiLocale] ?? XRAY_COPY.tr;
  // Initialize filmList: ONLY include if a real image URL is provided (not broken sample or empty)
  const buildInitialFilms = useCallback((imgUrl?: string): FilmItem[] => {
    if (imgUrl && !imgUrl.includes("xray-sample.jpg")) {
      return [
        {
          id: `film-${imgUrl}`,
          name: "Hasta Röntgeni",
          type: "Radyografi",
          url: imgUrl,
          date: "Kayıtlı",
          details: "Hasta Filmi",
          isUserUploaded: true,
        },
      ];
    }
    // Default to empty when no photos uploaded yet
    return [];
  }, []);

  const [filmList, setFilmList] = useState<FilmItem[]>(() => buildInitialFilms(initialImageUrl));
  const [activeFilmIndex, setActiveFilmIndex] = useState<number>(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState<string>("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const lastInitialUrlRef = useRef<string | undefined>(initialImageUrl);

  useEffect(() => {
    if (initialImageUrl === lastInitialUrlRef.current) return;
    lastInitialUrlRef.current = initialImageUrl;
    setFilmList(buildInitialFilms(initialImageUrl));
    setActiveFilmIndex(0);
  }, [initialImageUrl, buildInitialFilms]);

  const [settings, setSettings] = useState<ExtendedXRaySettings>({
    zoom: 100,
    brightness: 100,
    contrast: 100,
    isInverted: false,
    rotation: 0,
    isFlipped: false,
    showGrid: false,
  });

  const [activePreset, setActivePreset] = useState<
    "standard" | "bone" | "endo" | "invert" | "soft" | "custom"
  >("standard");

  // Pan / Drag State
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const [isFullscreen, setIsFullscreen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const wheelCleanupRef = useRef<(() => void) | null>(null);

  const currentFilm: FilmItem | undefined = filmList[activeFilmIndex] ?? filmList[0];

  // Full reset
  const handleReset = useCallback(() => {
    setSettings({
      zoom: 100,
      brightness: 100,
      contrast: 100,
      isInverted: false,
      rotation: 0,
      isFlipped: false,
      showGrid: false,
    });
    setPan({ x: 0, y: 0 });
    setActivePreset("standard");
  }, []);

  // Sync active film selection
  const handleSelectFilm = (idx: number) => {
    const selected = filmList[idx];
    if (selected) {
      setActiveFilmIndex(idx);
      onImageChange?.(selected.url);
      handleReset();
    }
  };

  // Delete active uploaded film
  const handleDeleteCurrentFilm = async () => {
    if (isLocked || isBusy) return;
    const active = filmList[activeFilmIndex] ?? filmList[0];
    setUploadError(null);

    if (onDeleteFile && active?.isUserUploaded) {
      setIsBusy(true);
      setBusyLabel("Röntgen siliniyor...");
      try {
        const res = await onDeleteFile();
        if (res && res.error) {
          setUploadError(res.error);
          return;
        }
        lastInitialUrlRef.current = undefined;
        setFilmList([]);
        setActiveFilmIndex(0);
        onImageChange?.("");
        handleReset();
      } catch (err: unknown) {
        setUploadError(err instanceof Error ? err.message : "Röntgen silinemedi.");
      } finally {
        setIsBusy(false);
        setBusyLabel("");
      }
      return;
    }

    const updated = filmList.filter((_, idx) => idx !== activeFilmIndex);
    const nextIndex = Math.max(0, activeFilmIndex - 1);
    setFilmList(updated);
    setActiveFilmIndex(nextIndex);
    const nextFilm = updated[nextIndex];
    onImageChange?.(nextFilm ? nextFilm.url : "");
    handleReset();
  };

  // Process a list of files from input or drag-and-drop
  const processUploadedFiles = async (fileListObj: FileList | null) => {
    if (isLocked || isBusy || !fileListObj || fileListObj.length === 0) return;
    setUploadError(null);

    // Persisted plan mode: upload directly via backend media API (S3)
    if (onUploadFile) {
      const file = fileListObj[0];
      if (!file) return;
      const validationError = validateImageFile(file);
      if (validationError) {
        setUploadError(validationError);
        return;
      }

      setIsBusy(true);
      setBusyLabel("Röntgen S3'e yükleniyor...");
      try {
        const res = await onUploadFile(file);
        if (res.error || !res.url) {
          setUploadError(res.error || "Röntgen yüklenemedi.");
          return;
        }
        const uploadedItem: FilmItem = {
          id: `upload-${Date.now()}`,
          name: file.name.slice(0, 24),
          type: "Röntgen Filmi",
          url: res.url,
          date: "Kaydedildi",
          details: `${(file.size / 1024).toFixed(1)} KB • Görüntü`,
          isUserUploaded: true,
        };
        lastInitialUrlRef.current = res.url;
        setFilmList([uploadedItem]);
        setActiveFilmIndex(0);
        onImageChange?.(res.url);
        handleReset();
      } catch (err: unknown) {
        setUploadError(err instanceof Error ? err.message : "Röntgen yüklenemedi.");
      } finally {
        setIsBusy(false);
        setBusyLabel("");
      }
      return;
    }

    // Standalone demo mode (no backend): local FileReader preview
    const fileArray = Array.from(fileListObj);
    const newItems: FilmItem[] = [];
    let processed = 0;

    fileArray.forEach((file, i) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          newItems[i] = {
            id: `upload-${Date.now()}-${i}`,
            name: file.name.slice(0, 24),
            type: "Röntgen Filmi",
            url: result,
            date: "Yeni Yüklendi",
            details: `${(file.size / 1024).toFixed(1)} KB • Görüntü`,
            isUserUploaded: true,
          };
        }
        processed++;
        if (processed === fileArray.length) {
          const validUploads = newItems.filter(Boolean);
          if (validUploads.length === 0) return;

          setFilmList((prev) => {
            // If previous list was just the sample OPG, replace it completely!
            const wasOnlySample = prev.length === 1 && !prev[0]?.isUserUploaded;
            return wasOnlySample ? validUploads : [...prev, ...validUploads];
          });

          // Focus first uploaded file
          const targetIndex = filmList.length === 1 && !filmList[0]?.isUserUploaded ? 0 : filmList.length;
          setActiveFilmIndex(targetIndex);
          const firstItem = validUploads[0];
          if (firstItem) {
            onImageChange?.(firstItem.url);
          }
          handleReset();
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // File Upload via file dialog
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processUploadedFiles(e.target.files);
    e.target.value = "";
  };

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processUploadedFiles(e.dataTransfer.files);
    }
  };

  // ==============================================================
  // Callback ref: Attaches native non-passive wheel listener directly
  // so zooming with mouse wheel NEVER scrolls the page!
  // ==============================================================
  const setContainerRef = useCallback((node: HTMLDivElement | null) => {
    if (wheelCleanupRef.current) {
      wheelCleanupRef.current();
      wheelCleanupRef.current = null;
    }

    containerRef.current = node;

    if (node) {
      const handleNativeWheel = (e: WheelEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const delta = e.deltaY < 0 ? 15 : -15;
        setSettings((prev) => {
          const nextZoom = Math.max(100, Math.min(300, prev.zoom + delta));
          if (nextZoom === 100) {
            setPan({ x: 0, y: 0 });
          }
          return { ...prev, zoom: nextZoom };
        });
      };

      node.addEventListener("wheel", handleNativeWheel, { passive: false });
      wheelCleanupRef.current = () => {
        node.removeEventListener("wheel", handleNativeWheel);
      };
    }
  }, []);

  // Fullscreen ESC key & body scroll lock
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen]);

  // Quick Preset Handlers
  const handleApplyPreset = (preset: "standard" | "bone" | "endo" | "invert" | "soft") => {
    setActivePreset(preset);
    if (preset === "standard") {
      setSettings((prev) => ({
        ...prev,
        brightness: 100,
        contrast: 100,
        isInverted: false,
      }));
    } else if (preset === "bone") {
      setSettings((prev) => ({
        ...prev,
        brightness: 92,
        contrast: 145,
        isInverted: false,
      }));
    } else if (preset === "endo") {
      setSettings((prev) => ({
        ...prev,
        brightness: 84,
        contrast: 165,
        isInverted: false,
      }));
    } else if (preset === "invert") {
      setSettings((prev) => ({
        ...prev,
        brightness: 105,
        contrast: 115,
        isInverted: true,
      }));
    } else if (preset === "soft") {
      setSettings((prev) => ({
        ...prev,
        brightness: 118,
        contrast: 85,
        isInverted: false,
      }));
    }
  };

  // Download radiograph
  const handleDownload = () => {
    if (!currentFilm) return;
    const link = document.createElement("a");
    link.download = `rontgen-${currentFilm.name.replace(/[^a-zA-Z0-9_-]/g, "_") || "film"}.png`;
    link.href = currentFilm.url;
    link.click();
  };

  // Pan / Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (settings.zoom <= 100) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || settings.zoom <= 100) return;
    const maxBound = (settings.zoom - 100) * 3.5;
    const nextX = Math.max(-maxBound, Math.min(maxBound, e.clientX - dragStart.x));
    const nextY = Math.max(-maxBound, Math.min(maxBound, e.clientY - dragStart.y));
    setPan({ x: nextX, y: nextY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch Support
  const handleTouchStart = (e: React.TouchEvent) => {
    if (settings.zoom <= 100 || e.touches.length === 0) return;
    const touch = e.touches[0];
    if (!touch) return;
    setIsDragging(true);
    setDragStart({ x: touch.clientX - pan.x, y: touch.clientY - pan.y });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || settings.zoom <= 100 || e.touches.length === 0) return;
    const touch = e.touches[0];
    if (!touch) return;
    const maxBound = (settings.zoom - 100) * 3.5;
    const nextX = Math.max(-maxBound, Math.min(maxBound, touch.clientX - dragStart.x));
    const nextY = Math.max(-maxBound, Math.min(maxBound, touch.clientY - dragStart.y));
    setPan({ x: nextX, y: nextY });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Double click to zoom in / reset
  const handleDoubleClick = () => {
    if (settings.zoom > 100) {
      setSettings((prev) => ({ ...prev, zoom: 100 }));
      setPan({ x: 0, y: 0 });
    } else {
      setSettings((prev) => ({ ...prev, zoom: 180 }));
    }
  };

  // CSS Filter & Transform styles
  const filterStyle: React.CSSProperties = {
    filter: `brightness(${settings.brightness}%) contrast(${settings.contrast}%) ${
      settings.isInverted ? "invert(100%)" : "invert(0%)"
    }`,
    transform: `translate(${pan.x}px, ${pan.y}px) scale(${settings.zoom / 100}) rotate(${
      settings.rotation
    }deg) ${settings.isFlipped ? "scaleX(-1)" : ""}`,
    transformOrigin: "center center",
    transition: isDragging ? "none" : "transform 0.12s ease-out, filter 0.08s ease-out",
  };

  const hasPhotos = filmList.length > 0 && !!currentFilm;

  // ==============================================================
  // 1. EMPTY STATE COMPONENT (When no photo is uploaded)
  // Matches exact height of the adjustment panel
  // ==============================================================
  const EmptyStateContent = (
    <div
      onDragOver={isLocked || isBusy ? undefined : handleDragOver}
      onDragLeave={isLocked || isBusy ? undefined : handleDragLeave}
      onDrop={isLocked || isBusy ? undefined : handleDrop}
      onClick={() => {
        if (!isLocked && !isBusy) fileInputRef.current?.click();
      }}
      className={`relative flex h-full min-h-[260px] w-full flex-1 select-none flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-6 text-center transition-all group sm:min-h-[340px] md:min-h-[500px] ${
        isLocked || isBusy ? "cursor-default opacity-80" : "cursor-pointer"
      } ${
        isDragOver
          ? "border-slate-800 bg-slate-100 shadow-md scale-[0.99]"
          : "border-slate-300 hover:border-slate-600 bg-slate-50/80 hover:bg-slate-100/80"
      }`}
    >
      {/* Subtle panoramic X-ray background watermark */}
      <div className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={DEFAULT_PANORAMIC_XRAY_SVG}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center opacity-[0.14] grayscale transition-opacity duration-300 group-hover:opacity-[0.19]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.86)_0%,rgba(248,250,252,0.55)_58%,rgba(248,250,252,0.35)_100%)]"
        />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-white/95 text-[#0b1f4d]/80 ring-1 ring-slate-200/80 shadow-xs backdrop-blur-[2px] transition group-hover:text-[#0b1f4d]">
          {isBusy ? (
            <Loader2 className="size-7 animate-spin text-[#0b1f4d]" strokeWidth={1.8} />
          ) : (
            <XRayFilmIcon className="size-9" />
          )}
        </div>

        <h3 className="text-base font-semibold text-[#0b1f4d]">
          {isBusy ? busyLabel || xc.processing : isLocked ? xc.noXray : xc.uploadTitle}
        </h3>

        {!isLocked && (
          <>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-600">
              {xc.uploadHint}
            </p>

            <button
              type="button"
              disabled={isBusy}
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="tp-btn tp-btn-primary mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0b1f4d] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#0b1f4d]/20 disabled:opacity-60"
            >
              {isBusy ? (
                <Loader2 className="size-4 animate-spin" strokeWidth={1.9} />
              ) : (
                <UploadCloud className="size-4" strokeWidth={1.9} />
              )}
              {xc.uploadButton}
            </button>

            <span className="mt-2.5 text-[11px] font-medium text-slate-500">
              JPG, PNG, WEBP
            </span>
          </>
        )}

        {uploadError && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-4 inline-flex max-w-md items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700"
          >
            <AlertCircle className="size-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}
      </div>
    </div>
  );

  // ==============================================================
  // 2. ACTIVE VIEWPORT CONTENT COMPONENT
  // Full height card matching Görüntü İşleme height with zero top/bottom gaps
  // ==============================================================
  const ViewportContent = currentFilm ? (
    <div
      ref={setContainerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onDoubleClick={handleDoubleClick}
      className={`relative flex h-full min-h-[260px] w-full flex-1 select-none items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-radial from-slate-900 via-slate-950 to-black shadow-inner group sm:min-h-[340px] md:min-h-[500px] ${
        settings.zoom > 100
          ? isDragging
            ? "touch-none cursor-grabbing"
            : "touch-none cursor-grab"
          : "cursor-default"
      }`}
    >
      {/* Millimeter Grid Overlay (Toggled from right panel) */}
      {settings.showGrid && (
        <div
          className="absolute inset-0 pointer-events-none z-10 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      )}

      {/* Anatomical Orientation Markers (R / L) */}
      <div className="pointer-events-none absolute top-4 left-4 z-20">
        <span className="flex size-6 items-center justify-center rounded-md bg-slate-900/90 text-xs font-black text-sky-300 shadow-md">
          R
        </span>
      </div>

      <div className="pointer-events-none absolute top-4 right-4 z-20">
        <span className="flex size-6 items-center justify-center rounded-md bg-slate-900/90 text-xs font-black text-sky-300 shadow-md">
          L
        </span>
      </div>

      {/* Top Floating Glass HUD Bar: Sequence Navigation, Upload, Delete & Fullscreen */}
      <div className="absolute top-3 left-1/2 z-20 flex max-w-[calc(100%-5.5rem)] -translate-x-1/2 items-center gap-1.5 rounded-full border border-slate-700/60 bg-slate-900/85 p-1 shadow-xl backdrop-blur-md">
        {/* Photo Sequence Navigation (if multiple photos) */}
        {filmList.length > 1 && (
          <div className="flex items-center gap-1 px-1">
            <button
              type="button"
              onClick={() =>
                handleSelectFilm(
                  (activeFilmIndex - 1 + filmList.length) % filmList.length
                )
              }
              className="p-1 rounded-full hover:bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
              title="Önceki Röntgen"
            >
              <ChevronLeft className="size-3.5" />
            </button>

            <span className="text-xs font-mono font-bold text-blue-400 px-1.5">
              {activeFilmIndex + 1} / {filmList.length}
            </span>

            <button
              type="button"
              onClick={() =>
                handleSelectFilm((activeFilmIndex + 1) % filmList.length)
              }
              className="p-1 rounded-full hover:bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
              title="Sonraki Röntgen"
            >
              <ChevronRight className="size-3.5" />
            </button>

            <div className="h-4 w-px bg-slate-700 mx-1" />
          </div>
        )}

        {/* Upload Button */}
        {!isLocked && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold text-slate-200 hover:text-white hover:bg-slate-800 transition cursor-pointer border border-transparent hover:border-slate-700 disabled:opacity-50"
            title="Yeni Röntgen Yükle"
          >
            {isBusy ? (
              <Loader2 className="size-3.5 animate-spin text-blue-400" />
            ) : (
              <UploadCloud className="size-3.5 text-blue-400" />
            )}
            <span className="hidden sm:inline">
              {isBusy ? busyLabel || "İşleniyor..." : "Röntgen Yükle"}
            </span>
          </button>
        )}

        {/* Delete Active Photo */}
        {!isLocked && (
          <button
            type="button"
            disabled={isBusy}
            onClick={handleDeleteCurrentFilm}
            className="cursor-pointer rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-rose-400 disabled:opacity-50 md:p-1.5"
            title="Bu Fotoğrafı Kaldır"
          >
            <Trash2 className="size-3.5" />
          </button>
        )}

        {/* Fullscreen Button */}
        <button
          type="button"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="cursor-pointer rounded-full p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white md:p-1.5"
          title={isFullscreen ? "Tam Ekrandan Çık (Esc)" : "Tam Ekran Büyüt"}
        >
          {isFullscreen ? (
            <Minimize2 className="size-3.5 text-amber-400" />
          ) : (
            <Maximize2 className="size-3.5 text-blue-400" />
          )}
        </button>
      </div>

      {/* The Dental Radiograph Visual Viewport */}
      <div className="relative flex items-center justify-center w-full h-full p-2 select-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentFilm.url}
          alt={currentFilm.name}
          style={filterStyle}
          className={`${
            isFullscreen ? "w-full h-full" : "max-h-full max-w-full"
          } object-contain pointer-events-none rounded transition-opacity duration-200`}
          onError={(e) => {
            (e.target as HTMLImageElement).src = DEFAULT_PANORAMIC_XRAY_SVG;
          }}
        />
      </div>

      {/* Error Banner on Viewport */}
      {uploadError && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 inline-flex max-w-[90%] items-center gap-2 rounded-full border border-rose-500/40 bg-rose-950/90 px-3.5 py-1.5 text-xs font-medium text-rose-200 shadow-lg backdrop-blur-md">
          <AlertCircle className="size-3.5 shrink-0 text-rose-400" />
          <span className="truncate">{uploadError}</span>
        </div>
      )}

      {/* Drag Hint when zoomed in */}
      {settings.zoom > 100 && !uploadError ? (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-2.5 py-1 text-slate-300 shadow-lg backdrop-blur-md">
          <FlipHorizontal className="size-3.5" strokeWidth={1.8} />
        </div>
      ) : null}
    </div>
  ) : null;

  return (
    <>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={onUploadFile ? "image/jpeg,image/png,image/webp" : "image/*,.dcm"}
        multiple={!onUploadFile}
        className="hidden"
        onChange={handleFileInputChange}
      />

      {/* Main Container */}
      <div className="grid grid-cols-1 items-stretch gap-4 rounded-2xl bg-slate-50/40 p-1 sm:p-2 xl:grid-cols-12">
        <div className="flex h-full min-h-[260px] flex-col sm:min-h-[340px] md:min-h-[460px] xl:col-span-8 2xl:col-span-9">
          {hasPhotos ? ViewportContent : EmptyStateContent}
        </div>

        <div className="flex h-full flex-col justify-between space-y-4 rounded-2xl bg-white p-4 ring-1 ring-slate-900/[0.04] transition sm:p-5 xl:col-span-4 2xl:col-span-3">
          <div className="space-y-4">
            {/* Header: Title + Global Reset */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/70">
              <div className="flex items-center gap-2 text-[#0b1f4d]">
                <Sliders className="size-4" strokeWidth={1.9} />
                <span className="text-sm font-semibold">{xc.filter}</span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="tp-icon-btn inline-flex size-8 items-center justify-center rounded-xl text-slate-400 hover:bg-white hover:text-[#0b1f4d]"
                title={xc.reset}
                aria-label={xc.reset}
              >
                <RefreshCw className="size-3.5" strokeWidth={2} />
              </button>
            </div>

            {/* Soft icon-led presets */}
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: "standard" as const, label: xc.natural, icon: ImageIcon },
                { id: "bone" as const, label: xc.bone, icon: Activity },
                { id: "endo" as const, label: xc.endo, icon: ZoomIn },
                { id: "invert" as const, label: xc.negative, icon: Eye },
              ].map((item) => {
                  const isActive = activePreset === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleApplyPreset(item.id)}
                      className={`tp-btn inline-flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition ${
                        isActive
                          ? "bg-[#0b1f4d] text-white shadow-md shadow-[#0b1f4d]/20"
                          : "bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.04] hover:bg-slate-100"
                      }`}
                    >
                      <Icon className={`size-3.5 ${isActive ? "text-sky-300" : "text-slate-400"}`} strokeWidth={1.9} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {isActive ? <Check className="size-3.5" strokeWidth={2.4} /> : null}
                    </button>
                  );
                })}
              </div>

            <div className="space-y-3.5 border-t border-slate-200/70 pt-2">
              <InteractiveSlider
                label={xc.zoom}
                icon={<ZoomIn className="size-3.5 text-slate-400" />}
                value={settings.zoom}
                min={100}
                max={300}
                step={5}
                unit="%"
                onChange={(val) => setSettings((prev) => ({ ...prev, zoom: val }))}
              />
              <InteractiveSlider
                label={xc.brightness}
                icon={<Eye className="size-3.5 text-slate-400" />}
                value={settings.brightness}
                min={50}
                max={180}
                step={5}
                unit="%"
                onChange={(val) => {
                  setActivePreset("custom");
                  setSettings((prev) => ({ ...prev, brightness: val }));
                }}
              />
              <InteractiveSlider
                label={xc.contrast}
                icon={<Activity className="size-3.5 text-slate-400" />}
                value={settings.contrast}
                min={50}
                max={220}
                step={5}
                unit="%"
                onChange={(val) => {
                  setActivePreset("custom");
                  setSettings((prev) => ({ ...prev, contrast: val }));
                }}
              />
            </div>
          </div>

          {/* 3. Action Tools Grid */}
          <div className="border-t border-slate-200/70 pt-3">
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    rotation: (prev.rotation + 90) % 360,
                  }))
                }
                className="tp-icon-btn flex h-10 items-center justify-center rounded-xl bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.04] hover:bg-slate-50"
                title="Döndür"
                aria-label="Döndür"
              >
                <RotateCw className="size-4" strokeWidth={1.9} />
              </button>

              <button
                type="button"
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    isFlipped: !prev.isFlipped,
                  }))
                }
                className={`tp-icon-btn flex h-10 items-center justify-center rounded-xl ${
                  settings.isFlipped
                    ? "bg-[#0b1f4d] text-white"
                    : "bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.04] hover:bg-slate-50"
                }`}
                title="Aynala"
                aria-label="Aynala"
              >
                <FlipHorizontal className="size-4" strokeWidth={1.9} />
              </button>

              <button
                type="button"
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    showGrid: !prev.showGrid,
                  }))
                }
                className={`tp-icon-btn flex h-10 items-center justify-center rounded-xl ${
                  settings.showGrid
                    ? "bg-[#0b1f4d] text-white"
                    : "bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.04] hover:bg-slate-50"
                }`}
                title="Izgara"
                aria-label="Izgara"
              >
                <Grid className="size-4" strokeWidth={1.9} />
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="tp-icon-btn flex h-10 items-center justify-center rounded-xl bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.04] hover:bg-slate-50"
                title="İndir"
                aria-label="İndir"
              >
                <Download className="size-4" strokeWidth={1.9} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. FULLSCREEN MEDICAL LIGHTBOX MODAL (Portaled above all chrome) */}
      {/* ============================================================== */}
      {isFullscreen &&
        hasPhotos &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-xl flex flex-col p-3 sm:p-5 text-white"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsFullscreen(false);
            }}
          >
            {/* Fullscreen Header */}
            <div className="flex items-center justify-between gap-3 pb-3 px-2 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="size-2 shrink-0 rounded-full bg-emerald-400 animate-pulse" />
                <h3 className="text-sm font-bold text-white flex items-center gap-2 truncate">
                  <span className="truncate">{patientName}</span>
                  <span className="hidden font-normal text-slate-400 sm:inline">•</span>
                  <span className="hidden shrink-0 text-blue-400 sm:inline">Radyografi İnceleme</span>
                  {filmList.length > 1 && (
                    <span className="text-xs font-mono font-bold text-slate-400 shrink-0">
                      ({activeFilmIndex + 1}/{filmList.length})
                    </span>
                  )}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
                >
                  <RefreshCw className="size-3.5" />
                  <span className="hidden sm:inline">Sıfırla</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-rose-600 text-white text-xs font-semibold border border-white/15 transition cursor-pointer"
                  title="Kapat (Esc)"
                >
                  <X className="size-4" />
                  <span>Kapat</span>
                </button>
              </div>
            </div>

            {/* Fullscreen Viewport Area */}
            <div className="flex-1 min-h-0 my-3 overflow-hidden flex items-center justify-center">
              {ViewportContent}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
