"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";

// Invented data for a fictional help-desk product.
const EVIDENCE = [
  { key: "LD-104", text: "LD-104 · handled by Asha · 2 days" },
  { key: "LD-219", text: "LD-219 · handled by Bruno · 5 days" },
  { key: "LD-377", text: "LD-377 · handled by Mei · 3 days" },
];

const ALL = EVIDENCE.map((row) => row.key);

const CLAIMS = [
  { text: "Three similar issues were found.", uses: ALL, ok: true },
  { text: "LD-104 was handled by Asha in 2 days.", uses: ["LD-104"], ok: true },
  { text: "Together they took 10 days.", uses: ALL, ok: true },
  { text: "Mei resolved LD-377 in 1 day.", uses: ["LD-377"], ok: false },
];

const label =
  "text-xs font-semibold uppercase tracking-wider text-muted-foreground";

export function ClaimCheck() {
  const [active, setActive] = useState(3);
  const claim = CLAIMS[active];

  return (
    <div className="not-prose my-8 rounded-xl border border-border p-4">
      <p className={label}>Draft answer: select a claim</p>
      <div className="mt-2 flex flex-col gap-1.5">
        {CLAIMS.map((c, i) => (
          <button
            key={c.text}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={cn(
              "flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm text-foreground",
              i === active ? "border-primary" : "border-border"
            )}
          >
            <span>{c.text}</span>
            <span
              className={cn(
                "shrink-0 text-xs font-medium",
                c.ok
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-amber-600 dark:text-amber-400"
              )}
            >
              {c.ok ? "Supported" : "Unverified"}
            </span>
          </button>
        ))}
      </div>
      <p className={cn(label, "mt-4")}>Retrieved evidence</p>
      <ul className="mt-2 flex flex-col gap-1.5 font-mono text-xs">
        {EVIDENCE.map((row) => (
          <li
            key={row.key}
            className={cn(
              "rounded-lg border px-3 py-2 transition-colors",
              claim.uses.includes(row.key)
                ? "border-primary bg-muted text-foreground"
                : "border-border text-muted-foreground"
            )}
          >
            {row.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
