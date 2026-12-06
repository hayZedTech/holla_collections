import React from "react";

export default function AdminLoading() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-8 w-48 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-72 rounded-lg bg-slate-200/80 dark:bg-slate-800/70" />
        </div>
        <div className="h-10 w-36 rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-white dark:bg-[#0F1C34] border border-slate-200/70 dark:border-slate-800 p-5"
          />
        ))}
      </div>

      <div className="h-80 rounded-2xl bg-white dark:bg-[#0F1C34] border border-slate-200/70 dark:border-slate-800" />
    </div>
  );
}
