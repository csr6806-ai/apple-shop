"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import {
  loadDaumScript,
  parseDaumAddress,
} from "@/hooks/useDaumPostcode";

interface DaumPostcodeModalProps {
  open: boolean;
  onClose: () => void;
  onComplete: (result: { zipCode: string; address: string }) => void;
}

export default function DaumPostcodeModal({
  open,
  onClose,
  onComplete,
}: DaumPostcodeModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function mountPostcode() {
      try {
        await loadDaumScript();
        if (cancelled || !containerRef.current || !window.daum?.Postcode) return;

        containerRef.current.innerHTML = "";

        const postcode = new window.daum.Postcode({
          oncomplete: (data) => {
            onComplete(parseDaumAddress(data));
            onClose();
          },
          onclose: (state) => {
            if (state === "FORCE_CLOSE") onClose();
          },
          width: "100%",
          height: "100%",
        });

        postcode.embed(containerRef.current);
      } catch (error) {
        console.error(error);
        alert("주소 검색 서비스를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    void mountPostcode();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, onComplete]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-stretch justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="주소 검색 닫기"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="주소 검색"
        className="relative z-10 flex h-[100dvh] w-full max-w-lg flex-col overflow-hidden bg-white shadow-2xl sm:h-[min(600px,90dvh)] sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3 safe-pt">
          <h2 className="text-base font-bold text-foreground">주소 검색</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-warm-beige hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          ref={containerRef}
          className="min-h-0 flex-1 bg-white pb-[var(--safe-bottom)]"
        />
      </div>
    </div>
  );
}
