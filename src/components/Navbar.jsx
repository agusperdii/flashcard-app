import { ArrowLeftRight, Loader2, LogOut, Plus } from 'lucide-react';

export default function Navbar({
  user,
  onGoHome,
  onOpenSync,
  onOpenNewDeck,
  onSignOut,
  isSigningOut = false,
}) {
  const displayLabel = user?.name || user?.email || '';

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
          {displayLabel && (
            <span
              title={user?.email || displayLabel}
              className="hidden md:inline-block max-w-[180px] truncate text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200 rounded-full px-3 py-1"
            >
              {displayLabel}
            </span>
          )}

          <button
            type="button"
            onClick={onOpenSync}
            aria-label="Sync Data"
            title="Sync Data"
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <ArrowLeftRight className="w-4 h-4 text-slate-600 shrink-0" strokeWidth={1.75} />
            <span className="hidden sm:inline">Sync</span>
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

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              disabled={isSigningOut}
              aria-label="Sign Out"
              title="Sign Out"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              {isSigningOut ? (
                <Loader2 className="w-4 h-4 text-slate-600 shrink-0 animate-spin" />
              ) : (
                <LogOut className="w-4 h-4 text-slate-600 shrink-0" strokeWidth={1.75} />
              )}
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
