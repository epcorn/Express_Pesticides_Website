"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useEffect } from "react";
import { lockLenis, unlockLenis } from "@/components/SmoothScroll";

const BookServiceModal = dynamic(
  () => import("./BookServiceModal"),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
        <div className="rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-xl">
          Loading booking form...
        </div>
      </div>
    ),
  }
);

export default function LazyBookServiceModal() {
  const [isOpen, setIsOpen] = useState(false);

  // Inside your booking modal component:
  useEffect(() => {
    if (!isOpen) return;
    lockLenis();
    return () => unlockLenis();
  }, [isOpen]);
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed top-1/2 -translate-y-1/2 right-0 z-40 bg-blue-600 text-white font-bold py-3 px-4 rounded-l-lg shadow-lg hover:bg-blue-700 transition-all cursor-pointer"
        style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
      >
        Book a Service
      </button>

      {isOpen && (
        <BookServiceModal
          isOpen
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
