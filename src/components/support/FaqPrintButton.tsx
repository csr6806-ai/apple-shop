"use client";

export default function FaqPrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="h-10 rounded-lg border border-border bg-white px-4 text-sm font-semibold text-foreground hover:bg-warm-beige print:hidden"
    >
      FAQ 인쇄
    </button>
  );
}
