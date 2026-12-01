"use client";

import { useToastStore } from "@/store/toastStore";

export default function Toast() {
  const visible = useToastStore((s) => s.visible);
  const message = useToastStore((s) => s.message);
  if (!visible || !message) return null;
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-[calc(4.5rem+var(--safe-top))] z-[80] flex justify-center px-4"
    >
      <p className="rounded-full border border-border bg-white px-4 py-2.5 text-sm font-semibold text-foreground shadow-lg animate-overlay-in">
        {message}
      </p>
    </div>
  );
}
