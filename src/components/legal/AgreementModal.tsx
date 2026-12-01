"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import type { LegalDoc } from "@/data/legal";

export default function AgreementModal({
  doc,
  open,
  onClose,
  onAgree,
}: {
  doc: LegalDoc | null;
  open: boolean;
  onClose: () => void;
  onAgree?: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || !doc) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="닫기"
        className="absolute inset-0 bg-black/45 animate-overlay-in"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="agreement-title"
        className="relative z-10 flex max-h-[88dvh] w-full max-w-lg flex-col border border-border bg-white shadow-2xl animate-sheet-up sm:max-h-[80vh] sm:rounded-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div>
            <h2
              id="agreement-title"
              className="text-lg font-bold text-foreground"
            >
              {doc.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {doc.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-warm-beige"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 text-sm sm:px-5">
          {doc.sections.map((section) => (
            <section key={section.heading}>
              <h3 className="font-semibold text-foreground">{section.heading}</h3>
              <p className="mt-1.5 leading-relaxed text-muted whitespace-pre-wrap">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="flex gap-2 border-t border-border px-4 py-3 sm:px-5 safe-pb">
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 flex-1 items-center justify-center rounded-lg border border-border text-sm font-semibold hover:bg-warm-beige"
          >
            닫기
          </button>
          {onAgree && (
            <button
              type="button"
              onClick={() => {
                onAgree();
                onClose();
              }}
              className="flex h-11 flex-1 items-center justify-center rounded-lg bg-forest-green text-sm font-semibold text-white hover:bg-forest-green-light"
            >
              동의하고 닫기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
