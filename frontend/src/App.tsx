/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { AboutPage } from './pages/AboutPage';
import { AnalyzerPage } from './pages/AnalyzerPage';
import { DashboardPage } from './pages/DashboardPage';
import { EntityExplorerPage } from './pages/EntityExplorerPage';
import { EvaluationPage } from './pages/EvaluationPage';
import { ModelInfoPage } from './pages/ModelInfoPage';
import { ANALYZE_ENDPOINT } from './services/nerApi';
import type {
  AnalysisHistoryItem,
  EntityPrediction,
  LanguageCode,
  PageId,
} from './types/ner';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [language, setLanguage] = useState<LanguageCode>('hi');
  const [inputText, setInputText] = useState('');
  const [analyzedText, setAnalyzedText] = useState<string | null>(null);
  const [analyzedLanguage, setAnalyzedLanguage] = useState<LanguageCode | null>(null);
  const [entities, setEntities] = useState<EntityPrediction[]>([]);
  const [resultSource, setResultSource] = useState<'mock' | 'api' | null>(null);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleAnalysisComplete = (payload: {
    text: string;
    language: LanguageCode;
    entities: EntityPrediction[];
    source: 'mock' | 'api';
    historyItem: AnalysisHistoryItem;
  }) => {
    setAnalyzedText(payload.text);
    setAnalyzedLanguage(payload.language);
    setEntities(payload.entities);
    setResultSource(payload.source);
    setHistory((prev) => [payload.historyItem, ...prev].slice(0, 12));
  };

  const handleOpenHistoryItem = (item: AnalysisHistoryItem) => {
    setLanguage(item.language);
    setInputText(item.text);
    setAnalyzedText(item.text);
    setAnalyzedLanguage(item.language);
    setEntities(item.entities);
    setResultSource('api');
    handleNavigate('analyzer');
  };

  const handleClearAnalyzer = () => {
    setInputText('');
    setAnalyzedText(null);
    setAnalyzedLanguage(null);
    setEntities([]);
    setResultSource(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex min-h-screen flex-col">
        <TopBar
          activePage={activePage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickAnalyze={() => handleNavigate('analyzer')}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[1280px]">
            {activePage === 'dashboard' && (
              <DashboardPage
                history={history}
                onNavigate={handleNavigate}
                onOpenHistoryItem={handleOpenHistoryItem}
              />
            )}
            {activePage === 'analyzer' && (
              <AnalyzerPage
                language={language}
                text={inputText}
                entities={entities}
                analyzedText={analyzedText}
                analyzedLanguage={analyzedLanguage}
                resultSource={resultSource}
                onLanguageChange={setLanguage}
                onTextChange={setInputText}
                onAnalysisComplete={handleAnalysisComplete}
                onClearAll={handleClearAnalyzer}
              />
            )}
            {activePage === 'explorer' && <EntityExplorerPage history={history} />}
            {activePage === 'model' && <ModelInfoPage />}
            {activePage === 'evaluation' && <EvaluationPage />}
            {activePage === 'about' && <AboutPage />}
          </div>
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>LinguaNER — Multilingual Named Entity Recognition System</p>
            <p>Live backend mode · Connected to {ANALYZE_ENDPOINT}</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
