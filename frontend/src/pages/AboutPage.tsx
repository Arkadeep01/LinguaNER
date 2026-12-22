export function AboutPage() {
  const objectives = [
    'Build a unified NLP pipeline capable of identifying six named entity types across Hindi (Devanagari) and Urdu (Nastaliq).',
    'Support authentic bidirectional rendering (LTR for Devanagari, RTL for Nastaliq) without corrupting entity span boundaries.',
    'Provide an accessible, presentation-ready visual interface to inspect highlighted entities, confidence values, and error patterns.',
    'Decouple the frontend presentation layer from model inference so a Python Flask or FastAPI backend can be integrated cleanly.',
  ];

  const technologies = [
    { category: 'Frontend UI', stack: 'React 19, TypeScript, Tailwind CSS, Lucide React icons' },
    { category: 'Script & Typography', stack: 'Noto Sans Devanagari (LTR), Noto Nastaliq Urdu (RTL), Plus Jakarta Sans, IBM Plex Mono' },
    { category: 'Planned Backend', stack: 'Python, FastAPI / Flask, REST API (POST /api/analyze)' },
    { category: 'Planned NLP Stack', stack: 'PyTorch, Hugging Face Transformers (XLM-RoBERTa / MuRIL), seqeval' },
  ];

  const futureImprovements = [
    {
      title: 'Live backend inference',
      detail: 'Connect POST /api/analyze to a GPU/CPU-hosted FastAPI service serving the fine-tuned Hindi-Urdu NER checkpoint.',
    },
    {
      title: 'Code-mixed Hinglish & Urdu-English support',
      detail: 'Expand evaluation to handle social media text mixing Devanagari, Nastaliq, and Roman scripts inside a single sentence.',
    },
    {
      title: 'Batch document upload & annotation export',
      detail: 'Support uploading TXT/CSV corpora and exporting BIO-tagged CoNLL files for iterative human-in-the-loop correction.',
    },
    {
      title: 'Active error analysis & confidence calibration',
      detail: 'Add side-by-side ground-truth comparison and temperature scaling for more reliable entity probability calibration.',
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-indigo-600">
          Academic NLP project
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          About LinguaNER
        </h1>
        <p className="mt-3 max-w-3xl text-base sm:text-lg leading-relaxed text-slate-700">
          &ldquo;An NLP-based multilingual Named Entity Recognition system designed to identify and classify named entities in Hindi and Urdu text using machine learning and deep learning techniques.&rdquo;
        </p>
      </div>

      {/* Problem Statement & Motivation */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Problem statement
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Hindi and Urdu are among the most widely spoken languages worldwide, yet high-quality Named Entity Recognition systems remain comparatively under-resourced. Differing writing systems (Devanagari vs. Nastaliq), absence of capitalization cues, free word order, and complex inflectional morphology make rule-based extraction brittle.
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Research motivation
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Because Hindi and Urdu share core grammar and vocabulary despite divergent scripts, multilingual transformers offer a promising avenue for cross-lingual transfer. LinguaNER provides a transparent visual workspace to demonstrate predictions, compare class-level behavior, and support academic evaluation presentations.
          </p>
        </section>
      </div>

      {/* Project Objectives */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Project objectives
        </h2>
        <ol className="mt-4 divide-y divide-slate-100">
          {objectives.map((objective, idx) => (
            <li key={objective} className="flex gap-4 py-3.5 text-sm text-slate-700">
              <span className="font-mono text-xs font-semibold text-indigo-600 pt-0.5 tabular-nums">
                0{idx + 1}
              </span>
              <span className="leading-relaxed">{objective}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Technologies Used */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Technologies used
        </h2>
        <dl className="mt-4 divide-y divide-slate-100">
          {technologies.map((tech) => (
            <div
              key={tech.category}
              className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4"
            >
              <dt className="text-sm font-medium text-slate-900">{tech.category}</dt>
              <dd className="sm:col-span-2 text-sm text-slate-600">{tech.stack}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Future Improvements */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Future improvements
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {futureImprovements.map((item) => (
            <div key={item.title} className="space-y-1">
              <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
