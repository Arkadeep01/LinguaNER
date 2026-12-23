import { ANALYZE_ENDPOINT } from "../services/nerApi";
import { ENTITY_LABELS, ENTITY_META } from "../types/ner";

export function ModelInfoPage() {
  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-medium text-indigo-600">
          Active 5-language inference configuration
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Model Information
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">
          Multilingual NER pipeline serving English (spaCy) and Bengali, Tamil,
          Hindi, and Marathi (Hugging Face token-classification) behind Flask.
        </p>
      </div>

      {/* Model Version Highlight Strip */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Model Version</p>
            <p className="mt-1 text-base font-semibold text-slate-900 font-mono">
              v0.2.0-multi
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Target Languages
            </p>
            <p className="mt-1 text-base font-semibold text-slate-900">
              EN · BN · TA · HI · MR
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Entity Classes</p>
            <p className="mt-1 text-base font-semibold text-slate-900 font-mono tabular-nums">
              6 types · 13 BIO tags
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Inference Contract
            </p>
            <p className="mt-1 text-base font-semibold text-slate-900 font-mono">
              POST {ANALYZE_ENDPOINT}
            </p>
          </div>
        </div>
      </section>

      {/* Named Entity Categories */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Named entity categories
          </h2>
          <p className="text-xs text-slate-500">
            Normalized six-class annotation taxonomy across all 5 supported
            languages
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="px-6 py-3">Label</th>
                <th className="px-6 py-3">BIO Tags</th>
                <th className="px-6 py-3">Highlight</th>
                <th className="px-6 py-3">Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ENTITY_LABELS.map((label) => {
                const meta = ENTITY_META[label];
                return (
                  <tr key={label} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <span
                        className={`font-mono text-xs font-semibold ${meta.textClass}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                      B-{meta.shortCode} · I-{meta.shortCode}
                    </td>
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2 text-xs text-slate-700">
                        <span
                          className="h-3 w-3 rounded-sm"
                          style={{ backgroundColor: meta.hex }}
                          aria-hidden="true"
                        />
                        {meta.displayName}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">
                      {meta.description}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Backend API Contract */}
      <section className="rounded-xl border border-slate-200 bg-slate-900 text-slate-100 p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="text-base font-semibold text-white">
            Python backend integration contract
          </h2>
          <span className="font-mono text-xs text-indigo-300">
            src/services/nerApi.ts
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-300 max-w-2xl leading-relaxed">
          Live mode is active in{" "}
          <code className="text-indigo-200">src/services/nerApi.ts</code> and
          sends requests to{" "}
          <code className="text-indigo-200">POST {ANALYZE_ENDPOINT}</code>:
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <pre className="overflow-x-auto rounded-lg bg-slate-950/70 p-4 font-mono text-xs text-slate-200 leading-relaxed">
            {`POST /api/analyze
Content-Type: application/json

{
  "text": "नरेंद्र मोदी नई दिल्ली में पहुंचे।",
  "language": "hi"
}`}
          </pre>
          <pre className="overflow-x-auto rounded-lg bg-slate-950/70 p-4 font-mono text-xs text-slate-200 leading-relaxed">
            {`{
  "language": "hi",
  "entities": [
    {
      "text": "नरेंद्र मोदी",
      "label": "PERSON",
      "start": 0,
      "end": 12,
      "confidence": 0.9991
    }
  ]
}`}
          </pre>
        </div>
      </section>
    </div>
  );
}
