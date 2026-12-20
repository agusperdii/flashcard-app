import { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import DeckList from './components/DeckList.jsx';
import DeckModal from './components/DeckModal.jsx';
import StudySetupModal from './components/StudySetupModal.jsx';
import CardManager from './components/CardManager.jsx';
import StudyMode from './components/StudyMode.jsx';
import SyncModal from './components/SyncModal.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import { authClient, authInitError, isAuthConfigured } from './lib/auth.js';
import {
  apiInitError,
  clearApiTokenCache,
  createCard,
  createDeck,
  deleteCard,
  deleteDeck,
  fetchAppData,
  importAppData,
  isApiConfigured,
  seedSampleData,
  updateCard,
  updateDeck,
} from './lib/api.js';
import { generateId, normalizeCardStatus } from './utils/storage.js';

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex items-center justify-center px-4">
          <div className="w-full max-w-md bg-white border border-red-200 rounded-2xl shadow-sm p-6 text-center space-y-3">
            <h1 className="font-sans font-bold text-lg text-slate-900">
              Application Error
            </h1>
            <p className="text-sm text-red-700 break-words">
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-900 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function ConfigMissingNotice() {
  const missingVars = [];
  if (!isAuthConfigured) missingVars.push('VITE_NEON_AUTH_URL');
  if (!isApiConfigured) missingVars.push('VITE_API_URL');
  const details = [authInitError, apiInitError].filter(Boolean);

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 text-center space-y-3">
        <h1 className="font-sans font-bold text-lg text-slate-900">
          Environment Not Configured
        </h1>
        {details.length > 0 && (
          <p className="text-sm text-red-700 break-words">{details.join(' ')}</p>
        )}
        <p className="text-sm text-slate-600">
          Set{' '}
          {missingVars.map((name, index) => (
            <span key={name}>
              {index > 0 ? ' and ' : ''}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800">
                {name}
              </code>
            </span>
          ))}{' '}
          in your environment variables (e.g. AWS Amplify Console &rarr; Hosting &rarr;
          Environment variables) and redeploy.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  if (!isAuthConfigured || !isApiConfigured || !authClient) {
    return <ConfigMissingNotice />;
  }

  return (
    <AppErrorBoundary>
      <AuthenticatedApp />
    </AppErrorBoundary>
  );
}

function AuthenticatedApp() {
  const {
    data: session,
    isPending: isSessionPending,
    refetch: refetchSession,
  } = authClient.useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const [decks, setDecks] = useState([]);
  const [cards, setCards] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataLoadError, setDataLoadError] = useState('');

  const [view, setView] = useState('decks');
  const [activeDeckId, setActiveDeckId] = useState(null);
  const [studySession, setStudySession] = useState(null);

  const [deckModalState, setDeckModalState] = useState({ isOpen: false, deck: null });
  const [studySetupDeckId, setStudySetupDeckId] = useState(null);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Delete',
    variant: 'destructive',
    onConfirm: null,
  });

  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);
  const cardsRef = useRef(cards);
  cardsRef.current = cards;

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const userId = session?.user?.id || null;

  const loadFromDatabase = useCallback(async () => {
    setIsLoadingData(true);
    setDataLoadError('');
    try {
      const data = await fetchAppData();
      setDecks(Array.isArray(data?.decks) ? data.decks : []);
      setCards(Array.isArray(data?.cards) ? data.cards : []);
    } catch (err) {
      setDataLoadError(err?.message || 'Failed to load flashcards from database.');
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!userId) {
      clearApiTokenCache();
      setDecks([]);
      setCards([]);
      setDataLoadError('');
      setIsLoadingData(false);
      return;
    }
    loadFromDatabase();
  }, [userId, loadFromDatabase]);

  const activeDeck = useMemo(
    () => decks.find((deck) => deck.id === activeDeckId) || null,
    [decks, activeDeckId]
  );

  const activeDeckCards = useMemo(
    () => cards.filter((card) => card.deckId === activeDeckId),
    [cards, activeDeckId]
  );

  const studySetupDeck = useMemo(
    () => decks.find((deck) => deck.id === studySetupDeckId) || null,
    [decks, studySetupDeckId]
  );

  const studySetupDeckCards = useMemo(
    () => cards.filter((card) => card.deckId === studySetupDeckId),
    [cards, studySetupDeckId]
  );

  const handleGoHome = () => {
    setView('decks');
    setActiveDeckId(null);
    setStudySession(null);
  };

  const launchStudySession = ({ deckId, cardIds, reversed = false, shuffled = false }) => {
    if (!cardIds || cardIds.length === 0) {
      showToast('No cards available to study.');
      return;
    }
    setActiveDeckId(deckId);
    setStudySession({
      sessionKey: generateId(),
      deckId,
      cardIds,
      reversed,
      shuffled,
    });
    setStudySetupDeckId(null);
    setView('study');
  };

  const handleStartStudy = (deckId) => {
    const deckCards = cards.filter((card) => card.deckId === deckId);
    if (deckCards.length === 0) {
      showToast('Add at least one card before studying.');
      return;
    }
    const unmastered = deckCards.filter((card) => card.status !== 'proficient');
    const targetCards = unmastered.length > 0 ? unmastered : deckCards;
    launchStudySession({
      deckId,
      cardIds: targetCards.map((card) => card.id),
      reversed: false,
      shuffled: false,
    });
  };

  const handleStartCustomStudy = (deckId, selectedCardIds) => {
    launchStudySession({
      deckId,
      cardIds: selectedCardIds,
      reversed: false,
      shuffled: false,
    });
  };

  const handleManageDeck = (deckId) => {
    setActiveDeckId(deckId);
    setView('manage');
  };

  const handleOpenNewDeck = () => {
    setDeckModalState({ isOpen: true, deck: null });
  };

  const handleEditDeck = (deck) => {
    setDeckModalState({ isOpen: true, deck });
  };

  const handleSaveDeck = async ({ id, title, category, description }) => {
    try {
      if (id) {
        const updated = await updateDeck(id, { title, category, description });
        setDecks((prev) => prev.map((deck) => (deck.id === id ? updated : deck)));
        showToast('Deck updated.');
      } else {
        const created = await createDeck({ title, category, description });
        setDecks((prev) => [created, ...prev]);
        showToast('Deck created.');
      }
      setDeckModalState({ isOpen: false, deck: null });
    } catch (err) {
      showToast(err?.message || 'Failed to save deck.');
    }
  };

  const handleRequestDeleteDeck = (deck) => {
    const count = cards.filter((card) => card.deckId === deck.id).length;
    setConfirmState({
      isOpen: true,
      title: 'Delete Deck',
      message: `Delete "${deck.title}" and its ${count} card${count === 1 ? '' : 's'}? This action cannot be undone.`,
      confirmLabel: 'Delete Deck',
      variant: 'destructive',
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        try {
          await deleteDeck(deck.id);
          setDecks((prev) => prev.filter((item) => item.id !== deck.id));
          setCards((prev) => prev.filter((card) => card.deckId !== deck.id));
          if (activeDeckId === deck.id) {
            setActiveDeckId(null);
            setStudySession(null);
            setView('decks');
          }
          showToast('Deck deleted.');
        } catch (err) {
          showToast(err?.message || 'Failed to delete deck.');
        }
      },
    });
  };

  const handleAddCard = async (deckId, { front, back, status = 'new' }) => {
    try {
      const created = await createCard({
        deckId,
        front,
        back,
        status: normalizeCardStatus(status),
      });
      setCards((prev) => [...prev, created]);
      showToast('Card added.');
    } catch (err) {
      showToast(err?.message || 'Failed to add card.');
    }
  };

  const handleUpdateCard = async (cardId, { front, back, status }) => {
    try {
      const updated = await updateCard(cardId, {
        front,
        back,
        ...(status ? { status: normalizeCardStatus(status) } : {}),
      });
      setCards((prev) => prev.map((card) => (card.id === cardId ? updated : card)));
      showToast('Card updated.');
    } catch (err) {
      showToast(err?.message || 'Failed to update card.');
    }
  };

  const handleRequestDeleteCard = (card) => {
    setConfirmState({
      isOpen: true,
      title: 'Delete Card',
      message: 'Permanently delete this card from the deck?',
      confirmLabel: 'Delete Card',
      variant: 'destructive',
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        try {
          await deleteCard(card.id);
          setCards((prev) => prev.filter((item) => item.id !== card.id));
          showToast('Card deleted.');
        } catch (err) {
          showToast(err?.message || 'Failed to delete card.');
        }
      },
    });
  };

  const handleSetCardStatus = useCallback(
    async (cardId, status) => {
      const normalized = normalizeCardStatus(status);
      const previousCard = cardsRef.current.find((card) => card.id === cardId);
      if (!previousCard || previousCard.status === normalized) return;

      setCards((prevCards) =>
        prevCards.map((card) =>
          card.id === cardId ? { ...card, status: normalized } : card
        )
      );

      try {
        await updateCard(cardId, { status: normalized });
      } catch (err) {
        setCards((prevCards) =>
          prevCards.map((card) =>
            card.id === cardId ? { ...card, status: previousCard.status } : card
          )
        );
        showToast(err?.message || 'Failed to update card status.');
      }
    },
    [showToast]
  );

  const handleToggleCardStar = useCallback(
    async (cardId) => {
      const previousCard = cardsRef.current.find((card) => card.id === cardId);
      if (!previousCard) return;
      const nextStarred = !previousCard.starred;

      setCards((prevCards) =>
        prevCards.map((card) =>
          card.id === cardId ? { ...card, starred: nextStarred } : card
        )
      );

      try {
        await updateCard(cardId, { starred: nextStarred });
      } catch (err) {
        setCards((prevCards) =>
          prevCards.map((card) =>
            card.id === cardId ? { ...card, starred: previousCard.starred } : card
          )
        );
        showToast(err?.message || 'Failed to update star status.');
      }
    },
    [showToast]
  );

  const handleResetSeedData = async () => {
    try {
      const seeded = await seedSampleData();
      setDecks(seeded.decks);
      setCards(seeded.cards);
      showToast('Sample data loaded.');
    } catch (err) {
      showToast(err?.message || 'Failed to load sample data.');
    }
  };

  const handleImportData = async ({ mode, decks: importedDecks, cards: importedCards }) => {
    try {
      const result = await importAppData({
        mode,
        decks: importedDecks,
        cards: importedCards,
      });
      setDecks(result.decks);
      setCards(result.cards);

      if (mode === 'replace') {
        setView('decks');
        setActiveDeckId(null);
        setStudySession(null);
        showToast(
          `Data replaced (${result.decks.length} decks, ${result.cards.length} cards).`
        );
      } else {
        showToast(
          `Data merged (+${result.addedDecksCount} decks, +${result.addedCardsCount} cards).`
        );
      }
    } catch (err) {
      showToast(err?.message || 'Failed to import data.');
    }
  };

  const anyModalOpen =
    deckModalState.isOpen ||
    Boolean(studySetupDeckId) ||
    isSyncModalOpen ||
    confirmState.isOpen;

  const toastElement = toastMessage ? (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-3 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto z-50 sm:max-w-md bg-slate-900 text-white text-sm px-4 py-2.5 rounded-lg border border-slate-700 text-center break-words"
    >
      {toastMessage}
    </div>
  ) : null;

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        showToast(error.message || 'Unable to sign out.');
        return;
      }
      clearApiTokenCache();
      setDecks([]);
      setCards([]);
      setView('decks');
      setActiveDeckId(null);
      setStudySession(null);
      setDeckModalState({ isOpen: false, deck: null });
      setStudySetupDeckId(null);
      setIsSyncModalOpen(false);
      await refetchSession();
    } catch (err) {
      showToast(err?.message || 'Unable to sign out.');
    } finally {
      setIsSigningOut(false);
    }
  };

  if (isSessionPending) {
    return (
      <div className="min-h-screen w-full bg-slate-50 text-slate-600 flex items-center justify-center px-4">
        <div className="flex items-center gap-2.5 text-sm font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <>
        <AuthScreen onAuthSuccess={refetchSession} />
        {toastElement}
      </>
    );
  }

  if (view === 'study' && activeDeck && studySession) {
    return (
      <>
        <StudyMode
          key={studySession.sessionKey}
          deck={activeDeck}
          cards={activeDeckCards}
          initialCardIds={studySession.cardIds}
          initialReversed={studySession.reversed}
          initialShuffled={studySession.shuffled}
          isModalOpen={anyModalOpen}
          onExit={handleGoHome}
          onSetCardStatus={handleSetCardStatus}
          onToggleCardStar={handleToggleCardStar}
          onNotify={showToast}
        />
        {toastElement}
      </>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900">
      <Navbar
        user={session.user}
        onGoHome={handleGoHome}
        onOpenSync={() => setIsSyncModalOpen(true)}
        onOpenNewDeck={handleOpenNewDeck}
        onSignOut={handleSignOut}
        isSigningOut={isSigningOut}
      />

      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 sm:py-8">
        {isLoadingData ? (
          <div className="py-20 flex items-center justify-center text-slate-600">
            <div className="flex items-center gap-2.5 text-sm font-medium">
              <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
              <span>Loading your flashcards...</span>
            </div>
          </div>
        ) : dataLoadError ? (
          <div className="max-w-md mx-auto my-12 bg-white border border-red-200 rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm font-medium text-red-700">{dataLoadError}</p>
            <button
              type="button"
              onClick={loadFromDatabase}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-900 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        ) : view === 'manage' && activeDeck ? (
          <CardManager
            deck={activeDeck}
            cards={activeDeckCards}
            onBack={handleGoHome}
            onStartStudy={handleStartStudy}
            onOpenStudySetup={(deckId) => setStudySetupDeckId(deckId)}
            onStartCustomStudy={handleStartCustomStudy}
            onAddCard={handleAddCard}
            onUpdateCard={handleUpdateCard}
            onDeleteCard={handleRequestDeleteCard}
            onSetCardStatus={handleSetCardStatus}
            onToggleCardStar={handleToggleCardStar}
          />
        ) : (
          <DeckList
            decks={decks}
            cards={cards}
            onStartStudy={handleStartStudy}
            onOpenStudySetup={(deckId) => setStudySetupDeckId(deckId)}
            onManageDeck={handleManageDeck}
            onEditDeck={handleEditDeck}
            onDeleteDeck={handleRequestDeleteDeck}
            onOpenNewDeck={handleOpenNewDeck}
            onResetSeedData={handleResetSeedData}
          />
        )}
      </main>

      <DeckModal
        isOpen={deckModalState.isOpen}
        initialDeck={deckModalState.deck}
        onClose={() => setDeckModalState({ isOpen: false, deck: null })}
        onSave={handleSaveDeck}
      />

      <StudySetupModal
        isOpen={Boolean(studySetupDeckId)}
        deck={studySetupDeck}
        cards={studySetupDeckCards}
        onClose={() => setStudySetupDeckId(null)}
        onStart={launchStudySession}
      />

      <SyncModal
        isOpen={isSyncModalOpen}
        decks={decks}
        cards={cards}
        onClose={() => setIsSyncModalOpen(false)}
        onImportData={handleImportData}
      />

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        variant={confirmState.variant}
        onConfirm={confirmState.onConfirm || (() => {})}
        onCancel={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />

      {toastElement}
    </div>
  );
}
