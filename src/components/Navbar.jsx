import { ArrowLeftRight, Plus } from 'lucide-react';

export default function Navbar({ onGoHome, onOpenSync, onOpenNewDeck }) {
  return (
    <header className="h-14 sm:h-16 w-full bg-white/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-30">
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onGoHome}
          className="min-h-[40px] font-sans font-bold text-base sm:text-lg tracking-tight text-slate-900 hover:text-slate-700 transition-colors truncate min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 rounded-md px-1"
        >
          FlashcardApp
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSync}
            aria-label="Sync Data"
            title="Sync Data"
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <ArrowLeftRight className="w-4 h-4 text-slate-600 shrink-0" strokeWidth={1.75} />
            <span>Sync</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewDeck}
            aria-label="New Deck"
            title="New Deck"
            className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <Plus className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Deck</span>
          </button>
        </div>
      </div>
    </header>
  );
}
