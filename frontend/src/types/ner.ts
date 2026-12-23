export type LanguageCode = 'en' | 'bn' | 'ta' | 'hi' | 'mr';

export type EntityLabel =
  | 'PERSON'
  | 'LOCATION'
  | 'ORGANIZATION'
  | 'DATE'
  | 'TIME'
  | 'MISC';

export interface EntityPrediction {
  text: string;
  label: EntityLabel;
  start: number;
  end: number;
  confidence: number;
}

export interface AnalyzeRequest {
  text: string;
  language: LanguageCode;
}

export interface AnalyzeResponse {
  language: LanguageCode;
  entities: EntityPrediction[];
  /** Indicates whether the result came from the local demonstration matcher or a live backend. */
  source?: 'mock' | 'api';
}

export interface TextSegment {
  text: string;
  start: number;
  end: number;
  entity?: EntityPrediction;
}

export interface AnalysisHistoryItem {
  id: string;
  title: string;
  text: string;
  language: LanguageCode;
  entityCount: number;
  avgConfidence: number;
  timestamp: string;
  entities: EntityPrediction[];
}

export interface ExplorerEntity {
  id: string;
  text: string;
  transliteration: string;
  label: EntityLabel;
  language: LanguageCode;
  frequency: number;
  avgConfidence: number;
  lastDetected: string;
  context: string;
}

export type PageId =
  | 'dashboard'
  | 'analyzer'
  | 'explorer'
  | 'model'
  | 'evaluation'
  | 'about';

export interface EntityMeta {
  label: EntityLabel;
  displayName: string;
  shortCode: string;
  description: string;
  /** Tailwind classes for inline highlight spans inside analyzed text. */
  highlightClass: string;
  /** Tailwind class for compact type label inside tables/legends. */
  textClass: string;
  /** Hex color for SVG charts and bars. */
  hex: string;
  /** Subtle tint hex for chart hover/background tracks. */
  tintHex: string;
}

export const ENTITY_LABELS: EntityLabel[] = [
  'PERSON',
  'LOCATION',
  'ORGANIZATION',
  'DATE',
  'TIME',
  'MISC',
];

export const ENTITY_META: Record<EntityLabel, EntityMeta> = {
  PERSON: {
    label: 'PERSON',
    displayName: 'Person',
    shortCode: 'PER',
    description: 'Individual people, historical figures, leaders, authors, and public personalities.',
    highlightClass: 'bg-blue-100 text-blue-950 border-b-2 border-blue-500 hover:bg-blue-200/80',
    textClass: 'text-blue-700',
    hex: '#2563eb',
    tintHex: '#dbeafe',
  },
  LOCATION: {
    label: 'LOCATION',
    displayName: 'Location',
    shortCode: 'LOC',
    description: 'Countries, cities, states, landmarks, rivers, and geopolitical regions.',
    highlightClass: 'bg-emerald-100 text-emerald-950 border-b-2 border-emerald-500 hover:bg-emerald-200/80',
    textClass: 'text-emerald-700',
    hex: '#059669',
    tintHex: '#d1fae5',
  },
  ORGANIZATION: {
    label: 'ORGANIZATION',
    displayName: 'Organization',
    shortCode: 'ORG',
    description: 'Government bodies, companies, universities, news agencies, and political parties.',
    highlightClass: 'bg-purple-100 text-purple-950 border-b-2 border-purple-500 hover:bg-purple-200/80',
    textClass: 'text-purple-700',
    hex: '#7c3aed',
    tintHex: '#ede9fe',
  },
  DATE: {
    label: 'DATE',
    displayName: 'Date',
    shortCode: 'DATE',
    description: 'Calendar dates, months, years, days of the week, and named time periods.',
    highlightClass: 'bg-orange-100 text-orange-950 border-b-2 border-orange-500 hover:bg-orange-200/80',
    textClass: 'text-orange-700',
    hex: '#ea580c',
    tintHex: '#ffedd5',
  },
  TIME: {
    label: 'TIME',
    displayName: 'Time',
    shortCode: 'TIME',
    description: 'Specific clock times and intra-day temporal expressions in Hindi or Urdu.',
    highlightClass: 'bg-pink-100 text-pink-950 border-b-2 border-pink-500 hover:bg-pink-200/80',
    textClass: 'text-pink-700',
    hex: '#db2777',
    tintHex: '#fce7f3',
  },
  MISC: {
    label: 'MISC',
    displayName: 'Miscellaneous',
    shortCode: 'MISC',
    description: 'Events, festivals, languages, awards, treaties, and nationalities not in other classes.',
    highlightClass: 'bg-slate-200 text-slate-900 border-b-2 border-slate-500 hover:bg-slate-300/80',
    textClass: 'text-slate-700',
    hex: '#64748b',
    tintHex: '#e2e8f0',
  },
};

export const LANGUAGE_META: Record<
  LanguageCode,
  {
    code: LanguageCode;
    name: string;
    nativeName: string;
    script: string;
    dir: 'ltr' | 'rtl';
    fontClass: string;
  }
> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    script: 'Latin',
    dir: 'ltr',
    fontClass: 'font-sans',
  },
  bn: {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    script: 'Bengali',
    dir: 'ltr',
    fontClass: 'font-sans',
  },
  ta: {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    script: 'Tamil',
    dir: 'ltr',
    fontClass: 'font-sans',
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    script: 'Devanagari',
    dir: 'ltr',
    fontClass: 'font-hindi',
  },
  mr: {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    script: 'Devanagari',
    dir: 'ltr',
    fontClass: 'font-hindi',
  },
};