"use client";

/**
 * Mount point for page-specific soft meta in the fixed app header
 * (back / table / patient · plan / save). Pages portal into #tp-header-context.
 */
export function HeaderContextSlot() {
  return (
    <div
      id="tp-header-context"
      className="flex min-w-0 items-center gap-0.5 empty:hidden sm:gap-1"
    />
  );
}
