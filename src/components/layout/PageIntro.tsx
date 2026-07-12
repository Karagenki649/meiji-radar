import type { ReactNode } from "react";

interface PageIntroProps {
  title: string;
  description: string;
  count?: number;
  accent?: "blue" | "cyan" | "violet" | "orange" | "emerald";
  actions?: ReactNode;
}

const accentClass = {
  blue: "bg-brand-500",
  cyan: "bg-cyan-500",
  violet: "bg-violet-500",
  orange: "bg-orange-500",
  emerald: "bg-emerald-500"
};

export default function PageIntro({ title, description, count, accent = "blue", actions }: PageIntroProps) {
  return (
    <section className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          <span className={`h-6 w-1 rounded-full ${accentClass[accent]}`} aria-hidden="true" />
          <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">{title}</h1>
          {typeof count === "number" && <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600">{count} 只</span>}
        </div>
        <p className="mt-2 pl-4 text-sm text-slate-500">{description}</p>
      </div>
      {actions}
    </section>
  );
}
