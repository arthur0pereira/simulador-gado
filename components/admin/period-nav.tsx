import Link from "next/link";
import { PERIODS, type PeriodKey } from "@/lib/period";

/** Filtro de tempo, na URL (?periodo=). */
export function PeriodNav({ path, period }: { path: string; period: PeriodKey }) {
  return (
    <nav aria-label="Período">
      <ul className="bg-surface flex flex-wrap gap-1 rounded-3xl p-1 shadow-sm">
        {PERIODS.map((item) => (
          <li key={item.key} className="flex flex-auto">
            <Link
              href={item.key === "tudo" ? path : `${path}?periodo=${item.key}`}
              replace
              scroll={false}
              aria-current={item.key === period ? "true" : undefined}
              className="aria-[current=true]:bg-accent aria-[current=true]:text-accent-foreground hover:bg-default focus-visible:outline-accent flex min-h-12 flex-1 items-center justify-center rounded-full px-3 font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
