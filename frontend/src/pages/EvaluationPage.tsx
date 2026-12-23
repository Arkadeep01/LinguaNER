
// src/pages/EvaluationPage.tsx
export function EvaluationPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Evaluation Metrics
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          No evaluation report has been loaded yet for English (en), Bengali (bn), Tamil (ta), Hindi (hi), and Marathi (mr). Connect a backend evaluation endpoint in a later step to display real Precision, Recall, F1, and confusion matrices.
        </p>
      </div>
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        Waiting for live seqeval output.
      </div>
    </div>
  );
}
