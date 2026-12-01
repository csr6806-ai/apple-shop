"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";
import { useToastStore } from "@/store/toastStore";

export default function ProductShareButton({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  const showToast = useToastStore((s) => s.show);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    const shortText =
      text.length > 90 ? `${text.slice(0, 87).trim()}…` : text;
    try {
      if (navigator.share) {
        await navigator.share({ title, text: shortText, url });
        return;
      }
    } catch {
      /* cancelled */
    }
    try {
      await navigator.clipboard.writeText(`${title}\n${url}`);
      setCopied(true);
      showToast("링크를 복사했습니다");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast("링크 복사에 실패했습니다");
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold text-foreground hover:bg-warm-beige"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-forest-green" />
      ) : (
        <Share2 className="h-3.5 w-3.5" />
      )}
      {copied ? "복사됨" : "공유"}
    </button>
  );
}
