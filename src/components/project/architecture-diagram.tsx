import { ArrowDown } from "lucide-react";

const LAYERS = [
  {
    name: "Web client",
    detail: "Chat, live progress, citations, evidence and trace inspector, autocomplete",
  },
  {
    name: "API layer",
    detail: "A relational store holds conversations, traces and feedback",
    link: "REST + Server-Sent Events",
  },
  {
    name: "Workflow engine",
    detail: "A state graph: route, resolve terms, plan, dispatch, synthesize, finalize",
  },
];

const SERVICES = [
  ["Semantic catalog", "Live schema, profiles, glossary"],
  ["Retrieval tools", "Vector, full-text, traversal, templates, docs"],
  ["Query safety layer", "Static analysis, value gate, plan check, limits"],
  ["Claim verification", "Deterministic, no model call"],
];

const BACKENDS = [
  "Property graph with vector and full-text indexes (read-only)",
  "Managed LLMs",
  "Managed embedding model",
  "Internal documentation",
];

const box = "rounded-xl border border-border bg-card p-3";

function Arrow({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-1 text-xs text-muted-foreground">
      <ArrowDown className="size-4" aria-hidden />
      {label}
    </div>
  );
}

export function ArchitectureDiagram() {
  return (
    <figure className="not-prose my-8">
      {LAYERS.map((layer, i) => (
        <div key={layer.name}>
          {i > 0 && <Arrow label={layer.link} />}
          <div className={box}>
            <p className="text-sm font-semibold text-foreground">{layer.name}</p>
            <p className="text-xs text-muted-foreground">{layer.detail}</p>
          </div>
        </div>
      ))}
      <Arrow />
      <div className="grid gap-2 sm:grid-cols-2">
        {SERVICES.map(([name, detail]) => (
          <div key={name} className={box}>
            <p className="text-sm font-semibold text-foreground">{name}</p>
            <p className="text-xs text-muted-foreground">{detail}</p>
          </div>
        ))}
      </div>
      <Arrow label="through ports and adapters" />
      <div className="grid grid-cols-2 gap-2">
        {BACKENDS.map((name) => (
          <div
            key={name}
            className="rounded-xl border border-dashed border-border p-3 text-xs text-foreground"
          >
            {name}
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted-foreground">
        A separate ingestion pipeline writes the graph; the assistant only reads it.
      </figcaption>
    </figure>
  );
}
