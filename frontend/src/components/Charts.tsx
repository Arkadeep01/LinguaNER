import { useState } from 'react';
import { ENTITY_META, type EntityLabel } from '../types/ner';

interface StackedBarRow {
  label: EntityLabel;
  hindi: number;
  urdu: number;
}

export function CorpusDistributionChart({ data }: { data: StackedBarRow[] }) {
  const [hovered, setHovered] = useState<EntityLabel | null>(null);
  const maxTotal = Math.max(...data.map((d) => d.hindi + d.urdu), 1);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-5 text-xs text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-900" aria-hidden="true" />
          Hindi
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" aria-hidden="true" />
          Urdu
        </span>
      </div>

      <div className="space-y-3.5" role="list" aria-label="Entity distribution by language">
        {data.map((item) => {
          const total = item.hindi + item.urdu;
          const hindiPct = (item.hindi / maxTotal) * 100;
          const urduPct = (item.urdu / maxTotal) * 100;
          const isHovered = hovered === item.label;
          const meta = ENTITY_META[item.label];

          return (
            <div
              key={item.label}
              role="listitem"
              tabIndex={0}
              onMouseEnter={() => setHovered(item.label)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(item.label)}
              onBlur={() => setHovered(null)}
              className="group rounded-lg py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-slate-800">{meta.label}</span>
                <span className="font-mono text-xs text-slate-600 tabular-nums">
                  {isHovered
                    ? `HI ${item.hindi.toLocaleString()} · UR ${item.urdu.toLocaleString()} (${total.toLocaleString()})`
                    : total.toLocaleString()}
                </span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-slate-900 transition-opacity duration-150"
                  style={{
                    width: `${hindiPct}%`,
                    opacity: hovered && !isHovered ? 0.45 : 1,
                  }}
                />
                <div
                  className="h-full bg-indigo-500 transition-opacity duration-150"
                  style={{
                    width: `${urduPct}%`,
                    opacity: hovered && !isHovered ? 0.45 : 1,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface SimpleDistributionRow {
  label: EntityLabel;
  count: number;
  percentage: number;
}

export function EntityTypeDistributionList({
  items,
}: {
  items: SimpleDistributionRow[];
}) {
  return (
    <div className="space-y-3" role="list" aria-label="Detected entity type distribution">
      {items.map((item) => {
        const meta = ENTITY_META[item.label];
        return (
          <div key={item.label} role="listitem">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
              <span className="font-mono text-slate-600 tabular-nums">
                {item.count} · {item.percentage}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${item.count > 0 ? Math.max(item.percentage, 3) : 0}%`,
                  backgroundColor: meta.hex,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface ComparisonRow {
  metric: string;
  hindi: number;
  urdu: number;
}

export function LanguageComparisonChart({ data }: { data: ComparisonRow[] }) {
  const [activeMetric, setActiveMetric] = useState<string | null>(null);
  const minVal = 80;
  const range = 100 - minVal;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Y-axis scaled from 80% to 100% to highlight relative variance
        </p>
        <div className="flex items-center gap-4 text-xs text-slate-700">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-900" aria-hidden="true" />
            Hindi (Devanagari)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-violet-600" aria-hidden="true" />
            Urdu (Nastaliq)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 pt-2">
        {data.map((row) => {
          const hindiHeight = Math.max(((row.hindi - minVal) / range) * 100, 6);
          const urduHeight = Math.max(((row.urdu - minVal) / range) * 100, 6);
          const isActive = activeMetric === row.metric;

          return (
            <div
              key={row.metric}
              tabIndex={0}
              onMouseEnter={() => setActiveMetric(row.metric)}
              onMouseLeave={() => setActiveMetric(null)}
              onFocus={() => setActiveMetric(row.metric)}
              onBlur={() => setActiveMetric(null)}
              className={`rounded-lg p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive ? 'bg-slate-50' : ''
              }`}
            >
              <div className="flex h-40 items-end justify-center gap-3 border-b border-slate-200 pb-0">
                <div className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="font-mono text-[11px] font-medium text-slate-700 tabular-nums">
                    {row.hindi.toFixed(1)}%
                  </span>
                  <div
                    className="w-8 rounded-t-md bg-slate-900 transition-opacity duration-150"
                    style={{
                      height: `${hindiHeight}%`,
                      opacity: activeMetric && !isActive ? 0.5 : 1,
                    }}
                  />
                </div>
                <div className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="font-mono text-[11px] font-medium text-violet-700 tabular-nums">
                    {row.urdu.toFixed(1)}%
                  </span>
                  <div
                    className="w-8 rounded-t-md bg-violet-600 transition-opacity duration-150"
                    style={{
                      height: `${urduHeight}%`,
                      opacity: activeMetric && !isActive ? 0.5 : 1,
                    }}
                  />
                </div>
              </div>
              <p className="mt-2.5 text-center text-xs font-medium text-slate-700">
                {row.metric}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
