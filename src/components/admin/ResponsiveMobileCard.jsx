"use client";

import React, { useState } from "react";

/**
 * Reusable 3-Tier Responsive Mobile Card (MUI Responsive Mobile Cards pattern).
 * - Tier 1: Left avatar/icon, bold truncated title (tap to expand full text), muted monospace subtitle, right pill badge.
 * - Tier 2: Key-value metadata rows separated by dashed top/bottom borders.
 * - Tier 3: Right-aligned compact action buttons wrapping cleanly.
 */
export function ResponsiveMobileCard({
  avatar,
  title,
  subtitle,
  badge,
  rows = [],
  actions,
  children,
}) {
  const [titleExpanded, setTitleExpanded] = useState(false);

  return (
    <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-3.5 space-y-3">
      {/* Tier 1: Header Row */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          {avatar && <div className="shrink-0">{avatar}</div>}
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setTitleExpanded((prev) => !prev)}
              title={typeof title === "string" ? title : undefined}
              className={`text-left text-sm font-bold text-slate-900 dark:text-white leading-snug block w-full cursor-pointer ${
                titleExpanded ? "break-words" : "truncate"
              }`}
            >
              {title}
            </button>
            {subtitle && (
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-300 truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {badge && <div className="shrink-0">{badge}</div>}
      </div>

      {/* Tier 2: Key-Value Data Rows */}
      {rows.length > 0 && (
        <div className="py-2.5 border-y border-dashed border-slate-200 dark:border-slate-700/80 space-y-1.5">
          {rows.map((row, idx) => (
            <div
              key={`${row.label}-${idx}`}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <span className="text-slate-500 dark:text-slate-300 shrink-0">
                {row.label}
              </span>
              <span className="font-bold text-slate-900 dark:text-white text-right truncate">
                {row.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Optional expanded details slot */}
      {children}

      {/* Tier 3: Actions Footer */}
      {actions && (
        <div className="flex flex-wrap items-center justify-end gap-1.5 pt-0.5">
          {actions}
        </div>
      )}
    </div>
  );
}
