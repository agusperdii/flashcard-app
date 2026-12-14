export const STORAGE_KEY = 'flashcard_app_v1_data';
export const APP_NAME = 'FlashcardApp';
export const SCHEMA_VERSION = '1.0';

export const VALID_STATUSES = ['new', 'recognized', 'familiar', 'proficient'];

export const STATUS_CONFIG = {
  new: {
    value: 'new',
    label: 'New',
    shortcut: '1',
    dotClass: 'bg-slate-400',
    segmentClass: 'bg-slate-400',
    textClass: 'text-slate-600',
    activeBorderClass: 'border-slate-400 bg-slate-100',
  },
  recognized: {
    value: 'recognized',
    label: 'Recognized',
    shortcut: '2',
    dotClass: 'bg-amber-600',
    segmentClass: 'bg-amber-600',
    textClass: 'text-amber-700',
    activeBorderClass: 'border-amber-600 bg-slate-50',
  },
  familiar: {
    value: 'familiar',
    label: 'Familiar',
    shortcut: '3',
    dotClass: 'bg-blue-600',
    segmentClass: 'bg-blue-600',
    textClass: 'text-blue-700',
    activeBorderClass: 'border-blue-600 bg-slate-50',
  },
  proficient: {
    value: 'proficient',
    label: 'Proficient',
    shortcut: '4',
    dotClass: 'bg-green-600',
    segmentClass: 'bg-green-600',
    textClass: 'text-green-700',
    activeBorderClass: 'border-green-600 bg-slate-50',
  },
};

export const STATUS_LIST = VALID_STATUSES.map((key) => STATUS_CONFIG[key]);

export const STACKED_BAR_ORDER = ['proficient', 'familiar', 'recognized', 'new'];

export function normalizeCardStatus(status) {
  if (typeof status === 'string') {
    const normalized = status.trim().toLowerCase();
    if (VALID_STATUSES.includes(normalized)) {
      return normalized;
    }
  }
  return 'new';
}

export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function createSeedData() {
  const now = new Date().toISOString();
  const vocabDeckId = generateId();
  const awsDeckId = generateId();

  const decks = [
    {
      id: vocabDeckId,
      title: 'Academic English Vocabulary',
      description: 'Essential vocabulary for reading academic journals and formal essays.',
      category: 'Vocabulary',
      createdAt: now,
    },
    {
      id: awsDeckId,
      title: 'AWS Cloud Practitioner',
      description: 'Core concepts of cloud services, security, and AWS architecture.',
      category: 'Cloud Computing',
      createdAt: now,
    },
  ];

  const cards = [
    {
      id: generateId(),
      deckId: vocabDeckId,
      front: '{blue:**Ubiquitous**}\n{muted:/juːˈbɪk.wɪ.təs/ (adj.)}',
      back: 'Present, appearing, or found {hl:everywhere} at the same time.\n{green:Synonyms: omnipresent, pervasive}\n{muted:Example: Smartphones have become *ubiquitous* in modern classrooms.}',
      status: 'proficient',
      starred: false,
      createdAt: now,
    },
    {
      id: generateId(),
      deckId: vocabDeckId,
      front: '{blue:**Mitigate**}\n{muted:/ˈmɪt.ɪ.ɡeɪt/ (verb)}',
      back: 'To make something {hl:less severe}, harmful, or painful.\n{red:Antonym: aggravate}\n{muted:Example: Early planning helps *mitigate* financial risks.}',
      status: 'familiar',
      starred: false,
      createdAt: now,
    },
    {
      id: generateId(),
      deckId: vocabDeckId,
      front: '{blue:**Empirical**}\n{muted:/ɪmˈpɪr.ɪ.kəl/ (adj.)}',
      back: 'Based on __direct observation__, experiment, or evidence rather than pure theory.\n{muted:Example: The argument is supported by *empirical* evidence.}',
      status: 'recognized',
      starred: true,
      createdAt: now,
    },
    {
      id: generateId(),
      deckId: vocabDeckId,
      front: '{blue:**Corroborate**}\n{muted:/kəˈrɒb.ə.reɪt/ (verb)}',
      back: 'To {hl:confirm or support} a statement, finding, or theory with additional evidence.\n{green:Synonym: substantiate}\n{muted:Example: Two independent studies *corroborate* the initial findings.}',
      status: 'new',
      starred: true,
      createdAt: now,
    },
    {
      id: generateId(),
      deckId: vocabDeckId,
      front: '{blue:**Ambiguous**}\n{muted:/æmˈbɪɡ.ju.əs/ (adj.)}',
      back: 'Open to {amber:more than one interpretation}; unclear or inexact.\n{red:Antonym: unambiguous, explicit}\n{muted:Example: The policy contains *ambiguous* terms that require revision.}',
      status: 'new',
      starred: false,
      createdAt: now,
    },
    {
      id: generateId(),
      deckId: vocabDeckId,
      front: '{blue:**Pragmatic**}\n{muted:/præɡˈmæt.ɪk/ (adj.)}',
      back: 'Dealing with problems {hl:realistically and practically} rather than theoretically.\n{muted:Example: The committee adopted a *pragmatic* approach to budget limits.}',
      status: 'recognized',
      starred: false,
      createdAt: now,
    },
    {
      id: generateId(),
      deckId: awsDeckId,
      front: 'What is the primary purpose of {blue:**Amazon S3**}?',
      back: 'An {hl:object storage} service offering industry-leading **scalability**, **data availability**, **security**, and **performance**.',
      status: 'proficient',
      starred: false,
      createdAt: now,
    },
    {
      id: generateId(),
      deckId: awsDeckId,
      front: 'What is the main difference between an {blue:AWS Region} and an {amber:Availability Zone (AZ)}?',
      back: 'A {blue:**Region**} is a separate geographic area, while an {amber:**Availability Zone**} is one or more isolated data centers within a Region.',
      status: 'familiar',
      starred: false,
      createdAt: now,
    },
    {
      id: generateId(),
      deckId: awsDeckId,
      front: 'What does the {blue:**AWS Shared Responsibility Model**} define?',
      back: 'It divides security responsibilities:\n{green:AWS}: security __of__ the cloud infrastructure.\n{amber:Customer}: security __in__ the cloud (data, apps, and IAM).',
      status: 'recognized',
      starred: true,
      createdAt: now,
    },
    {
      id: generateId(),
      deckId: awsDeckId,
      front: 'Which AWS service manages user identities and access permissions?',
      back: '{blue:**AWS Identity and Access Management (IAM)**}, which enables fine-grained control over *users*, *groups*, *roles*, and *access policies*.',
      status: 'new',
      starred: false,
      createdAt: now,
    },
    {
      id: generateId(),
      deckId: awsDeckId,
      front: 'What is {blue:**Amazon CloudFront**} used for in web architecture?',
      back: 'A global {hl:content delivery network (CDN)} that delivers data, video, applications, and APIs with **low latency** through edge locations.',
      status: 'new',
      starred: false,
      createdAt: now,
    },
  ];

  return {
    appName: APP_NAME,
    schemaVersion: SCHEMA_VERSION,
    updatedAt: now,
    decks,
    cards,
  };
}

export function loadAppData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seed = createSeedData();
      saveAppData(seed.decks, seed.cards);
      return {
        decks: seed.decks,
        cards: seed.cards,
        storageError: null,
      };
    }

    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray(parsed.decks) &&
      Array.isArray(parsed.cards)
    ) {
      const normalizedCards = parsed.cards.map((card) => ({
        ...card,
        status: normalizeCardStatus(card?.status),
        starred: Boolean(card?.starred),
      }));

      return {
        decks: parsed.decks,
        cards: normalizedCards,
        storageError: null,
      };
    }

    const fallback = createSeedData();
    saveAppData(fallback.decks, fallback.cards);
    return {
      decks: fallback.decks,
      cards: fallback.cards,
      storageError: 'Local storage format was invalid. Sample data has been restored.',
    };
  } catch {
    const fallback = createSeedData();
    return {
      decks: fallback.decks,
      cards: fallback.cards,
      storageError: 'Local storage is unavailable. Changes will only persist for this session.',
    };
  }
}

export function saveAppData(decks, cards) {
  const payload = {
    appName: APP_NAME,
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    decks,
    cards,
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, error: null, payload };
  } catch {
    return {
      ok: false,
      error: 'Failed to save to localStorage. Check browser storage permissions or available space.',
      payload,
    };
  }
}

export function buildExportPayload(decks, cards) {
  return {
    appName: APP_NAME,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      decks,
      cards,
    },
  };
}

export function formatExportFilename(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `flashcard-backup-${year}-${month}-${day}.json`;
}

export function downloadExportJson(decks, cards) {
  const payload = buildExportPayload(decks, cards);
  const jsonString = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = formatExportFilename();
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function validateImportJson(rawText) {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    return { valid: false, error: 'JSON input is empty. Upload a .json file or paste valid JSON first.' };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, error: 'Invalid JSON syntax. Check quotes, commas, and braces.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, error: 'Root JSON structure must be an object.' };
  }

  if (!parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
    return { valid: false, error: 'Missing or invalid "data" object property.' };
  }

  const { decks, cards } = parsed.data;
  if (!Array.isArray(decks)) {
    return { valid: false, error: '"data.decks" must be an array.' };
  }

  if (!Array.isArray(cards)) {
    return { valid: false, error: '"data.cards" must be an array.' };
  }

  const normalizedDecks = [];
  for (let i = 0; i < decks.length; i += 1) {
    const deck = decks[i];
    if (!deck || typeof deck !== 'object' || Array.isArray(deck)) {
      return { valid: false, error: `Deck item at index ${i} must be an object.` };
    }
    if (typeof deck.id !== 'string' || deck.id.trim().length === 0) {
      return { valid: false, error: `Deck at index ${i} must have a non-empty string "id".` };
    }
    if (typeof deck.title !== 'string' || deck.title.trim().length === 0) {
      return { valid: false, error: `Deck at index ${i} must have a non-empty string "title".` };
    }

    normalizedDecks.push({
      id: deck.id.trim(),
      title: deck.title.trim(),
      description: typeof deck.description === 'string' ? deck.description.trim() : '',
      category: typeof deck.category === 'string' && deck.category.trim().length > 0 ? deck.category.trim() : 'General',
      createdAt: typeof deck.createdAt === 'string' ? deck.createdAt : new Date().toISOString(),
    });
  }

  const normalizedCards = [];
  for (let i = 0; i < cards.length; i += 1) {
    const card = cards[i];
    if (!card || typeof card !== 'object' || Array.isArray(card)) {
      return { valid: false, error: `Card item at index ${i} must be an object.` };
    }
    if (typeof card.id !== 'string' || card.id.trim().length === 0) {
      return { valid: false, error: `Card at index ${i} must have a non-empty string "id".` };
    }
    if (typeof card.deckId !== 'string' || card.deckId.trim().length === 0) {
      return { valid: false, error: `Card at index ${i} must have a non-empty string "deckId".` };
    }
    if (typeof card.front !== 'string' || card.front.trim().length === 0) {
      return { valid: false, error: `Card at index ${i} must have a non-empty string "front".` };
    }
    if (typeof card.back !== 'string' || card.back.trim().length === 0) {
      return { valid: false, error: `Card at index ${i} must have a non-empty string "back".` };
    }

    normalizedCards.push({
      id: card.id.trim(),
      deckId: card.deckId.trim(),
      front: card.front.trim(),
      back: card.back.trim(),
      status: normalizeCardStatus(card.status),
      starred: Boolean(card.starred),
      createdAt: typeof card.createdAt === 'string' ? card.createdAt : new Date().toISOString(),
    });
  }

  return {
    valid: true,
    error: null,
    decks: normalizedDecks,
    cards: normalizedCards,
  };
}

export function mergeImportedData(currentDecks, currentCards, importedDecks, importedCards) {
  const usedDeckIds = new Set(currentDecks.map((deck) => deck.id));
  const usedCardIds = new Set(currentCards.map((card) => card.id));
  const deckIdMap = new Map();

  let remappedDecksCount = 0;
  const newDecks = importedDecks.map((deck) => {
    let targetId = deck.id;
    if (usedDeckIds.has(targetId)) {
      targetId = generateId();
      remappedDecksCount += 1;
    }
    usedDeckIds.add(targetId);
    deckIdMap.set(deck.id, targetId);

    return {
      ...deck,
      id: targetId,
    };
  });

  const newCards = importedCards
    .map((card) => {
      const mappedDeckId = deckIdMap.get(card.deckId) || card.deckId;
      if (!usedDeckIds.has(mappedDeckId)) {
        return null;
      }

      let targetCardId = card.id;
      if (usedCardIds.has(targetCardId)) {
        targetCardId = generateId();
      }
      usedCardIds.add(targetCardId);

      return {
        ...card,
        id: targetCardId,
        deckId: mappedDeckId,
        status: normalizeCardStatus(card.status),
        starred: Boolean(card.starred),
      };
    })
    .filter(Boolean);

  return {
    decks: [...currentDecks, ...newDecks],
    cards: [...currentCards, ...newCards],
    addedDecksCount: newDecks.length,
    addedCardsCount: newCards.length,
    remappedDecksCount,
  };
}

export function replaceWithImportedData(importedDecks, importedCards) {
  const usedDeckIds = new Set();
  const usedCardIds = new Set();
  const deckIdMap = new Map();

  const decks = importedDecks.map((deck) => {
    let targetId = deck.id;
    if (usedDeckIds.has(targetId)) {
      targetId = generateId();
    }
    usedDeckIds.add(targetId);
    deckIdMap.set(deck.id, targetId);
    return {
      ...deck,
      id: targetId,
    };
  });

  const cards = importedCards
    .map((card) => {
      const mappedDeckId = deckIdMap.get(card.deckId) || card.deckId;
      if (!usedDeckIds.has(mappedDeckId)) {
        return null;
      }
      let targetCardId = card.id;
      if (usedCardIds.has(targetCardId)) {
        targetCardId = generateId();
      }
      usedCardIds.add(targetCardId);
      return {
        ...card,
        id: targetCardId,
        deckId: mappedDeckId,
        status: normalizeCardStatus(card.status),
        starred: Boolean(card.starred),
      };
    })
    .filter(Boolean);

  return {
    decks,
    cards,
  };
}
