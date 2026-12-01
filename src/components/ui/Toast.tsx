"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useRef, useState } from "react";
import { useToastStore } from "@/store/toastStore";

export default function Toast() {
  const visible = useToastStore((s) => s.visible);
  const message = useToastStore((s) => s.message);
  const action = useToastStore((s) => s.action);
  const hide = useToastStore((s) => s.hide);
  const startY = useRef(0);
  const [offsetY, setOffsetY] = useState(0);

  if (!visible || !message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 top-[calc(4.5rem+var(--safe-top))] z-[80] flex justify-center px-4"
    >
      <div
        className="flex max-w-md touch-pan-y items-center gap-2 rounded-full border border-border bg-white py-2 pl-4 pr-2 text-sm font-semibold text-foreground shadow-lg animate-overlay-in"
        style={{
          transform: `translateY(${offsetY}px)`,
          opacity: Math.max(0.35, 1 - Math.abs(offsetY) / 80),
        }}
        onTouchStart={(e) => {
          startY.current = e.touches[0].clientY;
        }}
        onTouchMove={(e) => {
          const dy = e.touches[0].clientY - startY.current;
          setOffsetY(Math.min(0, dy));
        }}
        onTouchEnd={() => {
          if (offsetY < -36) hide();
          setOffsetY(0);
        }}
        onTouchCancel={() => setOffsetY(0)}
      >
        <p className="min-w-0 flex-1 truncate">{message}</p>
        {action?.href ? (
          <Link
            href={action.href}
            onClick={hide}
            className="shrink-0 rounded-full bg-deep-red px-3 py-1.5 text-xs font-bold text-white"
          >
            {action.label}
          </Link>
        ) : action?.onClick ? (
          <button
            type="button"
            onClick={() => {
              action.onClick?.();
              hide();
            }}
            className="shrink-0 rounded-full bg-deep-red px-3 py-1.5 text-xs font-bold text-white"
          >
            {action.label}
          </button>
        ) : null}
        <button
          type="button"
          onClick={hide}
          aria-label="알림 닫기"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-warm-beige hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
