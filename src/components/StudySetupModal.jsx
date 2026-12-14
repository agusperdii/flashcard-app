import { useEffect, useMemo, useState } from 'react';
import { Play, Repeat, Shuffle, Star, X } from 'lucide-react';

export default function StudySetupModal({ isOpen, deck, cards, onClose, onStart }) {
  const [scope, setScope] = useState('unmastered');
  const [isReversed, setIsReversed] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);

  const scopeCounts = useMemo(() => {
    const all = cards.length;
    const unmastered = cards.filter((card) => card.status !== 'proficient').length;
    const newRecognized = cards.filter(
      (card) => card.status === 'new' || card.status === 'recognized'
    ).length;
    const starred = cards.filter((card) => card.starred).length;
    return { all, unmastered, newRecognized, starred };
  }, [cards]);

  useEffect(() => {
    if (isOpen) {
      setScope(scopeCounts.unmastered > 0 ? 'unmastered' : 'all');
      setIsReversed(false);
      setIsShuffled(false);
    }
  }, [isOpen, scopeCounts.unmastered]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !deck) return null;

  const filteredCards = cards.filter((card) => {
    if (scope === 'unmastered') return card.status !== 'proficient';
    if (scope === 'new_recognized') return card.status === 'new' || card.status === 'recognized';
    if (scope === 'starred') return Boolean(card.starred);
    return true;
  });

  const scopeOptions = [
    { id: 'all', label: 'All Cards', count: scopeCounts.all },
    { id: 'unmastered', label: 'Unmastered', count: scopeCounts.unmastered },
    { id: 'new_recognized', label: 'New & Recognized', count: scopeCounts.newRecognized },
    { id: 'starred', label: 'Starred', count: scopeCounts.starred, icon: Star },
  ];

  const handleStart = () => {
    if (filteredCards.length === 0) return;
    onStart({
      deckId: deck.id,
      cardIds: filteredCards.map((card) => card.id),
      reversed: isReversed,
      shuffled: isShuffled,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="study-setup-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white border-t sm:border border-slate-200 rounded-t-2xl sm:rounded-xl p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 max-h-[90dvh] overflow-y-auto overflow-x-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200 min-w-0">
          <div className="min-w-0">
            <h2 id="study-setup-title" className="text-base font-semibold text-slate-900 truncate">
              Study Options
            </h2>
            <p className="text-xs text-slate-500 truncate mt-0.5">{deck.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study options"
            title="Close"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors active:scale-[0.97] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <fieldset>
            <legend className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-2.5">
              Card Scope
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
              {scopeOptions.map((option) => {
                const isSelected = scope === option.id;
                const isDisabled = option.count === 0;
                const Icon = option.icon;

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => setScope(option.id)}
                    aria-pressed={isSelected}
                    className={`w-full min-h-[46px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm rounded-lg border transition-all active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                      isSelected
                        ? 'bg-slate-800 text-white border-slate-800 font-medium'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                      {Icon && <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
                      <span className="truncate">{option.label}</span>
                    </span>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        isSelected ? 'text-slate-200' : 'text-slate-400'
                      }`}
                    >
                      {option.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-2.5">
              Card Direction
            </legend>
            <div className="grid grid-cols-2 gap-2 w-full">
              <button
                type="button"
                onClick={() => setIsReversed(false)}
                aria-pressed={!isReversed}
                className={`w-full min-h-[46px] px-3 py-2.5 text-sm rounded-lg border transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  !isReversed
                    ? 'bg-slate-800 text-white border-slate-800 font-medium'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Front - Back
              </button>
              <button
                type="button"
                onClick={() => setIsReversed(true)}
                aria-pressed={isReversed}
                className={`w-full min-h-[46px] px-3 py-2.5 inline-flex items-center justify-center gap-1.5 text-sm rounded-lg border transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  isReversed
                    ? 'bg-slate-800 text-white border-slate-800 font-medium'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Repeat className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>Back - Front</span>
              </button>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-2.5">
              Initial Order
            </legend>
            <div className="grid grid-cols-2 gap-2 w-full">
              <button
                type="button"
                onClick={() => setIsShuffled(false)}
                aria-pressed={!isShuffled}
                className={`w-full min-h-[46px] px-3 py-2.5 text-sm rounded-lg border transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  !isShuffled
                    ? 'bg-slate-800 text-white border-slate-800 font-medium'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                In Order
              </button>
              <button
                type="button"
                onClick={() => setIsShuffled(true)}
                aria-pressed={isShuffled}
                className={`w-full min-h-[46px] px-3 py-2.5 inline-flex items-center justify-center gap-1.5 text-sm rounded-lg border transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  isShuffled
                    ? 'bg-slate-800 text-white border-slate-800 font-medium'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Shuffle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>Shuffle</span>
              </button>
            </div>
          </fieldset>
        </div>

        <div className="mt-6">
          <button
            type="button"
            disabled={filteredCards.length === 0}
            onClick={handleStart}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 disabled:bg-slate-200 disabled:border-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <Play className="w-4 h-4" strokeWidth={1.75} />
            <span>Start Studying ({filteredCards.length})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
