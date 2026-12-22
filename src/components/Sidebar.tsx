import {
  BarChart3,
  BookOpen,
  Cpu,
  LayoutDashboard,
  ScanText,
  SearchCode,
  X,
} from 'lucide-react';
import type { PageId } from '../types/ner';
import { Logo } from './Logo';

interface NavItem {
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analyzer', label: 'NER Analyzer', icon: ScanText },
  { id: 'explorer', label: 'Entity Explorer', icon: SearchCode },
  { id: 'model', label: 'Model Information', icon: Cpu },
  { id: 'evaluation', label: 'Evaluation Metrics', icon: BarChart3 },
  { id: 'about', label: 'About Project', icon: BookOpen },
];

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (id: PageId) => {
    onNavigate(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-200">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-800/80">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-md"
          aria-label="LinguaNER Home"
        >
          <Logo inverted />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/80 px-5 py-4 text-xs text-slate-400">
        <p className="font-medium text-slate-200">Urdu &amp; Hindi NLP</p>
        <p className="mt-1 leading-relaxed text-slate-400">
          Academic demo interface · Ready for Flask / FastAPI backend
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar spanning full page height */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 bg-slate-900 z-30">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {navContent}
        </div>
      </aside>

      {/* Mobile overlay drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative flex w-72 max-w-[85vw] flex-1 flex-col">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
