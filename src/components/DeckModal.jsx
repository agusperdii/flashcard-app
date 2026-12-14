import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export default function DeckModal({ isOpen, initialDeck, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const isEditing = Boolean(initialDeck);

  useEffect(() => {
    if (isOpen) {
      setTitle(initialDeck?.title || '');
      setCategory(initialDeck?.category || '');
      setDescription(initialDeck?.description || '');
      setError('');
    }
  }, [isOpen, initialDeck]);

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

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedCategory = category.trim() || 'General';
    const trimmedDescription = description.trim();

    if (trimmedTitle.length === 0) {
      setError('Deck title is required.');
      return;
    }

    onSave({
      id: initialDeck?.id || null,
      title: trimmedTitle,
      category: trimmedCategory,
      description: trimmedDescription,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deck-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white border-t sm:border border-slate-200 rounded-t-2xl sm:rounded-xl p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 max-h-[90dvh] overflow-y-auto overflow-x-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <h2 id="deck-modal-title" className="text-base font-semibold text-slate-900">
            {isEditing ? 'Edit Deck' : 'Create Deck'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close deck form"
            title="Close"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="deck-title" className="block text-sm font-medium text-slate-700 mb-1.5">
              Deck Title
            </label>
            <input
              id="deck-title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Academic Vocabulary"
              autoFocus
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            />
            {error && <p className="mt-1.5 text-xs text-red-700">{error}</p>}
          </div>

          <div>
            <label htmlFor="deck-category" className="block text-sm font-medium text-slate-700 mb-1.5">
              Category
            </label>
            <input
              id="deck-category"
              type="text"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="e.g. Vocabulary, Cloud Computing"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            />
          </div>

          <div>
            <label htmlFor="deck-description" className="block text-sm font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              id="deck-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Short summary of this deck"
              className="w-full px-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            />
          </div>

          <div className="pt-2 grid grid-cols-2 gap-2.5 w-full">
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              {isEditing ? 'Save' : 'Create Deck'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
