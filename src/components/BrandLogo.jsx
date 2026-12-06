import React from "react";

export function BrandLogo({ variant = "auto", compact = false }) {
  const isAlwaysLight = variant === "light";

  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 select-none shrink-0">
      <div
        className={`relative flex items-center justify-center rounded-xl transition-transform shrink-0 ${
          compact ? "h-8 w-8 sm:h-9 sm:w-9" : "h-8 w-8 sm:h-10 sm:w-10"
        } ${
          isAlwaysLight
            ? "bg-white text-[#0B3B8C] shadow-sm"
            : "bg-gradient-to-br from-[#0B3B8C] to-[#1D63DC] dark:from-[#1D63DC] dark:to-[#38BDF8] text-white shadow-md shadow-blue-900/20"
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={compact ? "h-5 w-5 sm:h-6 sm:w-6" : "h-5 w-5 sm:h-7 sm:w-7"}
          aria-hidden="true"
        >
          <path
            d="M12.5 12.5V10.5C12.5 7.46 14.96 5 18 5C21.04 5 23.5 7.46 23.5 10.5V12.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M7.5 13.5C7.68 12.1 8.87 11 10.28 11H25.72C27.13 11 28.32 12.1 28.5 13.5L30 26.5C30.21 28.32 28.79 29.9 26.96 29.9H9.04C7.21 29.9 5.79 28.32 6 26.5L7.5 13.5Z"
            fill="currentColor"
            fillOpacity={isAlwaysLight ? "0.14" : "0.22"}
            stroke="currentColor"
            strokeWidth="2.1"
          />
          <path
            d="M11.5 21.5C14.8 24.4 20.6 23.8 24.5 18.8"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={`font-bold tracking-tight ${
            compact ? "text-base sm:text-lg" : "text-base sm:text-xl"
          } ${
            isAlwaysLight
              ? "text-white"
              : "text-[#0B3B8C] dark:text-white"
          }`}
        >
          HOLLA
        </span>
        <span
          className={`text-[9px] sm:text-[10px] font-semibold tracking-[0.22em] sm:tracking-[0.26em] uppercase mt-0.5 ${
            isAlwaysLight
              ? "text-white/95"
              : "text-[#1D63DC] dark:text-sky-300"
          }`}
        >
          COLLECTIONS
        </span>
      </div>
    </div>
  );
}
