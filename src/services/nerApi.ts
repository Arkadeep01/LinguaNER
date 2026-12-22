import type { AnalyzeRequest, AnalyzeResponse } from '../types/ner';

/**
 * Toggle to `false` once the Python Flask/FastAPI backend is running.
 * You can also set VITE_NER_API_URL in your environment (e.g. "http://localhost:8000").
 */
const API_BASE_URL = (import.meta.env.VITE_NER_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export const ANALYZE_ENDPOINT = `${API_BASE_URL}/api/analyze`;

/**
 * Calls POST /api/analyze with { text, language } and returns character-offset entities.
 *
 * Expected live backend contract:
 *   POST /api/analyze
 *   Request:  { "text": "Input text", "language": "hi" | "ur" }
 *   Response: {
 *     "language": "hi",
 *     "entities": [
 *       { "text": "Rahul Gandhi", "label": "PERSON", "start": 0, "end": 12, "confidence": 0.98 }
 *     ]
 *   }
 */
export async function analyzeText(request: AnalyzeRequest): Promise<AnalyzeResponse> {
  if (!request.text.trim()) {
    throw new Error('Please enter Hindi or Urdu text before running analysis.');
  }

  const response = await fetch(ANALYZE_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`Backend request failed (${response.status}). Check your NER API server.`);
  }

  const data = (await response.json()) as AnalyzeResponse;
  if (!Array.isArray(data.entities)) {
    throw new Error('Invalid response format from /api/analyze: missing entities array.');
  }

  return {
    language: data.language ?? request.language,
    entities: data.entities,
    source: 'api',
  };
}
