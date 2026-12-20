import crypto from "node:crypto";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { Pool } from "pg";
import { attachDatabasePool } from "@neon/functions";
import { createRemoteJWKSet, jwtVerify } from "jose";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
});
attachDatabasePool(pool);

const jwksUrl = process.env.NEON_AUTH_JWKS_URL;
const authBaseUrl = process.env.NEON_AUTH_BASE_URL;
const jwks = jwksUrl ? createRemoteJWKSet(new URL(jwksUrl)) : null;
const issuer = authBaseUrl ? new URL(authBaseUrl).origin : null;

const VALID_STATUSES = new Set(["new", "recognized", "familiar", "proficient"]);

function normalizeStatus(value: unknown): string {
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (VALID_STATUSES.has(normalized)) {
      return normalized;
    }
  }
  return "new";
}

function mapDeckRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description ?? ""),
    category: String(row.category ?? "General"),
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

function mapCardRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    deckId: String(row.deck_id),
    front: String(row.front),
    back: String(row.back),
    status: normalizeStatus(row.status),
    starred: Boolean(row.starred),
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

function buildSeedRecords() {
  const now = new Date().toISOString();
  const vocabDeckId = crypto.randomUUID();
  const awsDeckId = crypto.randomUUID();

  const decks = [
    {
      id: vocabDeckId,
      title: "Academic English Vocabulary",
      description:
        "Essential vocabulary for reading academic journals and formal essays.",
      category: "Vocabulary",
      createdAt: now,
    },
    {
      id: awsDeckId,
      title: "AWS Cloud Practitioner",
      description:
        "Core concepts of cloud services, security, and AWS architecture.",
      category: "Cloud Computing",
      createdAt: now,
    },
  ];

  const cards = [
    {
      id: crypto.randomUUID(),
      deckId: vocabDeckId,
      front: "{blue:**Ubiquitous**}\n{muted:/juːˈbɪk.wɪ.təs/ (adj.)}",
      back: "Present, appearing, or found {hl:everywhere} at the same time.\n{green:Synonyms: omnipresent, pervasive}\n{muted:Example: Smartphones have become *ubiquitous* in modern classrooms.}",
      status: "proficient",
      starred: false,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      deckId: vocabDeckId,
      front: "{blue:**Mitigate**}\n{muted:/ˈmɪt.ɪ.ɡeɪt/ (verb)}",
      back: "To make something {hl:less severe}, harmful, or painful.\n{red:Antonym: aggravate}\n{muted:Example: Early planning helps *mitigate* financial risks.}",
      status: "familiar",
      starred: false,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      deckId: vocabDeckId,
      front: "{blue:**Empirical**}\n{muted:/ɪmˈpɪr.ɪ.kəl/ (adj.)}",
      back: "Based on __direct observation__, experiment, or evidence rather than pure theory.\n{muted:Example: The argument is supported by *empirical* evidence.}",
      status: "recognized",
      starred: true,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      deckId: vocabDeckId,
      front: "{blue:**Corroborate**}\n{muted:/kəˈrɒb.ə.reɪt/ (verb)}",
      back: "To {hl:confirm or support} a statement, finding, or theory with additional evidence.\n{green:Synonym: substantiate}\n{muted:Example: Two independent studies *corroborate* the initial findings.}",
      status: "new",
      starred: true,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      deckId: vocabDeckId,
      front: "{blue:**Ambiguous**}\n{muted:/æmˈbɪɡ.ju.əs/ (adj.)}",
      back: "Open to {amber:more than one interpretation}; unclear or inexact.\n{red:Antonym: unambiguous, explicit}\n{muted:Example: The policy contains *ambiguous* terms that require revision.}",
      status: "new",
      starred: false,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      deckId: vocabDeckId,
      front: "{blue:**Pragmatic**}\n{muted:/præɡˈmæt.ɪk/ (adj.)}",
      back: "Dealing with problems {hl:realistically and practically} rather than theoretically.\n{muted:Example: The committee adopted a *pragmatic* approach to budget limits.}",
      status: "recognized",
      starred: false,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      deckId: awsDeckId,
      front: "What is the primary purpose of {blue:**Amazon S3**}?",
      back: "An {hl:object storage} service offering industry-leading **scalability**, **data availability**, **security**, and **performance**.",
      status: "proficient",
      starred: false,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      deckId: awsDeckId,
      front:
        "What is the main difference between an {blue:AWS Region} and an {amber:Availability Zone (AZ)}?",
      back: "A {blue:**Region**} is a separate geographic area, while an {amber:**Availability Zone**} is one or more isolated data centers within a Region.",
      status: "familiar",
      starred: false,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      deckId: awsDeckId,
      front: "What does the {blue:**AWS Shared Responsibility Model**} define?",
      back: "It divides security responsibilities:\n{green:AWS}: security __of__ the cloud infrastructure.\n{amber:Customer}: security __in__ the cloud (data, apps, and IAM).",
      status: "recognized",
      starred: true,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      deckId: awsDeckId,
      front:
        "Which AWS service manages user identities and access permissions?",
      back: "{blue:**AWS Identity and Access Management (IAM)**}, which enables fine-grained control over *users*, *groups*, *roles*, and *access policies*.",
      status: "new",
      starred: false,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      deckId: awsDeckId,
      front: "What is {blue:**Amazon CloudFront**} used for in web architecture?",
      back: "A global {hl:content delivery network (CDN)} that delivers data, video, applications, and APIs with **low latency** through edge locations.",
      status: "new",
      starred: false,
      createdAt: now,
    },
  ];

  return { decks, cards };
}

type Variables = {
  userId: string;
};

const app = new Hono<{ Variables: Variables }>();

app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Authorization", "Content-Type"],
    maxAge: 86400,
  })
);

app.get("/health", (c) => c.json({ ok: true }));

app.use("*", async (c, next) => {
  if (c.req.method === "OPTIONS" || c.req.path === "/health") {
    return next();
  }

  if (!jwks || !issuer) {
    return c.json({ error: "Auth verifier is not configured on the server." }, 500);
  }

  const authHeader = c.req.header("authorization");
  if (!authHeader?.toLowerCase().startsWith("bearer ")) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const { payload } = await jwtVerify(token, jwks, { issuer });
    if (!payload.sub) {
      return c.json({ error: "Unauthorized" }, 401);
    }
    c.set("userId", payload.sub);
    return next();
  } catch {
    return c.json({ error: "Unauthorized" }, 401);
  }
});

app.get("/data", async (c) => {
  const userId = c.get("userId");
  const [decksResult, cardsResult] = await Promise.all([
    pool.query(
      `SELECT id, title, description, category, created_at
       FROM decks
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    ),
    pool.query(
      `SELECT id, deck_id, front, back, status, starred, created_at
       FROM cards
       WHERE user_id = $1
       ORDER BY created_at ASC`,
      [userId]
    ),
  ]);

  return c.json({
    decks: decksResult.rows.map(mapDeckRow),
    cards: cardsResult.rows.map(mapCardRow),
  });
});

app.post("/decks", async (c) => {
  const userId = c.get("userId");
  const body = await c.req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const category =
    typeof body?.category === "string" && body.category.trim().length > 0
      ? body.category.trim()
      : "General";
  const description =
    typeof body?.description === "string" ? body.description.trim() : "";

  if (!title) {
    return c.json({ error: "Deck title is required." }, 400);
  }

  const id = crypto.randomUUID();
  const result = await pool.query(
    `INSERT INTO decks (id, user_id, title, description, category)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, title, description, category, created_at`,
    [id, userId, title, description, category]
  );

  return c.json({ deck: mapDeckRow(result.rows[0]) }, 201);
});

app.put("/decks/:id", async (c) => {
  const userId = c.get("userId");
  const deckId = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const category =
    typeof body?.category === "string" && body.category.trim().length > 0
      ? body.category.trim()
      : "General";
  const description =
    typeof body?.description === "string" ? body.description.trim() : "";

  if (!title) {
    return c.json({ error: "Deck title is required." }, 400);
  }

  const result = await pool.query(
    `UPDATE decks
     SET title = $1, description = $2, category = $3, updated_at = NOW()
     WHERE id = $4 AND user_id = $5
     RETURNING id, title, description, category, created_at`,
    [title, description, category, deckId, userId]
  );

  if (result.rowCount === 0) {
    return c.json({ error: "Deck not found." }, 404);
  }

  return c.json({ deck: mapDeckRow(result.rows[0]) });
});

app.delete("/decks/:id", async (c) => {
  const userId = c.get("userId");
  const deckId = c.req.param("id");

  const result = await pool.query(
    `DELETE FROM decks WHERE id = $1 AND user_id = $2 RETURNING id`,
    [deckId, userId]
  );

  if (result.rowCount === 0) {
    return c.json({ error: "Deck not found." }, 404);
  }

  return c.json({ deletedId: deckId });
});

app.post("/cards", async (c) => {
  const userId = c.get("userId");
  const body = await c.req.json().catch(() => null);
  const deckId = typeof body?.deckId === "string" ? body.deckId.trim() : "";
  const front = typeof body?.front === "string" ? body.front.trim() : "";
  const back = typeof body?.back === "string" ? body.back.trim() : "";
  const status = normalizeStatus(body?.status);

  if (!deckId || !front || !back) {
    return c.json({ error: "deckId, front, and back are required." }, 400);
  }

  const deckCheck = await pool.query(
    `SELECT id FROM decks WHERE id = $1 AND user_id = $2`,
    [deckId, userId]
  );
  if (deckCheck.rowCount === 0) {
    return c.json({ error: "Deck not found." }, 404);
  }

  const id = crypto.randomUUID();
  const result = await pool.query(
    `INSERT INTO cards (id, user_id, deck_id, front, back, status, starred)
     VALUES ($1, $2, $3, $4, $5, $6, FALSE)
     RETURNING id, deck_id, front, back, status, starred, created_at`,
    [id, userId, deckId, front, back, status]
  );

  return c.json({ card: mapCardRow(result.rows[0]) }, 201);
});

app.patch("/cards/:id", async (c) => {
  const userId = c.get("userId");
  const cardId = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid request body." }, 400);
  }

  const updates: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (typeof body.front === "string") {
    const front = body.front.trim();
    if (!front) return c.json({ error: "Card front cannot be empty." }, 400);
    updates.push(`front = $${idx++}`);
    values.push(front);
  }
  if (typeof body.back === "string") {
    const back = body.back.trim();
    if (!back) return c.json({ error: "Card back cannot be empty." }, 400);
    updates.push(`back = $${idx++}`);
    values.push(back);
  }
  if (typeof body.status === "string") {
    updates.push(`status = $${idx++}`);
    values.push(normalizeStatus(body.status));
  }
  if (typeof body.starred === "boolean") {
    updates.push(`starred = $${idx++}`);
    values.push(body.starred);
  }

  if (updates.length === 0) {
    return c.json({ error: "No valid fields provided to update." }, 400);
  }

  updates.push("updated_at = NOW()");
  values.push(cardId, userId);

  const result = await pool.query(
    `UPDATE cards
     SET ${updates.join(", ")}
     WHERE id = $${idx++} AND user_id = $${idx}
     RETURNING id, deck_id, front, back, status, starred, created_at`,
    values
  );

  if (result.rowCount === 0) {
    return c.json({ error: "Card not found." }, 404);
  }

  return c.json({ card: mapCardRow(result.rows[0]) });
});

app.delete("/cards/:id", async (c) => {
  const userId = c.get("userId");
  const cardId = c.req.param("id");

  const result = await pool.query(
    `DELETE FROM cards WHERE id = $1 AND user_id = $2 RETURNING id`,
    [cardId, userId]
  );

  if (result.rowCount === 0) {
    return c.json({ error: "Card not found." }, 404);
  }

  return c.json({ deletedId: cardId });
});

app.post("/seed", async (c) => {
  const userId = c.get("userId");
  const seed = buildSeedRecords();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const deck of seed.decks) {
      await client.query(
        `INSERT INTO decks (id, user_id, title, description, category, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [deck.id, userId, deck.title, deck.description, deck.category, deck.createdAt]
      );
    }

    for (const card of seed.cards) {
      await client.query(
        `INSERT INTO cards (id, user_id, deck_id, front, back, status, starred, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          card.id,
          userId,
          card.deckId,
          card.front,
          card.back,
          card.status,
          card.starred,
          card.createdAt,
        ]
      );
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  const [decksResult, cardsResult] = await Promise.all([
    pool.query(
      `SELECT id, title, description, category, created_at
       FROM decks WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    ),
    pool.query(
      `SELECT id, deck_id, front, back, status, starred, created_at
       FROM cards WHERE user_id = $1 ORDER BY created_at ASC`,
      [userId]
    ),
  ]);

  return c.json(
    {
      decks: decksResult.rows.map(mapDeckRow),
      cards: cardsResult.rows.map(mapCardRow),
    },
    201
  );
});

app.post("/import", async (c) => {
  const userId = c.get("userId");
  const body = await c.req.json().catch(() => null);
  const mode = body?.mode === "replace" ? "replace" : "merge";
  const incomingDecks = Array.isArray(body?.decks) ? body.decks : null;
  const incomingCards = Array.isArray(body?.cards) ? body.cards : null;

  if (!incomingDecks || !incomingCards) {
    return c.json({ error: "decks and cards arrays are required." }, 400);
  }

  const client = await pool.connect();
  let addedDecksCount = 0;
  let addedCardsCount = 0;

  try {
    await client.query("BEGIN");

    if (mode === "replace") {
      await client.query(`DELETE FROM decks WHERE user_id = $1`, [userId]);
    }

    const deckIdMap = new Map<string, string>();

    for (const rawDeck of incomingDecks) {
      if (!rawDeck || typeof rawDeck !== "object") continue;
      const oldId = typeof rawDeck.id === "string" ? rawDeck.id.trim() : "";
      const title = typeof rawDeck.title === "string" ? rawDeck.title.trim() : "";
      if (!oldId || !title) continue;

      const newDeckId = crypto.randomUUID();
      deckIdMap.set(oldId, newDeckId);

      const description =
        typeof rawDeck.description === "string" ? rawDeck.description.trim() : "";
      const category =
        typeof rawDeck.category === "string" && rawDeck.category.trim().length > 0
          ? rawDeck.category.trim()
          : "General";
      const createdAt =
        typeof rawDeck.createdAt === "string"
          ? rawDeck.createdAt
          : new Date().toISOString();

      await client.query(
        `INSERT INTO decks (id, user_id, title, description, category, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [newDeckId, userId, title, description, category, createdAt]
      );
      addedDecksCount += 1;
    }

    for (const rawCard of incomingCards) {
      if (!rawCard || typeof rawCard !== "object") continue;
      const oldDeckId =
        typeof rawCard.deckId === "string" ? rawCard.deckId.trim() : "";
      const mappedDeckId = deckIdMap.get(oldDeckId);
      const front = typeof rawCard.front === "string" ? rawCard.front.trim() : "";
      const back = typeof rawCard.back === "string" ? rawCard.back.trim() : "";
      if (!mappedDeckId || !front || !back) continue;

      const newCardId = crypto.randomUUID();
      const status = normalizeStatus(rawCard.status);
      const starred = Boolean(rawCard.starred);
      const createdAt =
        typeof rawCard.createdAt === "string"
          ? rawCard.createdAt
          : new Date().toISOString();

      await client.query(
        `INSERT INTO cards (id, user_id, deck_id, front, back, status, starred, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          newCardId,
          userId,
          mappedDeckId,
          front,
          back,
          status,
          starred,
          createdAt,
        ]
      );
      addedCardsCount += 1;
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  const [decksResult, cardsResult] = await Promise.all([
    pool.query(
      `SELECT id, title, description, category, created_at
       FROM decks WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    ),
    pool.query(
      `SELECT id, deck_id, front, back, status, starred, created_at
       FROM cards WHERE user_id = $1 ORDER BY created_at ASC`,
      [userId]
    ),
  ]);

  return c.json({
    decks: decksResult.rows.map(mapDeckRow),
    cards: cardsResult.rows.map(mapCardRow),
    addedDecksCount,
    addedCardsCount,
  });
});

app.onError((err, c) => {
  console.error("Flashcard API error:", err);
  return c.json({ error: "Internal server error." }, 500);
});

export default app;
