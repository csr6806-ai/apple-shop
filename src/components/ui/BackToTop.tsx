"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

export default function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show) return null;

  return (
    <button
      type="button"
      aria-label="맨 위로"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-[max(5.5rem,calc(var(--safe-bottom)+5rem))] right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-foreground shadow-md transition hover:bg-warm-beige lg:bottom-8 lg:right-8"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
