import { ArrowRight } from 'lucide-react';
import { CorpusDistributionChart } from '../components/Charts';
import {
  ENTITY_LABELS,
  LANGUAGE_META,
  type AnalysisHistoryItem,
  type LanguageCode,
  type PageId,
} from '../types/ner';

const SUPPORTED_LANGUAGES: LanguageCode[] = ['en', 'bn', 'ta', 'hi', 'mr'];

interface DashboardPageProps {
  history: AnalysisHistoryItem[];
  onNavigate: (page: PageId) => void;
  onOpenHistoryItem: (item: AnalysisHistoryItem) => void;
}

export function DashboardPage({
  history,
  onNavigate,
  onOpenHistoryItem,
}: DashboardPageProps) {
  const totalEntities = history.reduce((sum, item) => sum + item.entityCount, 0);

  const langCounts = SUPPORTED_LANGUAGES.reduce<Record<LanguageCode, number>>(
    (acc, code) => {
      acc[code] = history.filter((item) => item.language === code).length;
      return acc;
    },
    { en: 0, bn: 0, ta: 0, hi: 0, mr: 0 },
  );

  const langBreakdownText = SUPPORTED_LANGUAGES
    .map((code) => `${code}: ${langCounts[code]}`)
    .join(' · ');

  const distribution = ENTITY_LABELS.map((label) => {
    const hindi = history.reduce(
      (sum, item) =>
        item.language === 'hi'
          ? sum + item.entities.filter((e) => e.label === label).length
          : sum,
      0,
    );
    const urdu = history.reduce(
      (sum, item) =>
        item.language === 'mr'
          ? sum + item.entities.filter((e) => e.label === label).length
          : sum,
      0,
    );
    const count = history.reduce(
      (sum, item) => sum + item.entities.filter((e) => e.label === label).length,
      0,
    );
    const percentage =
      totalEntities > 0 ? Math.round((count / totalEntities) * 1000) / 10 : 0;

    return { label, hindi, urdu, count, percentage };
  });

  const kpis = [
    {
      label: 'Session texts analyzed',
      value: history.length.toLocaleString(),
      detail: langBreakdownText,
    },
    {
      label: 'Session entities identified',
      value: totalEntities.toLocaleString(),
      detail: 'From live backend runs',
    },
    {
      label: 'Supported languages',
      value: '5 languages',
      detail: 'EN · BN · TA · HI · MR',
    },
    {
      label: 'Span alignment',
      value: 'UTF-16',
      detail: 'JS slice() compatible',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            LinguaNER Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live session telemetry from your 5-language NER backend.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('analyzer')}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Open NER Analyzer
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{kpi.value}</p>
            <p className="mt-1 text-xs text-slate-500">{kpi.detail}</p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          Entity distribution (current session)
        </h2>
        <CorpusDistributionChart data={distribution} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Recent analysis history</h2>
        </div>
        {history.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-slate-500">
            No analyses run yet in this session.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-500">
                <th className="px-6 py-3">Document</th>
                <th className="px-6 py-3">Language</th>
                <th className="px-6 py-3 text-right">Entities</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-3.5 font-medium">{item.title}</td>
                  <td className="px-6 py-3.5 text-xs text-slate-600">
                    {LANGUAGE_META[item.language].name}
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono">{item.entityCount}</td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenHistoryItem(item)}
                      className="text-xs font-medium text-indigo-600 hover:underline"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
