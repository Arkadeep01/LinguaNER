import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  ENTITY_LABELS,
  ENTITY_META,
  type AnalysisHistoryItem,
  type EntityLabel,
  type LanguageCode,
} from '../types/ner';

interface EntityExplorerPageProps {
  history: AnalysisHistoryItem[];
}

export function EntityExplorerPage({ history }: EntityExplorerPageProps) {
  const [query, setQuery] = useState('');
  const [labelFilter, setLabelFilter] = useState<EntityLabel | 'ALL'>('ALL');
  const [langFilter, setLangFilter] = useState<LanguageCode | 'ALL'>('ALL');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const flat = history.flatMap((run) =>
      run.entities.map((entity, i) => ({
        id: `${run.id}-${i}`,
        text: entity.text,
        label: entity.label,
        language: run.language,
        confidence: Math.round(entity.confidence * 100),
        timestamp: run.timestamp,
      })),
    );

    return flat.filter((item) => {
      if (labelFilter !== 'ALL' && item.label !== labelFilter) return false;
      if (langFilter !== 'ALL' && item.language !== langFilter) return false;
      if (!q) return true;
      return item.text.toLowerCase().includes(q) || item.label.toLowerCase().includes(q);
    });
  }, [history, query, labelFilter, langFilter]);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Entity Explorer
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Filter entities extracted during this session.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search extracted entities..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value as LanguageCode | 'ALL')}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
        >
          <option value="ALL">All languages</option>
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="bn">Bengali</option>
          <option value="ta">Tamil</option>
          <option value="mr">Marathi</option>
        </select>
        <select
          value={labelFilter}
          onChange={(e) => setLabelFilter(e.target.value as EntityLabel | 'ALL')}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
        >
          <option value="ALL">All types</option>
          {ENTITY_LABELS.map((label) => (
            <option key={label} value={label}>
              {ENTITY_META[label].label}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {rows.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">
            No entities match the current session/filters.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-500">
                <th className="px-5 py-3">Entity</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Language</th>
                <th className="px-5 py-3 text-right">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-3 font-medium">{item.text}</td>
                  <td className="px-5 py-3 font-mono text-xs">{item.label}</td>
                  <td className="px-5 py-3 text-xs">{item.language}</td>
                  <td className="px-5 py-3 text-right font-mono text-xs">{item.confidence}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
