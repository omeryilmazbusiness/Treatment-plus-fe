"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

const emptySubscribe = () => () => {};

/**
 * Mount point for each page's top header in the app header bar.
 * Pages portal their title + actions into #tp-header-context via PageHeaderPortal.
 */
export function HeaderContextSlot() {
  return (
    <div
      id="tp-header-context"
      className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 sm:flex-nowrap sm:gap-3"
    />
  );
}

/**
 * Portals a page's top header content (title, eyebrow, action buttons)
 * into the persistent top bar (#tp-header-context).
 */
export function PageHeaderPortal({ children }: { children: ReactNode }) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) return null;
  const mount = document.getElementById("tp-header-context");
  if (!mount) return null;
  return createPortal(children, mount);
}
