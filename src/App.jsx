import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import DeckList from './components/DeckList.jsx';
import DeckModal from './components/DeckModal.jsx';
import StudySetupModal from './components/StudySetupModal.jsx';
import CardManager from './components/CardManager.jsx';
import StudyMode from './components/StudyMode.jsx';
import SyncModal from './components/SyncModal.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import { authClient, isAuthConfigured } from './lib/auth.js';
import {
  createSeedData,
  generateId,
  loadAppData,
  mergeImportedData,
  normalizeCardStatus,
  replaceWithImportedData,
  saveAppData,
} from './utils/storage.js';

function AuthMissingNotice() {
  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 text-center space-y-2">
        <h1 className="font-sans font-bold text-lg text-slate-900">
          Authentication Not Configured
        </h1>
        <p className="text-sm text-slate-600">
          Set <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800">VITE_NEON_AUTH_URL</code> in your environment variables (e.g. AWS Amplify Console &rarr; Hosting &rarr; Environment variables) and redeploy.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  if (!isAuthConfigured || !authClient) {
    return <AuthMissingNotice />;
  }

  return <AuthenticatedApp />;
}

function AuthenticatedApp() {
  const {
    data: session,
    isPending: isSessionPending,
    refetch: refetchSession,
  } = authClient.useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const initialState = useMemo(() => loadAppData(), []);
  const [decks, setDecks] = useState(initialState.decks);
  const [cards, setCards] = useState(initialState.cards);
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

  const [toastMessage, setToastMessage] = useState(initialState.storageError || '');
  const toastTimerRef = useRef(null);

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

  const persistData = useCallback(
    (nextDecks, nextCards) => {
      setDecks(nextDecks);
      setCards(nextCards);
      const result = saveAppData(nextDecks, nextCards);
      if (!result.ok && result.error) {
        showToast(result.error);
      }
    },
    [showToast]
  );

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

  const handleSaveDeck = ({ id, title, category, description }) => {
    if (id) {
      const nextDecks = decks.map((deck) =>
        deck.id === id ? { ...deck, title, category, description } : deck
      );
      persistData(nextDecks, cards);
      showToast('Deck updated.');
    } else {
      const newDeck = {
        id: generateId(),
        title,
        category,
        description,
        createdAt: new Date().toISOString(),
      };
      persistData([newDeck, ...decks], cards);
      showToast('Deck created.');
    }
    setDeckModalState({ isOpen: false, deck: null });
  };

  const handleRequestDeleteDeck = (deck) => {
    const count = cards.filter((card) => card.deckId === deck.id).length;
    setConfirmState({
      isOpen: true,
      title: 'Delete Deck',
      message: `Delete "${deck.title}" and its ${count} card${count === 1 ? '' : 's'}? This action cannot be undone.`,
      confirmLabel: 'Delete Deck',
      variant: 'destructive',
      onConfirm: () => {
        const nextDecks = decks.filter((item) => item.id !== deck.id);
        const nextCards = cards.filter((card) => card.deckId !== deck.id);
        persistData(nextDecks, nextCards);
        if (activeDeckId === deck.id) {
          setActiveDeckId(null);
          setStudySession(null);
          setView('decks');
        }
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        showToast('Deck deleted.');
      },
    });
  };

  const handleAddCard = (deckId, { front, back, status = 'new' }) => {
    const newCard = {
      id: generateId(),
      deckId,
      front,
      back,
      status: normalizeCardStatus(status),
      starred: false,
      createdAt: new Date().toISOString(),
    };
    persistData(decks, [...cards, newCard]);
    showToast('Card added.');
  };

  const handleUpdateCard = (cardId, { front, back, status }) => {
    const nextCards = cards.map((card) =>
      card.id === cardId
        ? {
            ...card,
            front,
            back,
            status: status ? normalizeCardStatus(status) : card.status,
          }
        : card
    );
    persistData(decks, nextCards);
    showToast('Card updated.');
  };

  const handleRequestDeleteCard = (card) => {
    setConfirmState({
      isOpen: true,
      title: 'Delete Card',
      message: 'Permanently delete this card from the deck?',
      confirmLabel: 'Delete Card',
      variant: 'destructive',
      onConfirm: () => {
        const nextCards = cards.filter((item) => item.id !== card.id);
        persistData(decks, nextCards);
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        showToast('Card deleted.');
      },
    });
  };

  const handleSetCardStatus = useCallback(
    (cardId, status) => {
      const normalized = normalizeCardStatus(status);
      setCards((prevCards) => {
        const nextCards = prevCards.map((card) =>
          card.id === cardId ? { ...card, status: normalized } : card
        );
        saveAppData(decks, nextCards);
        return nextCards;
      });
    },
    [decks]
  );

  const handleToggleCardStar = useCallback(
    (cardId) => {
      setCards((prevCards) => {
        const nextCards = prevCards.map((card) =>
          card.id === cardId ? { ...card, starred: !card.starred } : card
        );
        saveAppData(decks, nextCards);
        return nextCards;
      });
    },
    [decks]
  );

  const handleResetSeedData = () => {
    const seed = createSeedData();
    persistData(seed.decks, seed.cards);
    showToast('Sample data loaded.');
  };

  const handleImportData = ({ mode, decks: importedDecks, cards: importedCards }) => {
    if (mode === 'replace') {
      const replaced = replaceWithImportedData(importedDecks, importedCards);
      persistData(replaced.decks, replaced.cards);
      setView('decks');
      setActiveDeckId(null);
      setStudySession(null);
      showToast(
        `Data replaced (${replaced.decks.length} decks, ${replaced.cards.length} cards).`
      );
      return;
    }

    const merged = mergeImportedData(decks, cards, importedDecks, importedCards);
    persistData(merged.decks, merged.cards);
    showToast(
      `Data merged (+${merged.addedDecksCount} decks, +${merged.addedCardsCount} cards).`
    );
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
        {view === 'manage' && activeDeck ? (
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
