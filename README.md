<div align="center">

# FlashcardApp

**A minimalist, mobile-first web flashcard application built for focused vocabulary learning and active recall.**

![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=flat-square&logo=vite&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=111827)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![DaisyUI](https://img.shields.io/badge/DaisyUI-4.x-5A0EF8?style=flat-square&logo=daisyui&logoColor=white)
![AWS Amplify](https://img.shields.io/badge/AWS_Amplify-Ready-FF9900?style=flat-square&logo=awsamplify&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-0F172A?style=flat-square)

</div>

---

## Overview

**FlashcardApp** is a distraction-free, client-side flashcard studio designed around Swiss/Nordic functional minimalism and thumb-zone mobile ergonomics. It runs entirely in the browser using `localStorage` with zero backend dependencies, supports resilient cross-device JSON backup and merge sync, and ships ready for one-click deployment on **AWS Amplify**.

---

## Key Features

### Focused Vocabulary & Active Recall Workflow
- **4-Stage Mastery System:** Track familiarity with `New`, `Recognized`, `Familiar`, and `Proficient` levels without forced auto-advancing.
- **Custom Study Sessions:** Launch sessions for **All Cards**, **Unmastered** (excluding `Proficient`), **New & Recognized**, **Starred**, or manually **Selected Cards**.
- **Active Recall Direction Swap:** Flip card orientation (`Front - Back` or `Back - Front`) on the fly without mutating stored data.
- **In-Place Fisher-Yates Shuffle:** Shuffle only the remaining queue mid-session while preserving completed progress and saved familiarity statuses.
- **Drill Unmastered:** One-tap review of non-proficient cards right from the session summary screen.

### Visual-First Minimalism & Mobile Ergonomics
- **Thumb-Zone Study Dock (`100dvh`):** Full-viewport mobile study layout with bottom-aligned controls, `safe-area-inset-bottom` support, and `44px+` touch targets.
- **Mobile Floating Action Buttons (FAB):** One-handed creation of decks and cards on mobile screens (`< 640px`), automatically repositioning above selection action bars.
- **Zero Horizontal Overflow:** Strict viewport locking (`overflow-x: hidden`, `overscroll-behavior-x: none`, `touch-action: pan-y`) and `16px` mobile inputs to prevent iOS Safari auto-zoom.
- **Visual Progress Indicators:** Stacked segmented progress bars on decks and segmented step tracks during study sessions instead of cluttered counters.
- **Editorial Typography:** Clean `Montserrat` interface paired with `Georgia` serif card content for comfortable long-form reading.

### Rich String Formatting (XSS-Safe)
- **Inline Styling & Semantic Colors:** Format card `front` and `back` strings directly in JSON or via the built-in Mini Formatting Toolbar with live preview:
  - `**bold**`, `*italic*`, `__underline__`, `\n` (multiline)
  - `{blue:text}`, `{amber:text}`, `{green:text}`, `{red:text}`, `{muted:text}`, `{hl:text}`
- **Zero `dangerouslySetInnerHTML`:** Rendered via a lightweight recursive React tokenizer (`src/utils/richText.jsx`) with graceful plain-text fallback for malformed tags and `stripFormatting()` for accurate search.

### Offline-First & Cross-Device Sync
- **Protected `localStorage` Engine:** Wrapped in `try...catch` with automatic schema normalization and onboarding sample decks.
- **JSON Export & Import:** Download dated backups (`flashcard-backup-YYYY-MM-DD.json`), copy to clipboard, or restore via file upload / paste.
- **Smart Merge with UUID Remapping:** Safely merge backups from another device without ID collisions while automatically remapping `deckId` references.

---

## Keyboard Shortcuts

Available during **Study Mode** (automatically disabled while typing or when modals are open):

| Key | Action |
| :--- | :--- |
| `Space` | Flip active card (`FRONT` / `BACK`) |
| `ArrowLeft` | Previous card |
| `ArrowRight` | Next card / Finish session |
| `1` | Mark active card as `New` |
| `2` | Mark active card as `Recognized` |
| `3` | Mark active card as `Familiar` |
| `4` | Mark active card as `Proficient` |
| `S` | Toggle star on active card |
| `Ctrl+Enter` / `Cmd+Enter` | Submit card form |

---

## Tech Stack

- **Build Tool:** [Vite](https://vite.dev/)
- **UI Framework:** [React 18](https://react.dev/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) + [DaisyUI](https://daisyui.com/) (custom neutral `minimal` theme)
- **Icons:** [Lucide React](https://lucide.dev/) (`strokeWidth={1.75}`)
- **Persistence:** Browser `localStorage` + JSON Export/Import
- **Hosting:** [AWS Amplify Hosting](https://aws.amazon.com/amplify/) (`amplify.yml` included)

---

## Project Structure

```text
flashcard-app/
├── amplify.yml               # AWS Amplify CI/CD build specification
├── index.html                # HTML entry (Montserrat font & viewport-fit=cover)
├── package.json
├── postcss.config.js
├── tailwind.config.js        # Typography & custom minimal DaisyUI theme
├── vite.config.js
└── src/
    ├── main.jsx
    ├── index.css             # Viewport lock & 3D flip card utilities
    ├── App.jsx               # Root state & view orchestration
    ├── utils/
    │   ├── storage.js        # localStorage CRUD, seed data, JSON sync & validation
    │   └── richText.jsx      # XSS-safe rich text tokenizer & stripFormatting helper
    └── components/
        ├── Navbar.jsx        # Responsive minimalist top bar
        ├── DeckList.jsx      # Deck grid, stacked progress bars & mobile FAB
        ├── DeckModal.jsx     # Create/edit deck bottom-sheet modal
        ├── StudySetupModal.jsx # Session scope, direction & order configuration
        ├── CardManager.jsx   # Search, multi-filter, starring, selection & mobile FAB
        ├── StudyMode.jsx     # 100dvh 3D flip study stage & thumb-zone dock
        ├── SyncModal.jsx     # Cross-device JSON export & validated import
        └── ConfirmModal.jsx  # Accessible confirmation dialog
```

---

## Getting Started

### Prerequisites

- Node.js `18+`
- npm `9+`

### Installation & Local Development

```bash
# Clone the repository
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>

# Install dependencies
npm install

# Start development server
npm run dev
```

### Production Build

```bash
# Build static assets into dist/
npm run build

# Preview production build locally
npm run preview
```

---

## Data Schema (JSON Sync)

Exported backups follow a versioned, validated schema:

```json
{
  "appName": "FlashcardApp",
  "schemaVersion": "1.0",
  "exportedAt": "2026-12-14T12:30:00.000Z",
  "data": {
    "decks": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "title": "Academic English Vocabulary",
        "description": "Essential vocabulary for reading academic journals and formal essays.",
        "category": "Vocabulary",
        "createdAt": "2026-12-14T10:00:00.000Z"
      }
    ],
    "cards": [
      {
        "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
        "deckId": "550e8400-e29b-41d4-a716-446655440000",
        "front": "Ubiquitous",
        "back": "Present, appearing, or found everywhere at the same time.",
        "status": "new",
        "starred": false,
        "createdAt": "2026-12-14T10:05:00.000Z"
      }
    ]
  }
}
```

---

## Deploying to AWS Amplify

This repository includes a ready-to-use `amplify.yml` build configuration for Vite + Neon Auth.

1. Push this repository to GitHub, GitLab, Bitbucket, or AWS CodeCommit.
2. Open **AWS Amplify Console** and select **Create new app** (or open your existing app).
3. Connect your Git provider, select your repository and target branch, and confirm that Amplify detects `amplify.yml`.
4. Add the required environment variables under **Hosting -> Environment variables**:
   - `VITE_NEON_AUTH_URL` — Your Neon Auth Base URL (same value as `NEON_AUTH_BASE_URL` from `neon neon-auth status`).
   - `VITE_API_URL` — Your deployed Neon Function API URL (from `neon functions get api`).
   - *(Optional)* `amplify.yml` falls back to `NEON_AUTH_BASE_URL` if set instead of `VITE_NEON_AUTH_URL`, and fails the build early if either required variable is missing.
5. Register your AWS Amplify origin as a **Trusted Domain** in Neon Auth (required so Neon Auth accepts requests/redirects from Amplify; include `https://` and omit any trailing slash):
   ```bash
   neon neon-auth domain add https://<branch>.<app-id>.amplifyapp.com
   ```
   If you attach a custom domain or use Amplify branch previews, register each origin as well.
6. Configure the SPA rewrite rule under **Hosting -> Rewrites and redirects -> Manage redirects**:
   - **Source address:** `/<*>`
   - **Target address:** `/index.html`
   - **Type:** `200 (Rewrite)`
7. Trigger a redeploy in AWS Amplify after setting the environment variable.

---

## License

Distributed under the **MIT License**.
