import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Download,
  Loader2,
  ScanText,
  Trash2,
} from 'lucide-react';
import { EntityTypeDistributionList } from '../components/Charts';
import { ANALYZE_ENDPOINT, analyzeText } from '../services/nerApi';
import {
  ENTITY_LABELS,
  ENTITY_META,
  LANGUAGE_META,
  type AnalysisHistoryItem,
  type EntityLabel,
  type EntityPrediction,
  type LanguageCode,
  type TextSegment,
} from '../types/ner';

const SUPPORTED_LANGUAGES: LanguageCode[] = ['en', 'bn', 'ta', 'hi', 'mr'];

interface AnalyzerPageProps {
  language: LanguageCode;
  text: string;
  entities: EntityPrediction[];
  analyzedText: string | null;
  analyzedLanguage: LanguageCode | null;
  resultSource: 'mock' | 'api' | null;
  onLanguageChange: (lang: LanguageCode) => void;
  onTextChange: (value: string) => void;
  onAnalysisComplete: (payload: {
    text: string;
    language: LanguageCode;
    entities: EntityPrediction[];
    source: 'mock' | 'api';
    historyItem: AnalysisHistoryItem;
  }) => void;
  onClearAll: () => void;
}

function segmentText(text: string, entities: EntityPrediction[]): TextSegment[] {
  const sorted = [...entities]
    .filter((e) => e.start >= 0 && e.end > e.start && e.end <= text.length)
    .sort((a, b) => a.start - b.start);

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const entity of sorted) {
    if (entity.start < cursor) continue;
    if (entity.start > cursor) {
      segments.push({
        text: text.slice(cursor, entity.start),
        start: cursor,
        end: entity.start,
      });
    }
    segments.push({
      text: text.slice(entity.start, entity.end),
      start: entity.start,
      end: entity.end,
      entity,
    });
    cursor = entity.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), start: cursor, end: text.length });
  }

  return segments;
}

function avgConfidencePct(entities: EntityPrediction[]): number {
  if (!entities.length) return 0;
  const sum = entities.reduce((acc, item) => acc + item.confidence * 100, 0);
  return sum / entities.length;
}

function buildCsv(entities: EntityPrediction[], lang: LanguageCode): string {
  const header = 'text,label,start,end,confidence,language';
  const rows = entities.map((e) =>
    [
      JSON.stringify(e.text),
      e.label,
      e.start,
      e.end,
      e.confidence.toFixed(4),
      lang,
    ].join(','),
  );
  return [header, ...rows].join('\n');
}

export function AnalyzerPage({
  language,
  text,
  entities,
  analyzedText,
  analyzedLanguage,
  resultSource,
  onLanguageChange,
  onTextChange,
  onAnalysisComplete,
  onClearAll,
}: AnalyzerPageProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLabelFilter, setSelectedLabelFilter] = useState<EntityLabel | 'ALL'>('ALL');
  const [activeEntityIndex, setActiveEntityIndex] = useState<number | null>(null);

  const langMeta = LANGUAGE_META[language];
  const isRtl = langMeta.dir === 'rtl';

  const activeResultLang = analyzedLanguage ?? language;
  const resultLangMeta = LANGUAGE_META[activeResultLang];
  const resultIsRtl = resultLangMeta.dir === 'rtl';

  const segments = useMemo(
    () => (analyzedText ? segmentText(analyzedText, entities) : []),
    [analyzedText, entities],
  );

  const distribution = useMemo(() => {
    const total = Math.max(entities.length, 1);
    return ENTITY_LABELS.map((label) => {
      const count = entities.filter((e) => e.label === label).length;
      return {
        label,
        count,
        percentage: entities.length ? Math.round((count / total) * 1000) / 10 : 0,
      };
    });
  }, [entities]);

  const avgConfidence = useMemo(() => avgConfidencePct(entities), [entities]);

  const filteredEntities = useMemo(() => {
    if (selectedLabelFilter === 'ALL') return entities;
    return entities.filter((e) => e.label === selectedLabelFilter);
  }, [entities, selectedLabelFilter]);

  const handleAnalyze = async () => {
    setError(null);
    if (!text.trim()) {
      setError('Please enter text before analyzing.');
      return;
    }

    setIsLoading(true);
    setActiveEntityIndex(null);
    try {
      const response = await analyzeText({ text, language });
      const snippet = text.trim().length > 42 ? `${text.trim().slice(0, 42)}…` : text.trim();
      const historyItem: AnalysisHistoryItem = {
        id: `run-${Date.now()}`,
        title: `${langMeta.name} · ${snippet}`,
        text,
        language,
        entityCount: response.entities.length,
        avgConfidence: avgConfidencePct(response.entities),
        timestamp: new Date().toLocaleTimeString(),
        entities: response.entities,
      };
      setSelectedLabelFilter('ALL');
      onAnalysisComplete({
        text,
        language,
        entities: response.entities,
        source: response.source ?? 'api',
        historyItem,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze text.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (!entities.length) return;
    const csv = buildCsv(entities, activeResultLang);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `linguaner-entities-${activeResultLang}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            NER Analyzer
          </h1>
          <p className="text-sm text-slate-600">
            Run live named entity extraction across English, Bengali, Tamil, Hindi, and Marathi.
          </p>
        </div>
        <p className="text-xs text-slate-500 font-mono">POST {ANALYZE_ENDPOINT}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 items-stretch">
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 bg-slate-50/60">
            <div className="inline-flex flex-wrap items-center rounded-lg bg-slate-200/70 p-1" role="group">
              {SUPPORTED_LANGUAGES.map((code) => {
                const meta = LANGUAGE_META[code];
                const active = language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      onLanguageChange(code);
                      setError(null);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                      active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {meta.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                onClearAll();
                setError(null);
                setSelectedLabelFilter('ALL');
                setActiveEntityIndex(null);
              }}
              disabled={!text && !analyzedText}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear text
            </button>
          </div>

          <div className="flex-1 p-5 flex flex-col">
            <textarea
              value={text}
              onChange={(e) => {
                onTextChange(e.target.value);
                if (error) setError(null);
              }}
              dir={langMeta.dir}
              lang={language}
              rows={8}
              placeholder={`Paste or type ${langMeta.name} text to analyze...`}
              className={`w-full flex-1 resize-y min-h-[220px] rounded-lg border border-slate-200 bg-slate-50/40 px-4 py-3.5 text-slate-900 ${
                langMeta.fontClass
              } ${isRtl ? 'text-lg text-right' : 'text-base text-left'}`}
            />

            {error && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {text.length.toLocaleString()} characters · {langMeta.script}
              </span>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <ScanText className="h-4 w-4" />
                    Analyze Text
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        <section className="flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 bg-slate-50/60">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Highlighted entity output</h2>
              <p className="text-xs text-slate-500">
                {resultSource === 'api'
                  ? `Live backend prediction · ${resultLangMeta.name}`
                  : 'Awaiting analysis'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!entities.length || isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>

          <div className="flex-1 p-5 flex flex-col justify-between">
            {isLoading ? (
              <div className="py-10 text-center text-xs text-indigo-600">
                Extracting named entities...
              </div>
            ) : analyzedText === null ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No analysis results yet. Enter text and click Analyze Text.
              </div>
            ) : (
              <>
                <div
                  dir={resultLangMeta.dir}
                  lang={activeResultLang}
                  className={`rounded-lg border border-slate-100 bg-slate-50/50 px-5 py-4 ${
                    resultLangMeta.fontClass
                  } ${resultIsRtl ? 'text-right' : 'text-left'}`}
                >
                  {segments.map((seg, idx) => {
                    if (!seg.entity) return <span key={`${seg.start}-${idx}`}>{seg.text}</span>;
                    const meta = ENTITY_META[seg.entity.label];
                    return (
                      <mark
                        key={`${seg.start}-${seg.end}`}
                        className={`inline-flex items-baseline gap-1 rounded-md px-2 mx-0.5 ${meta.highlightClass}`}
                      >
                        <span>{seg.text}</span>
                        <span className={`text-[10px] font-semibold ${meta.textClass}`}>
                          {meta.shortCode}
                        </span>
                      </mark>
                    );
                  })}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-500">Entities detected</p>
                    <p className="mt-0.5 text-xl font-bold font-mono tabular-nums">
                      {entities.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Avg. confidence</p>
                    <p className="mt-0.5 text-xl font-bold font-mono tabular-nums">
                      {entities.length ? `${avgConfidence.toFixed(1)}%` : '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Direction</p>
                    <p className="mt-0.5 text-xl font-bold">{resultIsRtl ? 'RTL' : 'LTR'}</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      {analyzedText !== null && !isLoading && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center gap-1 border-b border-slate-200 px-5 py-3 overflow-x-auto">
              <button
                type="button"
                onClick={() => setSelectedLabelFilter('ALL')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  selectedLabelFilter === 'ALL' ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
              >
                All ({entities.length})
              </button>
              {ENTITY_LABELS.map((label) => {
                const count = entities.filter((e) => e.label === label).length;
                if (!count) return null;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSelectedLabelFilter(label)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                      selectedLabelFilter === label ? 'bg-slate-900 text-white' : 'text-slate-600'
                    }`}
                  >
                    {ENTITY_META[label].shortCode} ({count})
                  </button>
                );
              })}
            </div>

            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-500">
                  <th className="px-5 py-3">Entity</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Span</th>
                  <th className="px-5 py-3 text-right">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEntities.map((entity, idx) => (
                  <tr
                    key={`${entity.start}-${entity.end}-${idx}`}
                    onMouseEnter={() => setActiveEntityIndex(idx)}
                    onMouseLeave={() => setActiveEntityIndex(null)}
                    className={activeEntityIndex === idx ? 'bg-indigo-50/60' : ''}
                  >
                    <td className="px-5 py-3 font-medium">{entity.text}</td>
                    <td className="px-5 py-3 font-mono text-xs">{entity.label}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">
                      [{entity.start}, {entity.end}]
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs">
                      {Math.round(entity.confidence * 100)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Type distribution</h2>
            <EntityTypeDistributionList items={distribution} />
          </section>
        </div>
      )}
    </div>
  );
}