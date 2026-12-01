"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "/#products", label: "상품" },
  { href: "/#farm", label: "농장" },
  { href: "/#faq", label: "FAQ" },
] as const;

export default function HomeJumpNav() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show) return null;

  return (
    <nav
      aria-label="홈 빠른 이동"
      className="fixed inset-x-0 top-14 z-40 border-b border-border bg-cream/95 px-4 py-1.5 backdrop-blur sm:top-16 print:hidden"
    >
      <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto">
        {LINKS.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              className="inline-flex h-8 items-center rounded-full border border-border bg-white px-3 text-xs font-semibold text-foreground hover:bg-warm-beige"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
