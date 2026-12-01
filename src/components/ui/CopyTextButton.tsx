"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useToastStore } from "@/store/toastStore";

export default function CopyTextButton({
  value,
  label = "복사",
  className = "",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const showToast = useToastStore((s) => s.show);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      showToast("복사했습니다");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      showToast("복사에 실패했습니다");
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex items-center gap-1 rounded-md border border-border bg-white px-2 py-1 text-[11px] font-semibold text-foreground hover:bg-warm-beige ${className}`}
    >
      {copied ? (
        <Check className="h-3 w-3 text-forest-green" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
      {copied ? "복사됨" : label}
    </button>
  );
}
