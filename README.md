<div align="center">

# LinguaNER

**Multilingual Named Entity Recognition Studio for English, Bengali, Tamil, Hindi & Marathi**

[![Backend](https://img.shields.io/badge/API-Live%20on%20Render-00C7B7?style=for-the-badge)](https://linguaner.onrender.com/health)
[![Frontend](https://img.shields.io/badge/UI-React%20%2B%20Vite%20%2B%20TS-3178C6?style=for-the-badge)](#frontend-setup)
[![Taxonomy](https://img.shields.io/badge/Entities-6%20Normalized%20Classes-6366F1?style=for-the-badge)](#entity-taxonomy)

*Interactive span highlighting, UTF-16 offset alignment, corpus analytics, and one-click CSV exports across five scripts.*

</div>

---

## Highlights

- **5-Language NER Pipeline:** Analyze text in **English (`en`)**, **Bengali (`bn`)**, **Tamil (`ta`)**, **Hindi (`hi`)**, and **Marathi (`mr`)** through a unified `/api/analyze` contract.
- **Precision Span Rendering:** UTF-16 code-unit character offsets keep `<mark>` highlights aligned across Indic vowel signs and combining marks.
- **Normalized 6-Class Taxonomy:** Maps model predictions into `PERSON`, `LOCATION`, `ORGANIZATION`, `DATE`, `TIME`, and `MISC`.
- **Analytics & Explorer Views:** Includes an interactive **Analyzer**, a **Dashboard** with distribution charts and session history, an **Entity Explorer**, and **Model Info**.
- **Export Ready:** Download extracted entities as CSV straight from the workspace.

---

## Architecture

```text
+-----------------------------------+        HTTPS / JSON        +----------------------------------------+
|       React + Vite + TS UI        |  ------------------------->  |        Flask + Gunicorn API            |
|  - AnalyzerPage & DashboardPage   |  POST /api/analyze           |  - MultilingualNEREngine               |
|  - CorpusDistributionChart        |  <-------------------------  |  - spaCy (en_core_web_sm)              |
|  - VITE_NER_API_URL               |  UTF-16 spans + confidences  |  - XLM-RoBERTa (Davlan NER-HRL, CPU)   |
+-----------------------------------+                              +----------------------------------------+
                 |                                                                     |
          Vercel / Netlify                                                    Render (Docker / Gunicorn)
```

---

## Entity Taxonomy

| Label | Description |
| :--- | :--- |
| `PERSON` | Individuals, public figures, and named roles |
| `LOCATION` | Cities, states, regions, landmarks, and bodies of water |
| `ORGANIZATION` | Companies, institutions, agencies, and universities |
| `DATE` | Calendar dates, festivals, and relative day expressions |
| `TIME` | Clock times and time-of-day phrases |
| `MISC` | Events, nationalities, titles, and other named entities |

---

## Repository Layout

```text
LinguaNER/
├── Dockerfile                 # Container build (pre-caches spaCy & XLM-RoBERTa)
├── NER/
│   ├── app.py                 # Flask app, CORS config, /health & /api/analyze
│   └── requirements.txt       # Python & CPU PyTorch dependencies
└── frontend/
    ├── src/
    │   ├── pages/             # AnalyzerPage, DashboardPage, EntityExplorerPage, ModelInfoPage
    │   ├── components/        # Charts, entity cards, highlighters
    │   └── services/          # nerApi.ts (VITE_NER_API_URL client)
    └── package.json
```

---

## Quick Start

### 1. Backend (Flask + Gunicorn)

```bash
cd NER
python -m venv .ner-venv
# Windows PowerShell: .\.ner-venv\Scripts\Activate.ps1
# macOS/Linux:        source .ner-venv/bin/activate

pip install -r requirements.txt
python -m spacy download en_core_web_sm
```

Run locally:

```bash
gunicorn -w 1 --threads 4 --timeout 120 -b 127.0.0.1:5000 app:app
```

### 2. Frontend Setup (Vite + React)

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
VITE_NER_API_URL=[http://127.0.0.1:5000](http://127.0.0.1:5000)
```

Type-check and start the dev server:

```bash
npx tsc --noEmit
npm run dev
```

---

## Deployment

- **Backend (Render):** Deployed at `https://linguaner.onrender.com` using Docker (`-w 1` worker to avoid duplicate model allocations). Set `CORS_ORIGINS` to your deployed frontend origin(s) without trailing slashes. *(Note: Memory-constrained free tiers can cold-start slowly or hit OOM pressure on heavy transformer inference.)*
- **Frontend (Vercel / Netlify):** Set Root Directory to `frontend`, Build Command to `npm run build`, Output Directory to `dist`, and Environment Variable `VITE_NER_API_URL=https://linguaner.onrender.com`.

---

## API Contract

- `GET /health` — Service status and supported language codes.
- `POST /api/analyze` — Accepts `{"text": "...", "language": "en|bn|ta|hi|mr"}` and returns normalized entity spans with UTF-16 start/end offsets and confidence scores.
