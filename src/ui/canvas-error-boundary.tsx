"use client";

import React from "react";
import { RotateCcw, Sparkles } from "lucide-react";

interface CanvasErrorBoundaryProps {
  readonly children: React.ReactNode;
  readonly fallback?: React.ReactNode | ((retry: () => void) => React.ReactNode);
  readonly dark?: boolean;
  readonly label?: string;
}

interface CanvasErrorBoundaryState {
  readonly hasError: boolean;
  readonly retryKey: number;
}

/**
 * 3D / WebGL bileşenlerini izole eder: GPU bağlamı kaybolduğunda veya
 * model yüklenemediğinde tüm sayfanın çökmesini önler.
 */
export class CanvasErrorBoundary extends React.Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  override state: CanvasErrorBoundaryState = { hasError: false, retryKey: 0 };

  static getDerivedStateFromError(): Partial<CanvasErrorBoundaryState> {
    return { hasError: true };
  }

  override componentDidCatch(error: Error): void {
    if (process.env.NODE_ENV !== "production") {
      console.error("[CanvasErrorBoundary]", error);
    }
  }

  private readonly handleRetry = () => {
    this.setState((prev) => ({ hasError: false, retryKey: prev.retryKey + 1 }));
  };

  override render() {
    if (this.state.hasError) {
      const { fallback, dark = false, label } = this.props;
      if (typeof fallback === "function") {
        return fallback(this.handleRetry);
      }
      if (fallback !== undefined) {
        return fallback;
      }

      return (
        <div
          role="status"
          className={`flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center ${
            dark
              ? "bg-slate-950/90 text-slate-200"
              : "bg-slate-50/90 text-slate-700"
          }`}
        >
          <span
            className={`flex size-11 items-center justify-center rounded-2xl ${
              dark
                ? "bg-white/10 text-sky-300 ring-1 ring-white/15"
                : "bg-blue-50 text-blue-600 ring-1 ring-blue-100"
            }`}
          >
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <div className="max-w-xs space-y-1">
            <p className="text-sm font-semibold">
              {label ?? "3D görünüm geçici olarak duraklatıldı"}
            </p>
            <p
              className={`text-xs leading-relaxed ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Tarayıcı grafik belleği yoğunlaştığında 3D sahne otomatik korunur.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleRetry}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              dark
                ? "bg-white/12 text-white ring-1 ring-white/15 hover:bg-white/20"
                : "bg-[#172647] text-white hover:bg-[#223663]"
            }`}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Tekrar Yükle
          </button>
        </div>
      );
    }

    return <React.Fragment key={this.state.retryKey}>{this.props.children}</React.Fragment>;
  }
}
