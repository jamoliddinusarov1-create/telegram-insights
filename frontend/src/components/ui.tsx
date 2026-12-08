import { ReactNode } from "react";

export function cn(...c: (string | false | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Panel({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("bg-panel border border-line rounded-2xl p-5 mb-4", className)}>
      {title && <h3 className="text-[15px] font-semibold mb-3">{title}</h3>}
      {children}
    </div>
  );
}

export function StatCard({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="bg-panel border border-line rounded-xl p-4">
      <div className="text-muted text-xs mb-1.5">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}

export function Grid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(170px,1fr))]">{children}</div>;
}

export function Button({ children, onClick, disabled, variant = "primary", className }: {
  children: ReactNode; onClick?: () => void; disabled?: boolean;
  variant?: "primary" | "ghost"; className?: string;
}) {
  const base = "px-4 py-2.5 rounded-xl font-semibold text-sm transition disabled:opacity-50 disabled:cursor-default";
  const styles = variant === "primary"
    ? "bg-accent text-[hsl(var(--bg))] hover:brightness-110"
    : "bg-panel border border-line text-muted hover:text-text";
  return (
    <button className={cn(base, styles, className)} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function Badge({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "on" | "off" | "premium" }) {
  const tones: Record<string, string> = {
    muted: "text-muted border-line",
    on: "text-accent2 border-accent2",
    off: "text-bad border-bad",
    premium: "text-warn border-warn",
  };
  return <span className={cn("inline-block px-2 py-0.5 rounded-full text-[11px] border", tones[tone])}>{children}</span>;
}

export function Yn({ v }: { v: boolean | null }) {
  if (v === null || v === undefined) return <Badge>—</Badge>;
  return <Badge tone={v ? "on" : "off"}>{v ? "✓" : "✗"}</Badge>;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full px-3 py-2.5 bg-panel2 border border-line rounded-xl text-text text-sm outline-none focus:border-accent",
        props.className
      )}
    />
  );
}

export function Spinner() {
  return (
    <span
      className="inline-block w-4 h-4 border-2 border-line rounded-full align-middle"
      style={{ borderTopColor: "hsl(var(--accent))", animation: "spin .8s linear infinite" }}
    />
  );
}

export function Tabs({ tabs, active, onChange }: {
  tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5 mb-4">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            "px-3.5 py-2 rounded-xl text-[13px] border transition",
            active === t.id
              ? "bg-accent text-[hsl(var(--bg))] border-accent font-semibold"
              : "bg-panel text-muted border-line hover:text-text"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function BarList({ items, empty }: { items: [string, number][]; empty: string }) {
  if (!items || !items.length) return <div className="text-muted text-sm">{empty}</div>;
  const max = Math.max(...items.map((i) => i[1])) || 1;
  return (
    <div className="space-y-1.5">
      {items.map(([label, val], i) => (
        <div key={i} className="flex items-center gap-2.5">
          <div className="w-40 shrink-0 text-muted text-xs truncate">{label}</div>
          <div className="flex-1 bg-panel2 rounded-md h-4 overflow-hidden">
            <div
              className="h-full rounded-md"
              style={{ width: `${(val / max) * 100}%`, background: "linear-gradient(90deg,hsl(var(--accent)),hsl(var(--accent2)))" }}
            />
          </div>
          <div className="w-12 text-right text-muted text-xs">{val}</div>
        </div>
      ))}
    </div>
  );
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <table className="w-full text-[13px] border-collapse">
      <thead>
        <tr>
          {head.map((h, i) => (
            <th key={i} className="text-left p-2.5 border-b border-line text-muted font-semibold">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <div className="text-muted text-xs mt-2.5">{children}</div>;
}
