"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { journalEntries } from "@/data/content";

export default function JournalCatalog() {
  const tags = useMemo(() => {
    const set = new Set<string>();
    for (const entry of journalEntries) {
      for (const tag of entry.tags) set.add(tag);
    }
    return ["전체", ...Array.from(set)] as string[];
  }, []);
  const [active, setActive] = useState("전체");

  const filtered =
    active === "전체"
      ? journalEntries
      : journalEntries.filter((e) =>
          (e.tags as readonly string[]).includes(active),
        );

  return (
    <div>
      <div className="mt-6 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setActive(tag)}
            aria-pressed={active === tag}
            className={`h-9 rounded-full px-3.5 text-sm font-semibold ${
              active === tag
                ? "bg-deep-red text-white"
                : "border border-border bg-white text-foreground hover:bg-warm-beige"
            }`}
          >
            {tag === "전체" ? "전체" : `#${tag}`}
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted" aria-live="polite">
        {filtered.length}건
        {active !== "전체" ? ` · #${active}` : ""}
      </p>

      <div className="mt-6 grid gap-8 sm:grid-cols-2">
        {filtered.map((entry) => (
          <article
            key={entry.id}
            className="group overflow-hidden border border-border bg-white transition-shadow duration-300 hover:shadow-md"
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <Image
                src={entry.image}
                alt={entry.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, 50vw"
              />
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-xs font-semibold text-muted">{entry.date}</p>
              <h2 className="mt-2 text-lg font-bold text-foreground transition-colors group-hover:text-deep-red">
                {entry.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {entry.summary}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {entry.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setActive(tag)}
                    className="rounded-full bg-warm-beige px-2.5 py-1 text-xs font-medium text-forest-green hover:bg-forest-green/10"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
