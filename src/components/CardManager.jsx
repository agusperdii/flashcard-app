import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bold,
  Check,
  FileText,
  Highlighter,
  Italic,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  Trash2,
  Underline,
  X,
} from 'lucide-react';
import { STATUS_CONFIG, STATUS_LIST } from '../utils/storage.js';
import { RichText, stripFormatting } from '../utils/richText.jsx';

const FORMAT_COLORS = [
  { id: 'blue', label: 'Blue', dotClass: 'bg-blue-700' },
  { id: 'amber', label: 'Amber', dotClass: 'bg-amber-700' },
  { id: 'green', label: 'Green', dotClass: 'bg-emerald-700' },
  { id: 'red', label: 'Red', dotClass: 'bg-rose-700' },
  { id: 'muted', label: 'Muted', dotClass: 'bg-slate-400' },
];

export default function CardManager({
  deck,
  cards,
  onBack,
  onStartStudy,
  onOpenStudySetup,
  onStartCustomStudy,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
  onSetCardStatus,
  onToggleCardStar,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [selectedCardIds, setSelectedCardIds] = useState([]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCardId, setEditingCardId] = useState(null);
  const [frontText, setFrontText] = useState('');
  const [backText, setBackText] = useState('');
  const [cardStatus, setCardStatus] = useState('new');
  const [activeField, setActiveField] = useState('front');
  const [formError, setFormError] = useState('');

  const frontInputRef = useRef(null);
  const backInputRef = useRef(null);

  useEffect(() => {
    const validIds = new Set(cards.map((card) => card.id));
    setSelectedCardIds((prev) => prev.filter((id) => validIds.has(id)));
  }, [cards]);

  const filteredCards = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return cards.filter((card) => {
      if (statusFilter === 'unmastered' && card.status === 'proficient') return false;
      if (
        statusFilter !== 'all' &&
        statusFilter !== 'unmastered' &&
        card.status !== statusFilter
      ) {
        return false;
      }
      if (onlyStarred && !card.starred) return false;
      if (normalizedQuery.length === 0) return true;
      return (
        stripFormatting(card.front).toLowerCase().includes(normalizedQuery) ||
        stripFormatting(card.back).toLowerCase().includes(normalizedQuery)
      );
    });
  }, [cards, searchQuery, statusFilter, onlyStarred]);

  const selectedSet = useMemo(() => new Set(selectedCardIds), [selectedCardIds]);

  const allFilteredSelected =
    filteredCards.length > 0 && filteredCards.every((card) => selectedSet.has(card.id));

  const toggleCardSelection = (cardId) => {
    setSelectedCardIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const handleToggleSelectFiltered = () => {
    if (filteredCards.length === 0) return;

    if (allFilteredSelected) {
      const filteredIdSet = new Set(filteredCards.map((card) => card.id));
      setSelectedCardIds((prev) => prev.filter((id) => !filteredIdSet.has(id)));
    } else {
      const merged = new Set(selectedCardIds);
      filteredCards.forEach((card) => merged.add(card.id));
      setSelectedCardIds(Array.from(merged));
    }
  };

  const openAddForm = () => {
    setEditingCardId(null);
    setFrontText('');
    setBackText('');
    setCardStatus('new');
    setFormError('');
    setIsFormOpen(true);
    setTimeout(() => frontInputRef.current?.focus(), 0);
  };

  const openEditForm = (card) => {
    setEditingCardId(card.id);
    setFrontText(card.front);
    setBackText(card.back);
    setCardStatus(card.status || 'new');
    setFormError('');
    setIsFormOpen(true);
    setTimeout(() => frontInputRef.current?.focus(), 0);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingCardId(null);
    setFrontText('');
    setBackText('');
    setCardStatus('new');
    setFormError('');
  };

  const submitForm = () => {
    const trimmedFront = frontText.trim();
    const trimmedBack = backText.trim();

    if (
      stripFormatting(trimmedFront).trim().length === 0 ||
      stripFormatting(trimmedBack).trim().length === 0
    ) {
      setFormError('Both front and back fields are required.');
      return;
    }

    if (editingCardId) {
      onUpdateCard(editingCardId, {
        front: trimmedFront,
        back: trimmedBack,
        status: cardStatus,
      });
      closeForm();
    } else {
      onAddCard(deck.id, {
        front: trimmedFront,
        back: trimmedBack,
        status: cardStatus,
      });
      setFrontText('');
      setBackText('');
      setCardStatus('new');
      setFormError('');
      frontInputRef.current?.focus();
    }
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    submitForm();
  };

  const handleTextareaKeyDown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      submitForm();
    }
  };

  const applyFormatWrapper = (prefix, suffix) => {
    const isFront = activeField === 'front';
    const textarea = isFront ? frontInputRef.current : backInputRef.current;
    const currentValue = isFront ? frontText : backText;
    const setValue = isFront ? setFrontText : setBackText;

    if (!textarea) return;

    const start = textarea.selectionStart ?? currentValue.length;
    const end = textarea.selectionEnd ?? currentValue.length;
    const selectedText = currentValue.slice(start, end);
    const wrapped = `${prefix}${selectedText || 'text'}${suffix}`;
    const nextValue = `${currentValue.slice(0, start)}${wrapped}${currentValue.slice(end)}`;

    setValue(nextValue);
    if (formError) setFormError('');

    const nextSelectionStart = start + prefix.length;
    const nextSelectionEnd = nextSelectionStart + (selectedText || 'text').length;

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(nextSelectionStart, nextSelectionEnd);
    });
  };

  return (
    <section aria-label={`Manage cards in ${deck.title}`} className="w-full">
      <div className="mb-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 w-full overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Decks"
              title="Back to Decks"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-all active:scale-[0.97] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <ArrowLeft className="w-5 h-5" strokeWidth={1.75} />
            </button>
            <div className="min-w-0 flex-1">
              <span className="block text-xs font-medium uppercase tracking-wider text-slate-400 truncate">
                {deck.category || 'General'}
              </span>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 truncate">
                {deck.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={cards.length === 0}
              onClick={() => onOpenStudySetup(deck.id)}
              aria-label="Study session options"
              title="Configure session focus & filters"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              disabled={cards.length === 0}
              onClick={() => onStartStudy(deck.id)}
              title={cards.length > 0 ? 'Start Studying' : 'Add cards first'}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <Play className="w-4 h-4" strokeWidth={1.75} />
              <span>Study</span>
            </button>

            <button
              type="button"
              onClick={openAddForm}
              className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Card</span>
            </button>
          </div>
        </div>
      </div>

      {isFormOpen && (
        <div className="mb-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              {editingCardId ? 'Edit Card' : 'Add Card'}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close card form"
              title="Close"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="mt-4">
            <div
              className="mb-3 flex flex-wrap items-center justify-between gap-2 p-1.5 bg-slate-50 border border-slate-200 rounded-lg"
              role="toolbar"
              aria-label="Text formatting toolbar"
            >
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => applyFormatWrapper('**', '**')}
                  aria-label="Bold"
                  title="Bold (**text**)"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-700 hover:bg-white hover:text-slate-900 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  <Bold className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => applyFormatWrapper('*', '*')}
                  aria-label="Italic"
                  title="Italic (*text*)"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-700 hover:bg-white hover:text-slate-900 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  <Italic className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => applyFormatWrapper('__', '__')}
                  aria-label="Underline"
                  title="Underline (__text__)"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-700 hover:bg-white hover:text-slate-900 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  <Underline className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => applyFormatWrapper('{hl:', '}')}
                  aria-label="Highlight"
                  title="Highlight ({hl:text})"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-700 hover:bg-white hover:text-slate-900 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  <Highlighter className="w-4 h-4" strokeWidth={1.75} />
                </button>

                <span className="w-px h-5 bg-slate-200 mx-1" aria-hidden="true" />

                {FORMAT_COLORS.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => applyFormatWrapper(`{${color.id}:`, '}')}
                    aria-label={`${color.label} text`}
                    title={`${color.label} ({${color.id}:text})`}
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center hover:bg-white rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  >
                    <span className={`w-3 h-3 rounded-full ${color.dotClass}`} />
                  </button>
                ))}
              </div>

              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 px-1.5">
                {activeField === 'front' ? 'Front' : 'Back'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="card-front" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Front
                </label>
                <textarea
                  ref={frontInputRef}
                  id="card-front"
                  rows={3}
                  value={frontText}
                  onFocus={() => setActiveField('front')}
                  onChange={(event) => {
                    setFrontText(event.target.value);
                    if (formError) setFormError('');
                  }}
                  onKeyDown={handleTextareaKeyDown}
                  placeholder="Word, term, or question"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm font-serif text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:font-sans placeholder:text-slate-400 leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                />
              </div>

              <div>
                <label htmlFor="card-back" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Back
                </label>
                <textarea
                  ref={backInputRef}
                  id="card-back"
                  rows={3}
                  value={backText}
                  onFocus={() => setActiveField('back')}
                  onChange={(event) => {
                    setBackText(event.target.value);
                    if (formError) setFormError('');
                  }}
                  onKeyDown={handleTextareaKeyDown}
                  placeholder="Meaning, definition, or answer"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm font-serif text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:font-sans placeholder:text-slate-400 leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                />
              </div>
            </div>

            {(frontText.trim().length > 0 || backText.trim().length > 0) && (
              <div className="mt-3 p-3.5 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-widest text-slate-400 mb-1">
                    Preview Front
                  </p>
                  <div className="font-serif text-sm text-slate-900 leading-relaxed break-words [overflow-wrap:anywhere]">
                    <RichText text={frontText} />
                  </div>
                </div>
                <div className="min-w-0 md:border-l md:border-slate-200 md:pl-3.5">
                  <p className="text-[11px] font-medium uppercase tracking-widest text-slate-400 mb-1">
                    Preview Back
                  </p>
                  <div className="font-serif text-sm text-slate-700 leading-relaxed break-words [overflow-wrap:anywhere]">
                    <RichText text={backText} />
                  </div>
                </div>
              </div>
            )}

            <div className="mt-4">
              <span className="block text-sm font-medium text-slate-700 mb-2">Status</span>
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                role="radiogroup"
                aria-label="Card status"
              >
                {STATUS_LIST.map((item) => {
                  const isSelected = cardStatus === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setCardStatus(item.value)}
                      className={`min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                        isSelected
                          ? `${item.activeBorderClass} ${item.textClass}`
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotClass}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {formError && <p className="mt-3 text-xs text-red-700">{formError}</p>}

            <div className="mt-5 grid grid-cols-2 gap-2.5 w-full">
              <button
                type="button"
                onClick={closeForm}
                className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                {editingCardId ? 'Save' : 'Add'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-col gap-3 mb-4 w-full">
        <div className="relative w-full">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search words or definitions..."
            aria-label="Search cards"
            className="w-full min-h-[44px] pl-10 pr-10 py-2 text-base sm:text-sm text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              title="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[38px] min-h-[38px] flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          )}
        </div>

        <div
          className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 w-full bg-slate-100 p-1 rounded-lg border border-slate-200"
          role="tablist"
          aria-label="Filter cards by status"
        >
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'all'}
            onClick={() => setStatusFilter('all')}
            className={`min-w-0 min-h-[40px] px-2 py-1.5 text-xs font-medium text-center truncate rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
              statusFilter === 'all'
                ? 'bg-white text-slate-900 border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 border border-transparent'
            }`}
          >
            All
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'unmastered'}
            onClick={() => setStatusFilter('unmastered')}
            className={`min-w-0 min-h-[40px] px-2 py-1.5 text-xs font-medium text-center truncate rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
              statusFilter === 'unmastered'
                ? 'bg-white text-slate-900 border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 border border-transparent'
            }`}
          >
            Unmastered
          </button>

          {STATUS_LIST.map((item) => {
            const isActive = statusFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setStatusFilter(item.value)}
                className={`min-w-0 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  isActive
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 border border-transparent'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotClass}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 w-full">
          <button
            type="button"
            disabled={filteredCards.length === 0}
            onClick={handleToggleSelectFiltered}
            className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            {allFilteredSelected ? 'Deselect Filtered' : 'Select Filtered'}
          </button>

          <button
            type="button"
            onClick={() => setOnlyStarred((prev) => !prev)}
            aria-pressed={onlyStarred}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
              onlyStarred
                ? 'bg-slate-800 text-white border-slate-800'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Star
              className="w-4 h-4 shrink-0"
              strokeWidth={1.75}
              fill={onlyStarred ? 'currentColor' : 'none'}
            />
            <span>Starred</span>
          </button>
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center">
          <div className="w-10 h-10 mx-auto rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 mb-4">
            <FileText className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h2 className="text-base font-semibold text-slate-900">No cards yet</h2>
          <button
            type="button"
            onClick={openAddForm}
            className="mt-5 min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <Plus className="w-4 h-4" strokeWidth={1.75} />
            <span>Add Card</span>
          </button>
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center">
          <h2 className="text-base font-semibold text-slate-900">No matching cards</h2>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setOnlyStarred(false);
            }}
            className="mt-4 min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCards.map((card, index) => {
            const statusMeta = STATUS_CONFIG[card.status] || STATUS_CONFIG.new;
            const isSelected = selectedSet.has(card.id);

            return (
              <article
                key={card.id}
                className={`min-w-0 overflow-hidden bg-white border rounded-xl p-4 sm:p-5 transition-colors ${
                  isSelected ? 'border-slate-800' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isSelected}
                      aria-label={`Select card ${index + 1}`}
                      title={isSelected ? 'Deselect' : 'Select card'}
                      onClick={() => toggleCardSelection(card.id)}
                      className="min-w-[40px] min-h-[40px] -ml-2 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 shrink-0"
                    >
                      <span
                        className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-slate-800 border-slate-800 text-white'
                            : 'bg-white border-slate-300 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      </span>
                    </button>

                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${statusMeta.dotClass}`} />
                      <span className={`text-xs font-medium truncate ${statusMeta.textClass}`}>
                        {statusMeta.label}
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <div
                      className="hidden md:inline-flex items-center gap-1 mr-2"
                      role="group"
                      aria-label={`Change status for card ${index + 1}`}
                    >
                      {STATUS_LIST.map((item) => {
                        const isStatusActive = card.status === item.value;
                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => onSetCardStatus(card.id, item.value)}
                            title={item.label}
                            aria-label={`Set status to ${item.label}`}
                            aria-pressed={isStatusActive}
                            className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                              isStatusActive
                                ? `bg-slate-100 ${item.textClass}`
                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${item.dotClass}`} />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleCardStar(card.id)}
                      aria-label={card.starred ? 'Remove star' : 'Star difficult card'}
                      aria-pressed={Boolean(card.starred)}
                      title={card.starred ? 'Remove star' : 'Star card'}
                      className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                        card.starred
                          ? 'text-amber-600 hover:bg-amber-50'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Star
                        className="w-4 h-4"
                        strokeWidth={1.75}
                        fill={card.starred ? 'currentColor' : 'none'}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditForm(card)}
                      aria-label={`Edit card ${index + 1}`}
                      title="Edit Card"
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.75} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteCard(card)}
                      aria-label={`Delete card ${index + 1}`}
                      title="Delete Card"
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-6">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-widest text-slate-400 mb-1">
                      FRONT
                    </p>
                    <p className="font-serif text-base text-slate-900 leading-relaxed break-words [overflow-wrap:anywhere]">
                      <RichText text={card.front} />
                    </p>
                  </div>

                  <div className="min-w-0 md:border-l md:border-slate-100 md:pl-6">
                    <p className="text-xs font-medium uppercase tracking-widest text-slate-400 mb-1">
                      BACK
                    </p>
                    <p className="font-serif text-base text-slate-700 leading-relaxed break-words [overflow-wrap:anywhere]">
                      <RichText text={card.back} />
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedCardIds.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-slate-200 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <div className="w-full max-w-5xl mx-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedCardIds([])}
              aria-label="Clear selection"
              title="Clear selection"
              className="min-w-[48px] min-h-[48px] flex items-center justify-center text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => onStartCustomStudy(deck.id, selectedCardIds)}
              className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <Play className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>Study Selected ({selectedCardIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {!isFormOpen && (
        <button
          type="button"
          onClick={openAddForm}
          aria-label="Add Card"
          title="Add Card"
          className={`fixed right-4 z-30 sm:hidden h-14 w-14 rounded-full bg-slate-900 text-white border border-slate-800 shadow-sm flex items-center justify-center hover:bg-slate-800 transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
            selectedCardIds.length > 0
              ? 'bottom-[calc(5.25rem+env(safe-area-inset-bottom))]'
              : 'bottom-[calc(1.25rem+env(safe-area-inset-bottom))]'
          }`}
        >
          <Plus className="w-6 h-6" strokeWidth={1.75} />
        </button>
      )}
    </section>
  );
}
