"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

const NAVBAR_OFFSET = -64; // Matches fixed h-16 navbar

export function lockLenis() {
  window.dispatchEvent(new CustomEvent("lenis:lock"));
}

export function unlockLenis() {
  window.dispatchEvent(new CustomEvent("lenis:unlock"));
}

export default function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef(null);
  const lockCountRef = useRef(0);

  // 1. Initialize Lenis, anchor clicks, and lock/unlock listeners
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
      anchors: {
        offset: NAVBAR_OFFSET,
      },
    });

    lenisRef.current = lenis;

    const onAnchorClick = (event) => {
      const anchor = event.target.closest('a[href*="#"]');
      if (!anchor) return;

      const url = new URL(anchor.href, window.location.origin);
      if (url.pathname !== window.location.pathname || !url.hash) return;

      const target = document.querySelector(url.hash);
      if (!target) return;

      event.preventDefault();
      lenis.scrollTo(target, { offset: NAVBAR_OFFSET });
    };

    const onLock = () => {
      lockCountRef.current += 1;
      lenis.stop();
    };

    const onUnlock = () => {
      lockCountRef.current = Math.max(0, lockCountRef.current - 1);
      if (lockCountRef.current === 0) {
        lenis.start();
      }
    };

    document.addEventListener("click", onAnchorClick);
    window.addEventListener("lenis:lock", onLock);
    window.addEventListener("lenis:unlock", onUnlock);

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    rafId = requestAnimationFrame(raf);

    return () => {
      document.removeEventListener("click", onAnchorClick);
      window.removeEventListener("lenis:lock", onLock);
      window.removeEventListener("lenis:unlock", onUnlock);
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      lockCountRef.current = 0;
    };
  }, []);

  // 2. Sync scroll position on route changes (and reset lock if navigated while open)
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    lockCountRef.current = 0;
    lenis.start();

    const hash = window.location.hash;
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        lenis.scrollTo(target, { offset: NAVBAR_OFFSET, immediate: true });
        return;
      }
    }

    lenis.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}