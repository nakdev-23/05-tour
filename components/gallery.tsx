"use client";

import * as React from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Images } from "lucide-react";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const openAt = (i: number) => {
    setIndex(i);
    setOpen(true);
  };
  const prev = React.useCallback(
    () => setIndex((i) => (i - 1 + images.length) % images.length),
    [images.length],
  );
  const next = React.useCallback(
    () => setIndex((i) => (i + 1) % images.length),
    [images.length],
  );

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, prev, next]);

  const [main, ...rest] = images;

  return (
    <>
      <div className="grid grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl sm:h-[26rem]">
        <button
          onClick={() => openAt(0)}
          className="group relative col-span-4 row-span-2 h-56 cursor-pointer overflow-hidden sm:col-span-2 sm:h-auto"
        >
          <Image
            src={main}
            alt={`${title} ภาพที่ 1`}
            fill
            priority
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </button>
        {rest.slice(0, 4).map((src, i) => (
          <button
            key={i}
            onClick={() => openAt(i + 1)}
            className="group relative hidden cursor-pointer overflow-hidden sm:block"
          >
            <Image
              src={src}
              alt={`${title} ภาพที่ ${i + 2}`}
              fill
              sizes="25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {i === 3 && images.length > 5 && (
              <span className="absolute inset-0 grid place-items-center bg-[oklch(0.2_0.04_235/0.5)] text-sm font-semibold text-white backdrop-blur-[2px]">
                +{images.length - 5} ภาพ
              </span>
            )}
          </button>
        ))}
        <button
          onClick={() => openAt(0)}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-surface/90 px-3 py-2 text-xs font-medium text-ink shadow-sm backdrop-blur transition-colors hover:bg-surface sm:hidden"
        >
          <Images className="size-4" />
          ดูทั้งหมด {images.length} ภาพ
        </button>
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-[150] flex flex-col bg-[oklch(0.15_0.03_240/0.96)]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="flex items-center justify-between p-4 text-white">
                  <span className="text-sm tnum">
                    {index + 1} / {images.length}
                  </span>
                  <button
                    onClick={() => setOpen(false)}
                    aria-label="ปิดแกลเลอรี"
                    className="grid size-10 cursor-pointer place-items-center rounded-lg text-white transition-colors hover:bg-white/10"
                  >
                    <X className="size-6" />
                  </button>
                </div>
                <div className="relative flex flex-1 items-center justify-center px-4 pb-6">
                  <button
                    onClick={prev}
                    aria-label="ภาพก่อนหน้า"
                    className="absolute left-2 z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
                  >
                    <ChevronLeft className="size-6" />
                  </button>
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    className="relative h-full max-h-[75vh] w-full max-w-4xl"
                  >
                    <Image
                      src={images[index]}
                      alt={`${title} ภาพที่ ${index + 1}`}
                      fill
                      sizes="90vw"
                      className="object-contain"
                    />
                  </motion.div>
                  <button
                    onClick={next}
                    aria-label="ภาพถัดไป"
                    className="absolute right-2 z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
                  >
                    <ChevronRight className="size-6" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
