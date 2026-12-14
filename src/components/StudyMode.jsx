import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Home,
  Play,
  Repeat,
  RotateCcw,
  Shuffle,
  Star,
} from 'lucide-react';
import { STACKED_BAR_ORDER, STATUS_CONFIG, STATUS_LIST } from '../utils/storage.js';
import { RichText } from '../utils/richText.jsx';
import ConfirmModal from './ConfirmModal.jsx';

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function StudyMode({
  deck,
  cards,
  initialCardIds,
  initialReversed = false,
  initialShuffled = false,
  isModalOpen,
  onExit,
  onSetCardStatus,
  onToggleCardStar,
  onNotify,
}) {
  const [isReversed, setIsReversed] = useState(initialReversed);
  const [isShuffled, setIsShuffled] = useState(initialShuffled);
  const [sessionCardIds, setSessionCardIds] = useState(() => {
    const baseIds =
      Array.isArray(initialCardIds) && initialCardIds.length > 0
        ? initialCardIds
        : cards.map((card) => card.id);
    return initialShuffled ? shuffleArray(baseIds) : baseIds;
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const cardMap = useMemo(() => {
    const map = new Map();
    cards.forEach((card) => map.set(card.id, card));
    return map;
  }, [cards]);

  const sessionCards = useMemo(
    () => sessionCardIds.map((id) => cardMap.get(id)).filter(Boolean),
    [sessionCardIds, cardMap]
  );

  const safeCurrentIndex =
    sessionCards.length > 0 ? Math.min(currentIndex, sessionCards.length - 1) : 0;
  const currentCard = sessionCards[safeCurrentIndex] || null;
  const isLastCard = sessionCards.length > 0 && safeCurrentIndex + 1 === sessionCards.length;

  const handleFlip = useCallback(() => {
    if (!currentCard || isCompleted) return;
    setIsFlipped((prev) => !prev);
  }, [currentCard, isCompleted]);

  const handlePrevious = useCallback(() => {
    if (isCompleted || safeCurrentIndex <= 0) return;
    setCurrentIndex(safeCurrentIndex - 1);
    setIsFlipped(false);
  }, [safeCurrentIndex, isCompleted]);

  const handleNext = useCallback(() => {
    if (isCompleted || sessionCards.length === 0) return;

    if (safeCurrentIndex + 1 >= sessionCards.length) {
      setIsCompleted(true);
      setIsFlipped(false);
    } else {
      setCurrentIndex(safeCurrentIndex + 1);
      setIsFlipped(false);
    }
  }, [safeCurrentIndex, isCompleted, sessionCards.length]);

  const handleRateCard = useCallback(
    (statusValue) => {
      if (!currentCard || isCompleted) return;
      onSetCardStatus(currentCard.id, statusValue);
    },
    [currentCard, isCompleted, onSetCardStatus]
  );

  const handleToggleStarActive = useCallback(() => {
    if (!currentCard || isCompleted) return;
    onToggleCardStar(currentCard.id);
  }, [currentCard, isCompleted, onToggleCardStar]);

  const handleToggleReversed = useCallback(() => {
    setIsReversed((prev) => {
      const next = !prev;
      onNotify?.(next ? 'Direction: Back - Front' : 'Direction: Front - Back');
      return next;
    });
    setIsFlipped(false);
  }, [onNotify]);

  const executeResetSession = useCallback(() => {
    if (sessionCards.length === 0) return;
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsCompleted(false);
    setIsResetConfirmOpen(false);
    onNotify?.('Session reset to the first card.');
  }, [onNotify, sessionCards.length]);

  const handleRequestResetSession = useCallback(() => {
    if (sessionCards.length === 0) return;
    if (!isCompleted && (safeCurrentIndex > 0 || isFlipped)) {
      setIsResetConfirmOpen(true);
      return;
    }
    executeResetSession();
  }, [executeResetSession, isCompleted, isFlipped, safeCurrentIndex, sessionCards.length]);

  const handleShuffleRemaining = useCallback(() => {
    if (isCompleted || sessionCards.length <= 1) return;

    setSessionCardIds((prevOrder) => {
      const validIds = prevOrder.filter((id) => cardMap.has(id));
      const idx = Math.min(safeCurrentIndex, validIds.length);
      const passed = validIds.slice(0, idx);
      const remaining = validIds.slice(idx);

      if (remaining.length <= 1) {
        return validIds;
      }

      const shuffledRemaining = shuffleArray(remaining);
      if (shuffledRemaining[0] === remaining[0]) {
        const swapIndex = 1 + Math.floor(Math.random() * (shuffledRemaining.length - 1));
        [shuffledRemaining[0], shuffledRemaining[swapIndex]] = [
          shuffledRemaining[swapIndex],
          shuffledRemaining[0],
        ];
      }

      return [...passed, ...shuffledRemaining];
    });

    setIsShuffled(true);
    setIsFlipped(false);
  }, [cardMap, isCompleted, safeCurrentIndex, sessionCards.length]);

  const unmasteredSessionCards = useMemo(
    () => sessionCards.filter((card) => card.status !== 'proficient'),
    [sessionCards]
  );

  const handleDrillUnmastered = useCallback(() => {
    if (unmasteredSessionCards.length === 0) return;
    const ids = unmasteredSessionCards.map((card) => card.id);
    setSessionCardIds(isShuffled ? shuffleArray(ids) : ids);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsCompleted(false);
  }, [isShuffled, unmasteredSessionCards]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (isModalOpen || isResetConfirmOpen) return;

      const target = event.target;
      const tagName = target?.tagName?.toLowerCase();
      if (
        tagName === 'input' ||
        tagName === 'textarea' ||
        tagName === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        handleFlip();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrevious();
      } else if (event.key === 's' || event.key === 'S') {
        event.preventDefault();
        handleToggleStarActive();
      } else if (event.key === '1') {
        event.preventDefault();
        handleRateCard('new');
      } else if (event.key === '2') {
        event.preventDefault();
        handleRateCard('recognized');
      } else if (event.key === '3') {
        event.preventDefault();
        handleRateCard('familiar');
      } else if (event.key === '4') {
        event.preventDefault();
        handleRateCard('proficient');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleFlip,
    handleNext,
    handlePrevious,
    handleRateCard,
    handleToggleStarActive,
    isModalOpen,
    isResetConfirmOpen,
  ]);

  const sessionDistribution = useMemo(() => {
    const counts = {
      new: 0,
      recognized: 0,
      familiar: 0,
      proficient: 0,
    };

    sessionCards.forEach((card) => {
      if (counts[card.status] !== undefined) {
        counts[card.status] += 1;
      } else {
        counts.new += 1;
      }
    });

    return counts;
  }, [sessionCards]);

  const progressPercent =
    sessionCards.length > 0
      ? Math.round(
          ((isCompleted ? sessionCards.length : safeCurrentIndex + 1) / sessionCards.length) * 100
        )
      : 0;

  const currentStatusMeta = currentCard
    ? STATUS_CONFIG[currentCard.status] || STATUS_CONFIG.new
    : STATUS_CONFIG.new;

  const frontContent = currentCard
    ? isReversed
      ? currentCard.back
      : currentCard.front
    : '';
  const backContent = currentCard
    ? isReversed
      ? currentCard.front
      : currentCard.back
    : '';

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-slate-50 flex flex-col">
      <div className="w-full max-w-2xl mx-auto min-h-[100dvh] sm:min-h-0 flex flex-col justify-between px-4 sm:px-6 pt-3 sm:pt-8 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-8">
        <div className="w-full shrink-0">
          <div className="flex items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                type="button"
                onClick={onExit}
                aria-label="Back to Decks"
                title="Back to Decks"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-all active:scale-[0.97] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                <ArrowLeft className="w-5 h-5" strokeWidth={1.75} />
              </button>

              <h1 className="text-sm sm:text-base font-semibold text-slate-900 truncate flex-1 min-w-0">
                {deck.title}
              </h1>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={handleToggleReversed}
                disabled={sessionCards.length === 0}
                aria-label="Swap front and back"
                aria-pressed={isReversed}
                title={isReversed ? 'Reversed (Back - Front)' : 'Swap card direction'}
                className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border transition-all active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  isReversed
                    ? 'bg-slate-800 text-white border-slate-800 hover:bg-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Repeat className="w-4 h-4" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={handleRequestResetSession}
                disabled={
                  sessionCards.length === 0 || (!isCompleted && safeCurrentIndex === 0 && !isFlipped)
                }
                aria-label="Reset to start"
                title="Reset session to first card"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={handleShuffleRemaining}
                disabled={isCompleted || sessionCards.length <= 1}
                aria-label="Shuffle remaining cards"
                aria-pressed={isShuffled}
                title="Shuffle remaining cards"
                className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border transition-all active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  isShuffled
                    ? 'bg-slate-800 text-white border-slate-800 hover:bg-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Shuffle className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {sessionCards.length > 0 && (
            <div
              className="w-full overflow-hidden mt-3 py-0.5"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Study session progress"
            >
              {sessionCards.length <= 20 ? (
                <div className="flex items-center gap-1 sm:gap-1.5 w-full">
                  {sessionCards.map((card, index) => {
                    const isPassed = isCompleted || index < safeCurrentIndex;
                    const isActive = !isCompleted && index === safeCurrentIndex;
                    return (
                      <div
                        key={card.id}
                        className={`flex-1 min-w-0 rounded-full transition-all duration-200 ${
                          isActive
                            ? 'h-2 bg-slate-800 ring-2 ring-slate-300'
                            : isPassed
                              ? 'h-1.5 bg-slate-800'
                              : 'h-1.5 bg-slate-200'
                        }`}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-800 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {sessionCards.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-6 w-full">
            <div className="w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
              <h2 className="text-base font-semibold text-slate-900">No cards in this session</h2>
              <button
                type="button"
                onClick={onExit}
                className="mt-5 min-h-[46px] inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                <Home className="w-4 h-4" strokeWidth={1.75} />
                <span>Home</span>
              </button>
            </div>
          </div>
        ) : isCompleted ? (
          <div className="flex-1 flex items-center justify-center py-6 w-full">
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8 w-full overflow-hidden">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 text-center">
                Session Complete
              </h2>

              <div className="mt-6">
                <div
                  className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-100"
                  role="img"
                  aria-label="Session mastery distribution"
                >
                  {sessionCards.length > 0 &&
                    STACKED_BAR_ORDER.map((statusKey) => {
                      const count = sessionDistribution[statusKey];
                      if (count === 0) return null;
                      const widthPercent = (count / sessionCards.length) * 100;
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

                <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full">
                  {STATUS_LIST.map((item) => (
                    <div
                      key={item.value}
                      className="flex items-center justify-between px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                    >
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotClass}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className={`text-sm font-semibold shrink-0 ${item.textClass}`}>
                        {sessionDistribution[item.value]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7 w-full flex flex-col gap-2.5">
                {unmasteredSessionCards.length > 0 && (
                  <button
                    type="button"
                    onClick={handleDrillUnmastered}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  >
                    <Play className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    <span>Review Unmastered ({unmasteredSessionCards.length})</span>
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={executeResetSession}
                    className={`w-full min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-medium rounded-lg border transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                      unmasteredSessionCards.length === 0
                        ? 'text-white bg-slate-800 border-slate-800 hover:bg-slate-900'
                        : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    <span>Restart All</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExit}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  >
                    <Home className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    <span>Home</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 flex items-center justify-center py-3 sm:py-6 w-full min-w-0">
              <div
                className="card-perspective w-full overflow-hidden min-h-[240px] h-[300px] max-h-[420px] sm:min-h-[360px] sm:h-[360px] cursor-pointer select-none"
                onClick={handleFlip}
                role="button"
                tabIndex={0}
                aria-label={isFlipped ? 'Back side' : 'Front side'}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleFlip();
                  }
                }}
              >
                <div className={`card-flip-inner ${isFlipped ? 'is-flipped' : ''}`}>
                  <div className="card-face bg-white border border-slate-200 rounded-xl p-5 sm:p-8 flex flex-col justify-between overflow-hidden">
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <span className="text-xs font-sans font-medium tracking-widest text-slate-400">
                        FRONT
                      </span>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="inline-flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${currentStatusMeta.dotClass}`} />
                          <span
                            className={`text-xs font-sans font-medium ${currentStatusMeta.textClass}`}
                          >
                            {currentStatusMeta.label}
                          </span>
                        </span>

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleToggleStarActive();
                          }}
                          aria-label={currentCard.starred ? 'Remove star' : 'Star card'}
                          aria-pressed={Boolean(currentCard.starred)}
                          title={currentCard.starred ? 'Remove star (S)' : 'Star card (S)'}
                          className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                            currentCard.starred
                              ? 'text-amber-600 hover:bg-amber-50'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <Star
                            className="w-4 h-4"
                            strokeWidth={1.75}
                            fill={currentCard.starred ? 'currentColor' : 'none'}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="my-3 flex-1 flex items-center justify-center overflow-y-auto px-2 min-w-0">
                      <p className="font-serif text-lg sm:text-2xl text-slate-900 leading-relaxed text-center break-words [overflow-wrap:anywhere] max-w-full w-full">
                        <RichText text={frontContent} />
                      </p>
                    </div>

                    <div className="h-2" aria-hidden="true" />
                  </div>

                  <div className="card-face card-face-back bg-white border border-slate-200 rounded-xl p-5 sm:p-8 flex flex-col justify-between overflow-hidden">
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <span className="text-xs font-sans font-medium tracking-widest text-slate-400">
                        BACK
                      </span>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="inline-flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${currentStatusMeta.dotClass}`} />
                          <span
                            className={`text-xs font-sans font-medium ${currentStatusMeta.textClass}`}
                          >
                            {currentStatusMeta.label}
                          </span>
                        </span>

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleToggleStarActive();
                          }}
                          aria-label={currentCard.starred ? 'Remove star' : 'Star card'}
                          aria-pressed={Boolean(currentCard.starred)}
                          title={currentCard.starred ? 'Remove star (S)' : 'Star card (S)'}
                          className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                            currentCard.starred
                              ? 'text-amber-600 hover:bg-amber-50'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <Star
                            className="w-4 h-4"
                            strokeWidth={1.75}
                            fill={currentCard.starred ? 'currentColor' : 'none'}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="my-3 flex-1 flex items-center justify-center overflow-y-auto px-2 min-w-0">
                      <p className="font-serif text-lg sm:text-2xl text-slate-900 leading-relaxed text-center break-words [overflow-wrap:anywhere] max-w-full w-full">
                        <RichText text={backContent} />
                      </p>
                    </div>

                    <div className="h-2" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full flex flex-col gap-8 sm:gap-10 shrink-0">
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full"
                role="group"
                aria-label="Card familiarity status"
              >
                {STATUS_LIST.map((item) => {
                  const isCurrent = currentCard.status === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => handleRateCard(item.value)}
                      aria-pressed={isCurrent}
                      title={`${item.label} (${item.shortcut})`}
                      className={`w-full min-w-0 min-h-[46px] inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm rounded-lg border transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                        isCurrent
                          ? `${item.activeBorderClass} ${item.textClass} font-semibold ring-1 ring-inset ring-current/20`
                          : `bg-white border-slate-200 ${item.textClass} font-medium hover:bg-slate-100`
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotClass}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5 w-full">
                <button
                  type="button"
                  disabled={safeCurrentIndex === 0}
                  onClick={handlePrevious}
                  aria-label="Previous"
                  title="Previous (Left Arrow)"
                  className="w-full min-h-[50px] sm:min-h-[48px] inline-flex items-center justify-center text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={isLastCard ? 'Finish' : 'Next'}
                  title={isLastCard ? 'Finish (Right Arrow)' : 'Next (Right Arrow)'}
                  className="w-full min-h-[50px] sm:min-h-[48px] inline-flex items-center justify-center text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  {isLastCard ? (
                    <Check className="w-5 h-5" strokeWidth={1.75} />
                  ) : (
                    <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={isResetConfirmOpen}
        title="Reset Session"
        message="Return to the first card? Your saved card familiarity statuses will remain unchanged."
        confirmLabel="Reset Session"
        cancelLabel="Cancel"
        variant="primary"
        onConfirm={executeResetSession}
        onCancel={() => setIsResetConfirmOpen(false)}
      />
    </div>
  );
}
