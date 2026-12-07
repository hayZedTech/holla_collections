"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/**
 * Full-screen responsive image preview lightbox (Desktop & Mobile).
 * Always shows the complete uncropped image (object-contain) with multi-image navigation.
 */
export function ImageLightbox({
  images = [],
  initialIndex = 0,
  title = "Product Preview",
  onClose,
}) {
  const validImages = images.filter((img) => img?.url);
  const [index, setIndex] = useState(
    Math.min(Math.max(0, initialIndex), Math.max(0, validImages.length - 1))
  );

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
      if (validImages.length > 1) {
        if (e.key === "ArrowRight") {
          setIndex((i) => (i + 1) % validImages.length);
        } else if (e.key === "ArrowLeft") {
          setIndex((i) => (i - 1 + validImages.length) % validImages.length);
        }
      }
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, validImages.length]);

  if (validImages.length === 0) return null;

  const active = validImages[index];

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-950/92 backdrop-blur-md flex flex-col items-center justify-between p-3 sm:p-6"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="w-full max-w-5xl flex items-center justify-between gap-3 text-white z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-sm sm:text-base font-bold truncate">{title}</p>
          {validImages.length > 1 && (
            <p className="text-xs text-white/80">
              {index + 1} / {validImages.length}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close image preview"
          className="h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Full Image Stage */}
      <div
        className="relative flex-1 w-full max-w-5xl my-3 flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {validImages.length > 1 && (
          <button
            type="button"
            onClick={() =>
              setIndex((i) => (i - 1 + validImages.length) % validImages.length)
            }
            aria-label="Previous image"
            className="absolute left-1 sm:left-3 z-10 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <div className="relative w-full h-[65vh] sm:h-[74vh]">
          <Image
            src={active.url}
            alt={`${title} preview ${index + 1}`}
            fill
            priority
            sizes="100vw"
            className="object-contain"
          />
        </div>

        {validImages.length > 1 && (
          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % validImages.length)}
            aria-label="Next image"
            className="absolute right-1 sm:right-3 z-10 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Bottom Thumbnail Strip */}
      {validImages.length > 1 ? (
        <div
          className="flex items-center gap-2 overflow-x-auto max-w-full py-1 px-2"
          onClick={(e) => e.stopPropagation()}
        >
          {validImages.map((img, i) => (
            <button
              key={img.public_id || img.url}
              type="button"
              onClick={() => setIndex(i)}
              className={`relative h-12 w-12 sm:h-14 sm:w-14 rounded-xl overflow-hidden border-2 bg-white/10 shrink-0 transition-all cursor-pointer ${
                i === index
                  ? "border-sky-400 scale-105"
                  : "border-white/20 opacity-65 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={`Thumbnail ${i + 1}`}
                fill
                sizes="56px"
                className="object-contain p-0.5"
              />
            </button>
          ))}
        </div>
      ) : (
        <p className="text-xs text-white/70">Tap anywhere outside to close</p>
      )}
    </div>
  );
}
