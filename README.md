# SmartDial — Scan. Validate. Connect.
# SmartDial

SmartDial is a mobile-first Progressive Web Application (PWA) built for telecallers on Android smartphones. It extracts customer mobile numbers from photos or screenshots using on-device OCR, validates Indian mobile numbers, persists your calling queue locally in IndexedDB, and launches sequential calls through Android's native SIM dialer (`tel:`).
**Scan. Validate. Connect.**

SmartDial is a mobile-first, local-first Progressive Web Application (PWA) built with React, Vite, Tailwind CSS, Tesseract.js, and IndexedDB to automate contact extraction, Indian mobile number validation, queue preparation, and sequential SIM calling on Android smartphones.

---

## Features
## Table of Contents

- **Dashboard**: Real-time summary of Total Scanned, Valid, Invalid, Completed, Pending, and Skipped calls plus queue completion progress.
- **Image Capture & OCR**: Capture directly from your mobile rear camera (`capture="environment"`) or upload screenshots/images, enhance contrast, run Tesseract.js OCR with progress tracking, and manually fix any OCR typos.
- **Indian Mobile Validation**: Normalizes spaces, hyphens, parentheses, and optional `+91` / `91` / `0` prefixes; enforces `/^[6-9]\d{9}$/`; detects duplicates; and categorizes numbers into **Valid**, **Invalid**, and **Duplicates**.
- **Contact & Queue Management**: Search, filter valid/invalid or calling statuses, inline-edit and re-validate numbers, bulk select/approve/delete, remove duplicates, and reorder queue positions.
- **Sequential SIM Dialer**: User-controlled calling workflow with **Start Calling**, **Next & Call**, **Previous**, **Skip**, **Pause**, **Resume**, and **End Session**. Uses `window.location.href = "tel:<number>"` and never dials invalid or unapproved numbers.
- **Call Outcome Tracking & CSV Export**: Log outcomes (`Interested`, `Not Interested`, `No Answer`, `Busy`, `Call Back Later`, `Wrong Number`) with notes, filter history by outcome/status/date, and export to `.csv`.
- **Offline-First & Installable PWA**: All customer numbers and session progress are stored locally in browser IndexedDB (`smartdial_db`). Installable on Android home screens via `manifest.json` and `sw.js`.
- [1. Project Title](#1-project-title)
- [2. Project Overview](#2-project-overview)
- [3. Problem Statement](#3-problem-statement)
- [4. Project Objectives](#4-project-objectives)
- [5. Key Features](#5-key-features)
- [6. How SmartDial Works](#6-how-smartdial-works)
- [7. System Architecture](#7-system-architecture)
- [8. Complete Project Folder Structure](#8-complete-project-folder-structure)
- [9. Technology Stack](#9-technology-stack)
- [10. Detailed Technical Implementation](#10-detailed-technical-implementation)
- [11. Application Pages](#11-application-pages)
- [12. Installation and Setup](#12-installation-and-setup)
- [13. Environment Variables](#13-environment-variables)
- [14. Deployment](#14-deployment)
- [15. Testing](#15-testing)
- [16. Browser and Device Compatibility](#16-browser-and-device-compatibility)
- [17. Security and Privacy](#17-security-and-privacy)
- [18. Known Limitations](#18-known-limitations)
- [19. Future Enhancements](#19-future-enhancements)
- [20. Troubleshooting](#20-troubleshooting)
- [21. Learning Outcomes](#21-learning-outcomes)
- [22. Author and Project Information](#22-author-and-project-information)
- [23. License](#23-license)

---

## Tech Stack
## 1. Project Title

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **OCR**: Tesseract.js (client-side)
- **Storage**: Browser IndexedDB (zero external database or paid APIs)
- **Dialing**: Native Android `tel:` URL scheme
- **Hosting**: Vercel (SPA routing + HTTPS PWA support)
**SmartDial** — *Scan. Validate. Connect.*

SmartDial is an OCR-based sequential SIM dialing web application designed to help telecallers convert printed sheets, handwritten lists, or screenshots of customer phone numbers into a validated, persistent calling queue without manually retyping every number into a phone dialer.

---

## Browser & SIM Dialing Constraints
## 2. Project Overview

Standard web applications cannot monitor call audio, detect when an ordinary cellular SIM call ends, read call duration, or silently place calls in the background. SmartDial is intentionally designed around a reliable **caller-controlled workflow**:
### What SmartDial Is
SmartDial is a client-side React Progressive Web Application (`smartdial@0.1.0`) that runs directly in a smartphone or desktop browser. It combines on-device Optical Character Recognition (`tesseract.js`), rule-based Indian mobile number extraction and validation, browser IndexedDB persistence (`smartdial_db`), native `tel:` URI launching, call outcome logging, and CSV report generation.

1. Tap **Start Calling** to open the Android SIM dialer with the current number.
2. Talk to the customer and end the call manually.
3. Return to SmartDial, select the **Call Outcome** and optional notes, and tap **Next & Call** to open the next number.
### What Problem It Solves
Telecallers frequently receive customer leads as paper printouts, WhatsApp screenshots, or photos of spreadsheets. Manually reading each 10-digit number, typing it into the Android Phone app, checking whether a number was already dialed, and writing down outcomes on paper slows down calling and causes frequent misdials.

If a dialer launch fails or is cancelled, SmartDial keeps the number in the queue without skipping it.
### Why This Project Was Developed
SmartDial was built to eliminate repetitive manual dialer entry in everyday telecalling workflows using zero paid cloud APIs, zero external backend servers, and full offline-capable local persistence on the caller's own device.

### Who Can Use It
- Individual telecallers and field sales representatives using Android smartphones
- Small business support or follow-up teams working from image/screenshot contact sheets
- Academic, admissions, or event outreach coordinators dialing Indian mobile lists

### Why It Is Useful Compared With Manual Dialing
- **Automated Number Extraction**: Extracts phone numbers from images or pasted text in seconds rather than typing digit by digit.
- **Built-in Guardrails**: Enforces Indian 10-digit mobile validation (`/^[6-9]\d{9}$/`) and blocks invalid or unapproved numbers from ever being dialed.
- **Persistent Queue State**: Saves queue order, active position, paused state, and call outcomes in IndexedDB across page reloads.
- **One-Tap Reporting**: Exports filtered call logs and notes directly to an Excel-compatible CSV file.

---

## Local Development
## 3. Problem Statement

### Prerequisites
- Node.js 18+ (tested on Node 24)
- npm 9+
Manual telecalling from unstructured contact lists introduces several operational bottlenecks:

### Setup & Commands
1. **Error-Prone Manual Entry**: Typing dozens or hundreds of 10-digit numbers into a phone keypad leads to transposed digits and wasted calls.
2. **Unfiltered Noise and Invalid Numbers**: Lead sheets often mix dates, invoice/order IDs, landlines, incomplete numbers, and duplicates alongside valid mobile numbers.
3. **Lack of Queue Continuity**: Switching between a gallery image, notes app, and phone dialer makes it easy to lose track of which customer was called last.
4. **Fragmented Outcome Tracking**: Recording whether a customer was *Interested*, *Busy*, or asked for a *Call Back Later* on separate sheets delays follow-ups and reporting.
5. **Browser Telephony Constraints**: Standard web applications cannot silently place calls or detect when an ordinary cellular SIM call finishes, requiring a reliable, caller-controlled handoff rather than brittle automation claims.

```bash
npm install
npm run dev
```
---

To test on an Android phone on the same Wi-Fi network:
## 4. Project Objectives

```bash
npm run dev -- --host
- Provide a mobile-first, one-handed interface optimized for Android Chrome with accessible light and dark themes.
- Support both rear-camera image capture and device image upload with preview, contrast preprocessing, and live OCR progress feedback.
- Extract potential Indian mobile numbers while filtering out unrelated numeric tokens such as dates, timestamps, decimals, list serial prefixes, and long numeric IDs.
- Validate numbers strictly against `/^[6-9]\d{9}$/` after careful prefix normalization (`+91`, `0091`, 12-digit `91`, and 11-digit `0`), categorizing results into **Valid**, **Invalid**, and **Duplicate** buckets.
- Persist scanned batches, contacts, queue order, calling session state, and call history locally in IndexedDB with zero external backend dependencies.
- Deliver a sequential SIM dialing workflow (`Start Calling`, `Next & Call`, `Previous`, `Skip`, `Pause`, `Resume`, `End Session`) using `window.location.href = "tel:<number>"` without accidentally skipping failed or cancelled dialer launches.
- Enable structured call outcome tracking and safe RFC 4180 CSV export.
- Package the application as an installable PWA configured for zero-config SPA deployment on Vercel.

---

## 5. Key Features

### Implementation Status Summary

| Feature Area | Status | Notes |
| :--- | :--- | :--- |
| Dashboard & live KPI metrics | Implemented | Reads live counts from IndexedDB (`getDashboardSummary`) |
| Image capture (`capture="environment"`), upload & Tesseract.js OCR | Implemented | Includes optional canvas preprocessing, progress bar, cancel, and manual text correction; on-device camera/OCR accuracy requires real Android hardware verification |
| Indian mobile extraction, validation & deduplication | Implemented | Covered by Node unit tests (`tests/numberService.test.js`) |
| Contact list management & queue reordering | Implemented | Search, valid/invalid & status filters, inline edit, bulk approve/delete, duplicate removal, Move Up/Down |
| Sequential SIM dialing & call outcome tracking | Implemented | Uses `tel:` URI with strict approval guards; real Android Chrome SIM dialer handoff requires on-device verification |
| Call history & CSV export | Implemented | Status, outcome, date filters, summary strip, and CSV download (`tests/csvExport.test.js`) |
| Settings & theme management | Implemented | Light/dark theme persisted in `localStorage`; two-step confirmed data clearing |
| IndexedDB local persistence | Implemented | Verified in Node via in-memory `indexedDB` shim; real browser storage persistence requires browser verification |
| PWA manifest, service worker & install prompt | Implemented | `manifest.json`, `sw.js`, PNG/SVG icons, and `beforeinstallprompt` handler; Android home-screen install requires HTTPS verification |
| Live `'calling'` row state badge | Partially Implemented | `ContactTable.jsx` defines a `'calling'` badge style, while `useCallingQueue.js` tracks active dial attempts in `dialAttemptedForId` and writes `'completed'` or `'skipped'` to contact records |

### Detailed Feature Breakdown

- **Dashboard and Statistics**: Displays six live KPI cards (**Total Scanned**, **Valid Numbers**, **Invalid Numbers**, **Completed Calls**, **Pending Calls**, **Skipped Calls**) alongside a queue completion progress bar and quick-action links to `/scan` and `/calling`.
- **Contact Scanning and OCR**: Captures photos via `<input type="file" accept="image/*" capture="environment" />` or accepts file uploads/drag-and-drop. Runs `tesseract.js` (`eng`) with optional grayscale + `1.25x` contrast preprocessing, live progress updates, `AbortController` cancellation, confidence score, raw debug view, and an editable OCR text correction box.
- **Phone Number Extraction**: Sanitizes dates, times, decimals, and leading list serial prefixes (`1. `, `2) `) line by line before matching phone-like spans and ignoring unrelated long IDs (`> 12` digits without `+`).
- **Mobile Number Validation**: Rejects candidates containing letters or unsupported symbols, rejects incomplete (`< 10` digits) or over-length (`> 10` digits) numbers, and checks `/^[6-9]\d{9}$/`.
- **Duplicate Contact Detection**: Flags duplicate normalized 10-digit numbers during scan extraction, skips already-stored valid numbers when saving a batch to IndexedDB, prevents duplicate manual additions, and provides a one-click **Remove Duplicates** cleanup action in Contact List.
- **Contact Management**: Supports inline editing (with automatic re-validation), approval toggling (`Approved` / `Unapproved`), single and bulk deletion, search, validation/status filtering, and Move Up / Move Down queue reordering.
- **Sequential Dialing and Calling Queue**: Manages valid and approved contacts sequentially with large one-handed buttons (**Start Calling** / **Call Current Number** / **Redial**, **Previous**, **Skip**, **Next & Call**, **Save Outcome & Move to Next (Without Auto-Dial)**, **Pause**, **Resume**, **End Session**) plus six call outcomes (`Interested`, `Not Interested`, `No Answer`, `Busy`, `Call Back Later`, `Wrong Number`) and notes.
- **Calling History**: Displays logged calls with search, call status filter, outcome filter, date filter (`All Dates`, `Today`, `Last 7 Days`), summary counts, clear-history confirmation, and CSV export.
- **Settings and Theme Management**: Switches light/dark mode (`smartdial_theme` in `localStorage`) and allows clearing contacts/session or resetting all IndexedDB stores.
- **Data Persistence**: Stores `scans`, `contacts`, `callHistory`, and `appState` locally in IndexedDB (`smartdial_db` v1).
- **PWA and Installation Support**: Registers `/sw.js` in production builds, provides `192x192` and `512x512` PNG icons plus SVG icon in `public/manifest.json`, and exposes an **Install App** button in the navbar when the browser triggers `beforeinstallprompt`.

---

## 6. How SmartDial Works

The actual end-to-end user workflow implemented in the codebase is as follows:

1. **Open Dashboard (`/`)**: `Dashboard.jsx` queries `getDashboardSummary()` from `storageService.js` to display current scan and call metrics.
2. **Capture or Upload Image (`/scan`)**: On `ScanContacts.jsx`, `ImageUploader.jsx` lets the user take a photo with the rear camera or upload an image file, preview it, remove or replace it, and optionally enable contrast enhancement.
3. **Run On-Device OCR**: Clicking **Process Image with OCR** invokes `extractTextFromImage()` (`ocrService.js`), which optionally preprocesses the image on an HTML canvas and runs a `tesseract.js` English worker while reporting progress to `ProgressIndicator.jsx`.
4. **Correct OCR Mistakes (Optional)**: The extracted text populates an editable **Manual Correction Editor** (with a toggleable **Raw OCR Debug** view) so the user can fix OCR character mistakes (e.g., `O` vs `0`) or paste raw text directly.
5. **Extract, Categorize & Review Numbers**: `extractAndValidateNumbers()` (`numberService.js`) parses the text into **Valid**, **Invalid**, and **Duplicate** buckets inside `NumberValidationPanel.jsx`. Users can edit invalid numbers inline (triggering `recategorizeEntries()`), delete entries, add numbers manually, and toggle approval checkboxes.
6. **Save to IndexedDB**: Clicking **Save Contacts to Queue** executes `saveScannedBatch()`, persisting valid contacts (and optionally invalid contacts for later review, which remain unapproved and non-dialable) into IndexedDB while skipping numbers already saved.
7. **Organize Queue (`/contacts`)**: On `ContactList.jsx`, the user searches, filters by `All`/`Valid`/`Invalid` and calling status, fixes or approves numbers, removes duplicates, and reorders queue positions with Move Up / Move Down.
8. **Sequential SIM Calling (`/calling`)**: `useCallingQueue()` loads only contacts that pass `canInitiateCall()` (`validationStatus === 'valid' && approved === true`) and restores any previous `callingSession` from IndexedDB.
   - Tapping **Start Calling** validates the active contact and synchronously sets `window.location.href = "tel:<number>"` via `openDialer()`.
   - After completing the call on the phone's native dialer, the user returns to SmartDial, selects a **Call Outcome** and optional notes, and taps **Next & Call** (which persists the current call record to `contacts` and `callHistory` and opens the dialer for the next contact) or **Save Outcome & Move to Next (Without Auto-Dial)**.
   - If the dialer fails to launch or is cancelled, `useCallingQueue` keeps the current number selected without skipping it.
   - Users can also **Previous**, **Skip**, **Pause**, **Resume**, or **End Session** at any time; refreshing the page restores the saved contact and session status.
9. **Review & Export Reports (`/history`)**: `CallHistory.jsx` fetches `getCallHistory()`, filters logs by search text, status, outcome, or date range, and exports matching rows via `downloadCallHistoryCsv()`.

---

## 7. System Architecture

### Architectural Layers
- **UI Shell & Routing (`src/App.jsx`, `src/main.jsx`)**: Configures `BrowserRouter` with route-level code splitting (`React.lazy` and `Suspense`) for all secondary pages, manages global light/dark theme synchronization, captures `beforeinstallprompt`, and registers `/sw.js` in production.
- **Pages (`src/pages/`)**: Six route views (`Dashboard`, `ScanContacts`, `ContactList`, `CallingScreen`, `CallHistory`, `Settings`) coordinating user interactions with services and hooks.
- **Reusable Components (`src/components/`)**: Stateless and locally stateful UI modules (`Navbar`, `Sidebar`, `StatCard`, `ProgressIndicator`, `ImageUploader`, `NumberValidationPanel`, `ContactTable`, `CallControls`).
- **Custom Hook (`src/hooks/useCallingQueue.js`)**: Encapsulates calling queue state, IndexedDB session restoration, outcome persistence, and synchronous `tel:` invocation.
- **Service Layer (`src/services/`)**: Domain modules isolated from React UI:
  - `ocrService.js`: Canvas preprocessing and Tesseract.js worker lifecycle.
  - `numberService.js`: Line-aware extraction, Indian mobile validation, recategorization, and callable guard.
  - `callingService.js`: `CALL_OUTCOMES`, `canInitiateCall`, `buildTelUri`, and `openDialer`.
  - `storageService.js`: Promise-wrapped IndexedDB transactions across four object stores.
- **Utilities (`src/utils/`)**: Pure helpers for Indian phone formatting (`formatNumber.js`) and RFC 4180 CSV serialization/download (`csvExport.js`).
- **PWA Layer (`public/manifest.json`, `public/sw.js`)**: App-shell caching, offline navigation fallback, and installability metadata.

### Architecture Diagram

```mermaid
flowchart TD
    User["Telecaller (Android Chrome / Desktop Browser)"] --> UI["React UI Shell (App.jsx, Navbar, Sidebar)"]
    UI --> Pages["Pages (Dashboard, ScanContacts, ContactList, CallingScreen, CallHistory, Settings)"]
    Pages --> Components["UI Components (ImageUploader, NumberValidationPanel, ContactTable, CallControls, StatCard, ProgressIndicator)"]
    Pages --> Hook["Custom Hook (useCallingQueue.js)"]

    Pages --> OCR["ocrService.js (Canvas Preprocess + Tesseract.js)"]
    Pages --> Num["numberService.js & formatNumber.js"]
    Pages --> CSV["csvExport.js (RFC 4180 CSV Download)"]
    Hook --> Call["callingService.js (canInitiateCall & openDialer)"]
    Pages --> Store["storageService.js (IndexedDB Wrapper)"]
    Hook --> Store

    OCR --> BrowserMedia["Browser File / Camera Input & Canvas APIs"]
    Store --> IDB["IndexedDB (smartdial_db: scans, contacts, callHistory, appState)"]
    Call --> Tel["window.location.href = tel:number"]
    Tel --> Dialer["Native Android SIM Dialer"]
    UI --> PWA["Service Worker (public/sw.js) & Web Manifest (public/manifest.json)"]
```

Run unit tests:
---

```bash
npm test
## 8. Complete Project Folder Structure

Verified repository layout (excluding generated `node_modules/` and `dist/` build output):

```text
Smart Dial/
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── vercel.json
├── vite.config.js
├── public/
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── icon.svg
│   ├── manifest.json
│   └── sw.js
├── src/
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
│   ├── components/
│   │   ├── CallControls.jsx
│   │   ├── ContactTable.jsx
│   │   ├── ImageUploader.jsx
│   │   ├── Navbar.jsx
│   │   ├── NumberValidationPanel.jsx
│   │   ├── ProgressIndicator.jsx
│   │   ├── Sidebar.jsx
│   │   └── StatCard.jsx
│   ├── hooks/
│   │   └── useCallingQueue.js
│   ├── pages/
│   │   ├── CallHistory.jsx
│   │   ├── CallingScreen.jsx
│   │   ├── ContactList.jsx
│   │   ├── Dashboard.jsx
│   │   ├── ScanContacts.jsx
│   │   └── Settings.jsx
│   ├── services/
│   │   ├── callingService.js
│   │   ├── numberService.js
│   │   ├── ocrService.js
│   │   └── storageService.js
│   └── utils/
│       ├── csvExport.js
│       └── formatNumber.js
└── tests/
    ├── callingService.test.js
    ├── csvExport.test.js
    ├── numberService.test.js
    └── storageService.test.js
```

Build and preview the production bundle locally:
### Directory and File Responsibilities

```bash
npm run build
npm run preview
| Path | Responsibility |
| :--- | :--- |
| `index.html` | Root HTML template with mobile viewport (`viewport-fit=cover`), PWA meta tags, manifest link, `apple-touch-icon`, and inline script to apply saved dark theme before React mounts |
| `package.json` | Project metadata, npm scripts (`dev`, `build`, `preview`, `test`), and exact dependency declarations |
| `vite.config.js` | Vite configuration enabling `@vitejs/plugin-react` and `@tailwindcss/vite` |
| `vercel.json` | Vercel SPA fallback rewrite (`/(.*) -> /index.html`) and cache/content-type headers for `sw.js` and `manifest.json` |
| `.gitignore` | Excludes `node_modules`, `dist`, `.env*`, `.vercel`, logs, and `.DS_Store` |
| `public/` | Static PWA assets: `manifest.json`, service worker `sw.js`, vector icon `icon.svg`, and PNG icons `icon-192.png` / `icon-512.png` |
| `src/main.jsx` | Mounts React `StrictMode` root and registers `/sw.js` when `import.meta.env.PROD` is true |
| `src/App.jsx` | Router setup, lazy-loaded route definitions, theme state management, and `beforeinstallprompt` install listener |
| `src/index.css` | Tailwind CSS v4 entry (`@import "tailwindcss";`), class-based dark variant (`@custom-variant dark`), base typography, and `:focus-visible` outlines |
| `src/components/` | Reusable UI components for navigation, KPI display, progress bars, image capture, validation review, contact listing, and call controls |
| `src/pages/` | Six application screens mapped to routes `/`, `/scan`, `/contacts`, `/calling`, `/history`, and `/settings` |
| `src/hooks/` | `useCallingQueue.js` custom hook managing sequential queue state and persistent session lifecycle |
| `src/services/` | Core business logic for OCR (`ocrService.js`), extraction/validation (`numberService.js`), `tel:` dialing (`callingService.js`), and IndexedDB (`storageService.js`) |
| `src/utils/` | Pure formatting and CSV export helpers (`formatNumber.js`, `csvExport.js`) |
| `tests/` | Automated Node test suites covering validation, dialing guards, CSV escaping, and IndexedDB storage behavior |

---

## 9. Technology Stack

| Technology | Declared Version (`package.json`) | Purpose | Where Used |
| :--- | :--- | :--- | :--- |
| React | `^19.0.0` | Component UI rendering, hooks, lazy loading, and Suspense | `src/main.jsx`, `src/App.jsx`, `src/pages/*`, `src/components/*`, `src/hooks/*` |
| React DOM | `^19.0.0` | Browser DOM mounting (`createRoot`) | `src/main.jsx` |
| React Router DOM | `^7.1.1` | Client-side SPA routing (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `Link`, `Navigate`) | `src/App.jsx`, `src/components/Navbar.jsx`, `src/components/Sidebar.jsx`, pages |
| Vite | `^6.0.5` | Development server, ES module bundler, and production preview server | `vite.config.js`, `package.json` scripts |
| `@vitejs/plugin-react` | `^4.3.4` | Fast Refresh and JSX compilation for Vite | `vite.config.js` |
| Tailwind CSS & `@tailwindcss/vite` | `^4.0.0` | Utility-first styling, responsive design, and class-based dark mode | `src/index.css`, `vite.config.js`, all JSX components/pages |
| Lucide React | `^0.468.0` | Consistent vector icons across navigation, cards, forms, and buttons | `src/components/*`, `src/pages/*` |
| Tesseract.js | `^7.0.0` | Client-side OCR engine (`createWorker('eng', 1, ...)`) | `src/services/ocrService.js` |
| Browser IndexedDB API | Native Web API | Local persistent storage (`smartdial_db`) without external DBs | `src/services/storageService.js` |
| `tel:` URL Scheme | Native Web/Android URI | Launches the device's native SIM dialer on user click | `src/services/callingService.js` |
| Web App Manifest & Service Worker | Native Web APIs | Home-screen installation and offline app-shell caching | `public/manifest.json`, `public/sw.js`, `src/main.jsx`, `index.html` |
| Node Test Runner (`node --test`) | Built into Node.js | Zero-dependency unit tests with `node:test` and `node:assert/strict` | `package.json`, `tests/*.test.js` |

---

## 10. Detailed Technical Implementation

### React Component Architecture
SmartDial separates presentational UI from stateful orchestration:
- `App.jsx` owns top-level shell state (`theme` and `installPromptEvent`) and passes props (`theme`, `onToggleTheme`, `canInstall`, `onInstallApp`) to `Navbar` and `Settings`.
- Pages manage screen-level workflows and delegate UI rendering to focused components (`ImageUploader`, `NumberValidationPanel`, `ContactTable`, `CallControls`, `StatCard`, `ProgressIndicator`).

### React Router Navigation
- `App.jsx` imports `Dashboard` eagerly for fast initial paint and lazily loads `ScanContacts`, `ContactList`, `CallingScreen`, `CallHistory`, and `Settings` via `React.lazy()`.
- Unknown paths redirect safely to `/` via `<Route path="*" element={<Navigate to="/" replace />} />`.
- `Sidebar.jsx` renders a persistent left sidebar on `lg+` screens and a fixed 6-column bottom navigation bar on mobile screens (`min-h-[56px]` touch targets).

### React Hooks and State Management
- Standard hooks (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`) manage local UI state, object URL lifecycle cleanup (`URL.revokeObjectURL`), `AbortController` OCR cancellation, and memoized table/history filtering.
- `useCallingQueue()` in `src/hooks/useCallingQueue.js` centralizes all calling queue state (`queue`, `currentIndex`, `sessionStatus`, `dialAttemptedForId`, `stats`, `loading`, `error`, `notice`).

### OCR Implementation (`src/services/ocrService.js`)
`extractTextFromImage(imageSource, options)` optionally runs `preprocessImageForOcr()` first, which scales images larger than `2000px` (`MAX_DIMENSION`) using `createImageBitmap`, converts pixels to grayscale, and applies `1.25x` contrast enhancement on a `<canvas>` before exporting a PNG blob. It then initializes a Tesseract.js v7 English worker with `preserve_interword_spaces: '1'`, maps internal logger statuses to readable messages, supports cancellation via `AbortSignal`, and always terminates the worker in `finally`.

```js
worker = await createWorker('eng', 1, {
  logger: (message) => {
    if (aborted) return;
    const rawProgress = typeof message.progress === 'number' ? message.progress : 0;
    const pct = Math.max(5, Math.min(99, Math.round(rawProgress * 100)));
    onProgress?.({
      progress: message.status === 'recognizing text' ? pct : Math.min(40, pct),
      status: formatStatus(message.status),
    });
  },
});
```

### Phone Number Extraction and Validation Logic (`src/utils/formatNumber.js` & `src/services/numberService.js`)
1. `sanitizeTextBeforeExtraction()` processes text line by line, stripping leading list serial prefixes (`1. `, `2) `, `12 - `), dates, timestamps, and decimal numbers.
2. `CANDIDATE_SPAN_PATTERN` matches single-line phone-like spans without crossing newlines, and `isPlausiblePhoneSpan()` requires at least 7 digits, at most 3 OCR typo letters, no multi-letter prefixes, and at most 12 digits unless prefixed with `+`.
3. `normalizeIndianMobile()` strips spaces, hyphens, parentheses, and dots while preserving letters so OCR typos (`98765O4321`) are caught instead of silently stripped. Prefix stripping handles `+91`, `0091`, 12-digit `91` (preserving valid 10-digit numbers starting with `91` such as `9123456789`), and 11-digit leading `0`.
4. `validateMobileCandidate()` validates against `INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/` and provides explicit failure reasons.
5. `recategorizeEntries()` re-evaluates all entries across **Valid**, **Invalid**, and **Duplicate** buckets whenever a user edits or deletes a number.

### Calling Queue Implementation (`src/hooks/useCallingQueue.js`)
- Filters persisted contacts using `canInitiateCall()`, ensuring only `valid` and `approved` contacts enter `queue`.
- Restores `currentContactId`, `sessionStatus`, and `dialAttemptedForId` from IndexedDB (`appState` store) on mount so browser refreshes do not lose progress.
- `next()` computes the next index, synchronously invokes `openDialer(nextContact)` when `autoDial && sessionStatus === 'active'`, persists the finished contact via `recordCallUpdate()`, and updates session state.

### Native Phone Dialer Integration (`src/services/callingService.js`)
`openDialer(contact, navigateFn)` enforces `buildTelUri(contact)` (which throws if `!canInitiateCall(contact)`) and executes `window.location.href = "tel:" + normalized` inside a `try/catch` block, returning `{ launched: boolean, uri: string, error?: string }`. If `launched` is `false`, `useCallingQueue` leaves the contact selected so no number is accidentally skipped.

### IndexedDB and Local Data Persistence (`src/services/storageService.js`)
`openDatabase()` initializes IndexedDB `smartdial_db` (version `1`) with four object stores:
- `scans` (`keyPath: 'id'`)
- `contacts` (`keyPath: 'id'`, indexes: `order`, `number`, `validationStatus`, `callingStatus`)
- `callHistory` (`keyPath: 'id'`, indexes: `contactId`, `calledAt`, `outcome`)
- `appState` (`keyPath: 'key'`)

Transactions are wrapped by `runTransaction(storeNames, mode, work)` with `oncomplete`, `onerror`, and `onabort` handlers.

### Dark Mode Implementation (`index.html`, `src/index.css`, `src/App.jsx`)
- `src/index.css` configures class-based dark mode via `@custom-variant dark (&:where(.dark, .dark *));`.
- An inline script in `index.html` reads `localStorage.getItem('smartdial_theme')` (falling back to `prefers-color-scheme: dark`) and applies the `.dark` class on `<html>` before first paint to prevent theme flash.
- `App.jsx` toggles `.dark` on `document.documentElement` and persists changes to `localStorage`.

### PWA Manifest, Service Worker, and Offline Caching Strategy (`public/manifest.json`, `public/sw.js`)
- `manifest.json` defines `display: "standalone"`, `start_url: "/"`, `scope: "/"`, `theme_color: "#2563eb"`, `background_color: "#0f172a"`, and `192x192` / `512x512` PNG + SVG icons.
- `sw.js` (`CACHE_NAME = 'smartdial-shell-v1'`) precaches `/`, `/index.html`, `/manifest.json`, `/icon.svg`, `/icon-192.png`, and `/icon-512.png` on `install`, cleans older cache versions on `activate`, handles same-origin `GET` requests only, uses **network-first with `/index.html` cache fallback** for `navigate` requests, and uses **cache-first with background network refresh** for same-origin static assets.

### Error Handling
- File validation errors on image selection (`!file.type.startsWith('image/')`), empty OCR output, and user-cancelled OCR (`AbortError`) are surfaced cleanly via alert banners in `ImageUploader` and `ScanContacts`.
- IndexedDB transaction errors, dialer launch errors, and empty queue states are caught and displayed in accessible `role="alert"` banners across `ContactList`, `CallingScreen`, `CallHistory`, and `Settings`.

---

## Deploying to Vercel via GitHub
## 11. Application Pages

1. Push this repository to a GitHub repository:
### 1. Dashboard (`src/pages/Dashboard.jsx`, route `/`)
- **Purpose**: Gives telecallers an immediate overview of scanned contacts, validation health, and call progress.
- **Main Functionality**: Fetches `getDashboardSummary()` on mount, computes `completionPct`, displays six KPI cards, and provides quick-start links plus a workflow and browser limitation summary.
- **Components Used**: `StatCard`, `ProgressIndicator`, React Router `Link`, Lucide icons.
- **Interactions**: Reads live aggregated data from IndexedDB `contacts` via `storageService.js`.

### 2. Scan Contacts (`src/pages/ScanContacts.jsx`, route `/scan`)
- **Purpose**: Captures/uploads contact sheets, runs OCR, lets users fix typos, validates numbers, and saves batches locally.
- **Main Functionality**: Object URL preview & cleanup, Tesseract.js progress & cancellation, **Manual Correction Editor** vs **Raw OCR Debug** toggle, number extraction/re-validation, inline edit/delete/approve/manual add, and batch saving (`saveScannedBatch()`).
- **Components Used**: `ImageUploader`, `ProgressIndicator`, `NumberValidationPanel`, `Link`.
- **Interactions**: Calls `ocrService.js`, `numberService.js`, and `storageService.js`.

### 3. Contact List (`src/pages/ContactList.jsx`, route `/contacts`)
- **Purpose**: Central workspace for managing all persisted contacts and preparing the calling queue.
- **Main Functionality**: Search across number/original/outcome/notes, filter by validation (`all`, `valid`, `invalid`) and calling status (`all`, `pending`, `completed`, `skipped`), add numbers manually, inline edit (re-validates automatically), single/bulk delete, bulk approve/unapprove, **Remove Duplicates**, and Move Up / Move Down queue reordering (enabled when search/filters are cleared).
- **Components Used**: `ContactTable`, `Link`.
- **Interactions**: Reads and mutates `contacts` in IndexedDB via `storageService.js`.

### 4. Calling Screen (`src/pages/CallingScreen.jsx`, route `/calling`)
- **Purpose**: Executes the sequential SIM dialing workflow and logs customer call outcomes.
- **Main Functionality**: Displays queue progress, active customer number (`formatDisplayNumber`), session status badge (`Ready to Start`, `Session Active`, `Paused`, `Queue Completed`), one-handed dial controls, 6 outcome buttons, optional notes field, and an **Approved Calling Queue** jump list.
- **Components Used**: `CallControls`, `ProgressIndicator`, `Link`.
- **Interactions**: Uses `useCallingQueue()` (`useCallingQueue.js`), `CALL_OUTCOMES` (`callingService.js`), and `formatDisplayNumber` (`formatNumber.js`).

### 5. Call History (`src/pages/CallHistory.jsx`, route `/history`)
- **Purpose**: Displays timestamped call logs and generates CSV reports.
- **Main Functionality**: Renders a 4-card summary strip (**Matching Logs**, **Completed**, **Interested**, **Callbacks / Skipped**), search box, status/outcome/date filters (`Today`, `Last 7 Days`), responsive cards/table, two-step **Clear History**, and **Export CSV**.
- **Components Used**: Self-contained page with `Link` and Lucide icons.
- **Interactions**: Reads/clears `callHistory` via `storageService.js` and exports CSV via `downloadCallHistoryCsv()` (`csvExport.js`).

### 6. Settings (`src/pages/Settings.jsx`, route `/settings`)
- **Purpose**: Controls application theme and local storage maintenance.
- **Main Functionality**: Toggles light/dark mode, displays current stored contact count from `getDashboardSummary()`, and offers two-step confirmed **Clear Contact List** (`clearAllContacts`) and **Reset All Local Data** (`clearAllData`).
- **Components Used**: Receives `theme` and `onToggleTheme` props from `App.jsx`.
- **Interactions**: Queries and clears IndexedDB stores via `storageService.js`.

---

## 12. Installation and Setup

### Prerequisites
- **Node.js** (v18+ recommended; verified in this workspace with `Node.js` supporting `node --test`)
- **npm**
- **Git**

### Local Setup Steps

1. **Clone the repository**
   ```bash
   git init
   git add .
   git commit -m "Initial SmartDial release"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   git clone https://github.com/Manojbabu2005/Smart-Dial.git
   cd Smart-Dial
   ```
2. Sign in to [Vercel](https://vercel.com) and click **Add New Project**.
3. Import your GitHub repository:

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   To expose the dev server on your local Wi-Fi network for testing on an Android phone:
   ```bash
   npm run dev -- --host
   ```

4. **Create a production build**
   ```bash
   npm run build
   ```

5. **Preview the production build locally**
   ```bash
   npm run preview
   ```

---

## 13. Environment Variables

No environment variables are currently required or used in SmartDial. Inspection of the repository confirms there are no `.env` files and no `import.meta.env.VITE_*` secrets or API keys anywhere in `src/`.

---

## 14. Deployment

SmartDial is pre-configured for deployment on **Vercel** via GitHub.

### Deploying to Vercel
1. Push your code to the GitHub repository (`https://github.com/Manojbabu2005/Smart-Dial`).
2. Log in to [Vercel](https://vercel.com), click **Add New Project**, and import `Manojbabu2005/Smart-Dial`.
3. Confirm the project settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**. `vercel.json` automatically configures SPA routing and service-worker/manifest headers over HTTPS.
4. Deploy. Every subsequent push to the connected GitHub branch automatically triggers a new Vercel build and deployment.

### Included Vercel Configuration (`vercel.json`)
- **SPA Routing Rewrite**: Rewrites `/(.*)` to `/index.html` so direct visits or refreshes on `/scan`, `/contacts`, `/calling`, `/history`, and `/settings` load cleanly without `404` errors.
- **PWA Headers**: Disables caching on `/sw.js` (`Cache-Control: no-cache, no-store, must-revalidate`) and sets `Content-Type: application/manifest+json; charset=utf-8` with `must-revalidate` on `/manifest.json`.

---

## Android Chrome Testing & PWA Install Checklist
## 15. Testing

1. Open your deployed HTTPS Vercel URL in **Android Chrome**.
2. Tap **Install App** in the top bar (or Chrome menu **Add to Home screen**) to install SmartDial.
3. Open **Scan Contacts**, test **Capture Image** (rear camera) and **Upload Image**.
4. Verify OCR extraction, manual correction, invalid number rejection, and duplicate filtering.
5. Save contacts, refresh the browser, and verify Dashboard & Contact List restore from IndexedDB.
6. Open **Start Calling**, tap **Start Calling**, confirm the native Android dialer opens with the right 10-digit number, return to SmartDial, log an outcome, and tap **Next & Call**.
7. Test **Pause**, refresh the page, confirm session restoration, then **Resume** and **Export CSV** from **Call History**.
### Existing Automated Tests
SmartDial uses Node's built-in test runner (`node --test tests/*.test.js`) configured via `"test"` in `package.json`:

| Test File | What It Verifies |
| :--- | :--- |
| `tests/numberService.test.js` | Prefix normalization (`+91`, `91`, `0`, spaces, hyphens), `/^[6-9]\d{9}$/` validation, noise filtering, duplicate categorization, edit recategorization, and callable guards |
| `tests/callingService.test.js` | `CALL_OUTCOMES` values, `canInitiateCall` / `buildTelUri` guards against invalid or unapproved contacts, and `openDialer` error safety |
| `tests/csvExport.test.js` | `escapeCsvCell` RFC 4180 quoting, formula-injection prefix escaping, and `buildCallHistoryCsv` column/row output |
| `tests/storageService.test.js` | Batch saving, duplicate skipping, invalid-to-valid edit updates, reordering, dashboard summary counts, deletion, call history logging, and calling session persistence (using an in-memory `indexedDB` test shim) |

### Running Tests
```bash
npm test
```

Verified execution output in this environment: **11/11 tests passed** (`0` failed) across the four test files above, and `npm run build` completed cleanly with `dist/` chunks generated.

### Manual Testing Procedures (Recommended on Android Chrome & Desktop)
1. **OCR & Validation**: Upload or capture a photo with mixed valid, invalid, and duplicate Indian mobile numbers; verify progress indicator, raw OCR debug text, manual correction, and category tabs.
2. **Persistence**: Save extracted contacts to the queue, hard-refresh the browser, and confirm Dashboard counts and Contact List rows persist.
3. **Contact Management**: Search, filter `Valid`/`Invalid`, edit an invalid number to valid, reorder contacts, and run **Remove Duplicates**.
4. **Sequential SIM Dialing (Android Chrome)**: Open `/calling`, tap **Start Calling**, verify the Android Phone app opens with the exact 10-digit number, cancel or complete the call, return to SmartDial, select an outcome + note, and tap **Next & Call**. Test **Pause**, refresh the tab, confirm state restores, then **Resume** and **End Session**.
5. **History & CSV Export**: Open `/history`, apply status/outcome/date filters, click **Export CSV**, and verify the downloaded `.csv` in Excel or Google Sheets.
6. **PWA Installability**: On deployed HTTPS Vercel URL in Android Chrome, tap **Install App** (or Chrome's **Add to Home screen**) and verify standalone launch.

---

## 16. Browser and Device Compatibility

- **Desktop Browsers (Chrome, Edge, Firefox)**: Full UI, image upload, Tesseract.js OCR, IndexedDB persistence, Contact List management, Call History, and CSV export work on desktop. Clicking `tel:` on desktop depends on whether an external calling handler is registered with the OS.
- **Mobile Browsers (Android Chrome — Primary Target)**: Supports rear-camera capture (`capture="environment"`), one-handed bottom navigation, native SIM dialer launching via `tel:`, and PWA home-screen installation over HTTPS.
- **iOS Safari**: Supports `tel:` dialing and basic web app usage; `beforeinstallprompt` is Chromium-specific (iOS uses Share → *Add to Home Screen*), and camera/PWA behavior has not been verified on iOS hardware.
- **Important Telephony Limitation**: A standard website using `tel:` URLs can only *request* the device's native dialer to open with a pre-filled number. It **cannot** silently place calls in the background, programmatically control dual-SIM slot selection, read call audio/status, or reliably detect when a user ends a SIM call via ordinary browser APIs.

---

## 17. Security and Privacy

- **Local-First Data Storage**: All scanned text, extracted numbers, contact queues, calling session states, and call history records are stored exclusively in the user's browser IndexedDB (`smartdial_db`). Theme preference is stored in `localStorage` (`smartdial_theme`).
- **No Backend Server or Third-Party Lead Storage**: SmartDial does not send customer phone numbers, images, or call notes to any SmartDial backend or paid API.
- **Tesseract.js Asset Fetching**: While images and extracted text stay in browser memory/IndexedDB, `tesseract.js` fetches its English language traineddata/WASM worker assets from its default CDN on initial OCR use unless already cached by the browser.
- **CSV Formula Injection Mitigation**: `escapeCsvCell()` prefixes untrusted note values starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with a single quote (`'`) before spreadsheet export.
- **Privacy Considerations**: Because IndexedDB is unencrypted at the application layer, anyone with physical access to an unlocked phone or browser profile can view stored numbers. Users on shared devices should use **Settings → Reset All Local Data** when finished.
- **Recommended Security Improvements**: Add optional PIN/passcode lock or Web Crypto encryption at rest for sensitive lead lists, and self-host Tesseract.js WASM/traineddata assets in `public/` with strict Content Security Policy (CSP) headers if strict air-gapped compliance is required.

---

## 18. Known Limitations

1. **Manual Return & Advancement Required**: Browser APIs cannot detect SIM call completion or duration; the caller must manually return to SmartDial and tap **Next & Call** or **Skip**.
2. **OCR Accuracy Depends on Image Quality**: Blurry photos, low lighting, tilted pages, or cursive handwriting can produce OCR misreads requiring manual edits in the text editor or validation panel.
3. **First-Run Internet Dependency for OCR Language Data**: Initial Tesseract.js OCR execution requires network access to fetch English traineddata unless already cached by the browser (app-shell `sw.js` only caches same-origin assets).
4. **Device-Local Storage & Eviction Risk**: IndexedDB data is isolated to a single browser on a single device and can be erased if the user clears browser site data or if the OS evicts storage under severe disk pressure.
5. **Queue Reordering Scope**: Move Up / Move Down queue reordering in `ContactList.jsx` is disabled while search queries or validation/status filters are active to prevent ambiguous queue index updates.
6. **Hardware Verification Pending**: Automated tests use Node unit tests and an in-memory `indexedDB` shim; live Android Chrome camera capture, real-photo OCR, dual-SIM dialer handoff, and Android PWA installation require on-device verification.

---

## 19. Future Enhancements

The following features are **planned suggestions and not yet implemented**:

- **Native Android Wrapper / App**: Package via Capacitor or TWA/Android Intent integrations if deeper device workflows are desired in the future.
- **Improved OCR Accuracy**: Self-hosted `eng.traineddata`, adaptive thresholding/deskewing preprocessing, and digit-focused OCR modes.
- **Expanded Import & Export**: Direct `.csv`, `.xlsx`, and `.vcf` contact imports alongside summary PDF/CSV reports.
- **Optional Encrypted Cloud Sync**: Opt-in authenticated backup/sync across devices for teams.
- **Advanced Calling Analytics**: Daily/weekly conversion charts, callback reminders, and time-of-day outcome trends.
- **Cross-Batch Duplicate & Name Matching**: Fuzzy name/note association alongside phone number deduplication.
- **Enhanced Accessibility**: Screen-reader live region announcements for OCR progress and keyboard-accessible drag/drop reordering.
- **Large-List Performance**: Virtualized list rendering (`react-window` or pagination) for queues exceeding several thousand contacts.

---

## 20. Troubleshooting

| Issue | Likely Cause | Practical Solution |
| :--- | :--- | :--- |
| **`npm run dev -- --host` fails in some npm configurations** | npm CLI flag parsing differs across shells/versions | Run `npx vite --host` directly or add `"dev:host": "vite --host"` |
| **OCR fails or stalls on first scan** | Offline on first run before Tesseract.js downloads `eng.traineddata` | Ensure an active internet connection for the first OCR scan, then re-test |
| **OCR extracts wrong digits (e.g., `O` instead of `0`)** | Low contrast, glare, or handwriting in the photo | Enable **Enhance contrast for camera photos**, retake in brighter lighting, or fix typos in the **Manual Correction Editor** or **Invalid Numbers** edit box |
| **Refreshing `/calling` or `/contacts` returns 404 on static hosting** | Missing SPA rewrite rules | Ensure `vercel.json` is deployed with the `/(.*) -> /index.html` rewrite |
| **Clicking Start Calling does nothing on desktop** | Desktop OS has no default `tel:` handler app configured | Test sequential dialing on Android Chrome, or use **Save Outcome & Move to Next (Without Auto-Dial)** on desktop |
| **Contacts disappeared after clearing browser history** | Site data / IndexedDB was wiped by browser cleanup | Export reports regularly using **Export CSV** in **Call History** |
| **Install App button does not appear** | App is served over plain HTTP (non-localhost), already installed, or browser does not emit `beforeinstallprompt` | Serve over HTTPS (such as Vercel) and open in Android Chrome; use Chrome menu → **Add to Home screen** if needed |

---

## 21. Learning Outcomes

This project demonstrates practical engineering skills across modern frontend and browser-platform development:
- **Modular React Architecture**: Clean separation of pages, presentational components, custom hooks, services, and pure utilities.
- **Client-Side Computer Vision / OCR**: Running WebAssembly-backed OCR (`tesseract.js`) in the browser with canvas preprocessing, progress callbacks, and `AbortController` cancellation.
- **Defensive Data Validation**: Designing regex + prefix-aware parsers (`/^[6-9]\d{9}$/`) that avoid corrupting valid numbers (`91...`) while catching OCR letter errors.
- **Offline-First IndexedDB Engineering**: Structuring multi-store transactions, secondary indexes, and persistent session recovery without external databases.
- **Progressive Web App (PWA) Delivery**: Configuring Web App Manifests, service worker caching strategies, code splitting (`React.lazy`), and Vercel SPA rewrites.
- **Realistic Platform Constraint Handling**: Designing reliable human-in-the-loop workflows around browser telephony security limits (`tel:` URIs).
- **Automated Testing**: Writing zero-dependency Node test suites with mocks/shims for browser storage and DOM/navigation hooks.

---

## 22. Author and Project Information

- **Project Name**: SmartDial
- **GitHub Repository**: [https://github.com/Manojbabu2005/Smart-Dial](https://github.com/Manojbabu2005/Smart-Dial)
- **Author**: Manoj Babu Chittimilla
- **Core Technologies**: React 19, Vite 6, Tailwind CSS v4, React Router v7, Tesseract.js v7, Lucide React, IndexedDB, PWA (`manifest.json` + Service Worker), Vercel

---

## 23. License

No `LICENSE` file is currently present in this repository, and no open-source license has been specified yet.
