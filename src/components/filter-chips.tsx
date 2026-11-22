"use client";

import { useEffect, useRef, useState } from "react";

type FilterGroup = { name: string; slug: string; count: number };

export default function FilterChips({
  groups,
  onChange,
  allLabel = "Усі",
}: {
  groups: FilterGroup[];
  onChange: (active: string | null) => void;
  /** Підпис першого чіпа («Усі» / «All») — локалізується батьком. */
  allLabel?: string;
}) {
  const [active, setActive] = useState<string | null>(null);

  const handleSelect = (slug: string | null) => {
    setActive(slug);
    onChange(slug);
  };

  return (
    <div
      role="group"
      aria-label="Фільтр за темою"
      className="flex flex-wrap gap-2"
    >
      <button
        type="button"
        aria-pressed={active === null}
        onClick={() => handleSelect(null)}
        className={`rounded-full border px-3.5 py-2 text-[11px] font-semibold tracking-[0.08em] transition-colors ${
          active === null
            ? "border-ink bg-ink text-paper"
            : "border-line bg-paper text-ink hover:border-line-strong"
        }`}
      >
        {allLabel}
      </button>
      {groups.map((g) => (
        <button
          key={g.slug}
          type="button"
          aria-pressed={active === g.slug}
          onClick={() => handleSelect(g.slug)}
          className={`rounded-full border px-3.5 py-2 text-[11px] font-semibold tracking-[0.08em] transition-colors ${
            active === g.slug
              ? "border-accent bg-accent-solid text-on-accent"
              : "border-line bg-paper text-ink hover:border-line-strong"
          }`}
        >
          {g.name}{" "}
          <span className="ml-1 opacity-50">({g.count})</span>
        </button>
      ))}
    </div>
  );
}
