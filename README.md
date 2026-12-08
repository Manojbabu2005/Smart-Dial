# SmartDial — Scan. Validate. Connect.

SmartDial is a mobile-first Progressive Web Application (PWA) built for telecallers on Android smartphones. It extracts customer mobile numbers from photos or screenshots using on-device OCR, validates Indian mobile numbers, persists your calling queue locally in IndexedDB, and launches sequential calls through Android's native SIM dialer (`tel:`).

---

## Features

- **Dashboard**: Real-time summary of Total Scanned, Valid, Invalid, Completed, Pending, and Skipped calls plus queue completion progress.
- **Image Capture & OCR**: Capture directly from your mobile rear camera (`capture="environment"`) or upload screenshots/images, enhance contrast, run Tesseract.js OCR with progress tracking, and manually fix any OCR typos.
- **Indian Mobile Validation**: Normalizes spaces, hyphens, parentheses, and optional `+91` / `91` / `0` prefixes; enforces `/^[6-9]\d{9}$/`; detects duplicates; and categorizes numbers into **Valid**, **Invalid**, and **Duplicates**.
- **Contact & Queue Management**: Search, filter valid/invalid or calling statuses, inline-edit and re-validate numbers, bulk select/approve/delete, remove duplicates, and reorder queue positions.
- **Sequential SIM Dialer**: User-controlled calling workflow with **Start Calling**, **Next & Call**, **Previous**, **Skip**, **Pause**, **Resume**, and **End Session**. Uses `window.location.href = "tel:<number>"` and never dials invalid or unapproved numbers.
- **Call Outcome Tracking & CSV Export**: Log outcomes (`Interested`, `Not Interested`, `No Answer`, `Busy`, `Call Back Later`, `Wrong Number`) with notes, filter history by outcome/status/date, and export to `.csv`.
- **Offline-First & Installable PWA**: All customer numbers and session progress are stored locally in browser IndexedDB (`smartdial_db`). Installable on Android home screens via `manifest.json` and `sw.js`.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **OCR**: Tesseract.js (client-side)
- **Storage**: Browser IndexedDB (zero external database or paid APIs)
- **Dialing**: Native Android `tel:` URL scheme
- **Hosting**: Vercel (SPA routing + HTTPS PWA support)

---

## Browser & SIM Dialing Constraints

Standard web applications cannot monitor call audio, detect when an ordinary cellular SIM call ends, read call duration, or silently place calls in the background. SmartDial is intentionally designed around a reliable **caller-controlled workflow**:

1. Tap **Start Calling** to open the Android SIM dialer with the current number.
2. Talk to the customer and end the call manually.
3. Return to SmartDial, select the **Call Outcome** and optional notes, and tap **Next & Call** to open the next number.

If a dialer launch fails or is cancelled, SmartDial keeps the number in the queue without skipping it.

---

## Local Development

### Prerequisites
- Node.js 18+ (tested on Node 24)
- npm 9+

### Setup & Commands

```bash
npm install
npm run dev
```

To test on an Android phone on the same Wi-Fi network:

```bash
npm run dev -- --host
```

Run unit tests:

```bash
npm test
```

Build and preview the production bundle locally:

```bash
npm run build
npm run preview
```

---

## Deploying to Vercel via GitHub

1. Push this repository to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial SmartDial release"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
2. Sign in to [Vercel](https://vercel.com) and click **Add New Project**.
3. Import your GitHub repository:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**. `vercel.json` automatically configures SPA routing and service-worker/manifest headers over HTTPS.

---

## Android Chrome Testing & PWA Install Checklist

1. Open your deployed HTTPS Vercel URL in **Android Chrome**.
2. Tap **Install App** in the top bar (or Chrome menu **Add to Home screen**) to install SmartDial.
3. Open **Scan Contacts**, test **Capture Image** (rear camera) and **Upload Image**.
4. Verify OCR extraction, manual correction, invalid number rejection, and duplicate filtering.
5. Save contacts, refresh the browser, and verify Dashboard & Contact List restore from IndexedDB.
6. Open **Start Calling**, tap **Start Calling**, confirm the native Android dialer opens with the right 10-digit number, return to SmartDial, log an outcome, and tap **Next & Call**.
7. Test **Pause**, refresh the page, confirm session restoration, then **Resume** and **Export CSV** from **Call History**.
