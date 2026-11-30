"use client";

import { PageHeaderPortal } from "../header-context-slot";

export function SettingsClient() {
  return (
    <div data-testid="settings-hub">
      <PageHeaderPortal>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">Klinik</p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            Ayarlar
          </h1>
        </div>
      </PageHeaderPortal>
    </div>
  );
}
