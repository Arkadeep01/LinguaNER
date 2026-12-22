import { Menu } from 'lucide-react';
import type { PageId } from '../types/ner';

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  analyzer: 'NER Analyzer',
  explorer: 'Entity Explorer',
  model: 'Model Information',
  evaluation: 'Evaluation Metrics',
  about: 'About Project',
};

interface TopBarProps {
  activePage: PageId;
  onOpenMobileMenu: () => void;
  onQuickAnalyze: () => void;
}

export function TopBar({
  activePage,
  onOpenMobileMenu,
  onQuickAnalyze,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 min-h-[40px] min-w-[40px]"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-500 whitespace-nowrap shrink-0">
            LinguaNER
          </span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-slate-900 truncate">
            {PAGE_TITLES[activePage]}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {activePage !== 'analyzer' ? (
          <button
            type="button"
            onClick={onQuickAnalyze}
            className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            Analyze Text
          </button>
        ) : (
          <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
            <span className="sm:hidden">Demo mode</span>
            <span className="hidden sm:inline">Demo mode · Local sample matcher</span>
          </span>
        )}
      </div>
    </header>
  );
}
