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
