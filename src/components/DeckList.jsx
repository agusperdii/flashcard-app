import { Layers, Pencil, Play, Plus, RotateCcw, SlidersHorizontal, Trash2 } from 'lucide-react';
import { STACKED_BAR_ORDER, STATUS_CONFIG } from '../utils/storage.js';

export default function DeckList({
  decks,
  cards,
  onStartStudy,
  onOpenStudySetup,
  onManageDeck,
  onEditDeck,
  onDeleteDeck,
  onOpenNewDeck,
  onResetSeedData,
}) {
  const getDeckDistribution = (deckId) => {
    const deckCards = cards.filter((card) => card.deckId === deckId);
    const totalCount = deckCards.length;
    const counts = {
      new: 0,
      recognized: 0,
      familiar: 0,
      proficient: 0,
    };

    deckCards.forEach((card) => {
      if (counts[card.status] !== undefined) {
        counts[card.status] += 1;
      } else {
        counts.new += 1;
      }
    });

    return { totalCount, counts };
  };

  return (
    <section aria-label="Deck List">
      <div className="mb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Decks</h1>
      </div>

      {decks.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center">
          <div className="w-10 h-10 mx-auto rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 mb-4">
            <Layers className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h2 className="text-base font-semibold text-slate-900">No decks yet</h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-sm mx-auto">
            <button
              type="button"
              onClick={onOpenNewDeck}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Create Deck</span>
            </button>
            <button
              type="button"
              onClick={onResetSeedData}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
              <span>Load Samples</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5 w-full">
          {decks.map((deck) => {
            const { totalCount, counts } = getDeckDistribution(deck.id);
            const hasCards = totalCount > 0;
            const tooltipText = STACKED_BAR_ORDER.map(
              (key) => `${STATUS_CONFIG[key].label}: ${counts[key]}`
            ).join(', ');

            return (
              <article
                key={deck.id}
                className="min-w-0 overflow-hidden bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="text-xs font-medium uppercase tracking-wider text-slate-400 truncate min-w-0">
                      {deck.category || 'General'}
                    </span>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditDeck(deck)}
                        aria-label={`Edit deck ${deck.title}`}
                        title="Edit Deck"
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                      >
                        <Pencil className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDeck(deck)}
                        aria-label={`Delete deck ${deck.title}`}
                        title="Delete Deck"
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>

                  <h2 className="mt-1.5 font-sans font-semibold text-base sm:text-lg text-slate-900 break-words [overflow-wrap:anywhere]">
                    {deck.title}
                  </h2>

                  <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 min-h-[2.5rem] break-words [overflow-wrap:anywhere]">
                    {deck.description || ''}
                  </p>
                </div>

                <div className="mt-5">
                  <div
                    className="h-1.5 w-full rounded-full overflow-hidden flex bg-slate-100"
                    title={hasCards ? tooltipText : 'No cards yet'}
                    role="img"
                    aria-label={
                      hasCards
                        ? `Status distribution for ${deck.title}: ${tooltipText}`
                        : 'No cards yet'
                    }
                  >
                    {hasCards &&
                      STACKED_BAR_ORDER.map((statusKey) => {
                        const count = counts[statusKey];
                        if (count === 0) return null;
                        const widthPercent = (count / totalCount) * 100;
                        const meta = STATUS_CONFIG[statusKey];
                        return (
                          <div
                            key={statusKey}
                            className={`h-full ${meta.segmentClass}`}
                            style={{ width: `${widthPercent}%` }}
                            title={`${meta.label}: ${count}`}
                          />
                        );
                      })}
                  </div>

                  <div className="mt-4 flex items-stretch gap-2 w-full">
                    <button
                      type="button"
                      disabled={!hasCards}
                      onClick={() => onStartStudy(deck.id)}
                      title={hasCards ? 'Start Studying' : 'Add cards first'}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 disabled:bg-slate-200 disabled:border-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                    >
                      <Play className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                      <span>Study</span>
                    </button>

                    <button
                      type="button"
                      disabled={!hasCards}
                      onClick={() => onOpenStudySetup(deck.id)}
                      aria-label="Study session options"
                      title="Configure session focus & filters"
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.97] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                    >
                      <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onManageDeck(deck.id)}
                      aria-label="Manage cards"
                      title="Manage & select cards"
                      className="min-w-[44px] min-h-[44px] px-3 inline-flex items-center justify-center gap-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                    >
                      <Layers className="w-4 h-4 text-slate-500 shrink-0" strokeWidth={1.75} />
                      <span>{totalCount}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={onOpenNewDeck}
        aria-label="New Deck"
        title="New Deck"
        className="fixed right-4 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-30 sm:hidden h-14 w-14 rounded-full bg-slate-900 text-white border border-slate-800 shadow-sm flex items-center justify-center hover:bg-slate-800 transition-transform duration-100 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
      >
        <Plus className="w-6 h-6" strokeWidth={1.75} />
      </button>
    </section>
  );
}
