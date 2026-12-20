# MASTER IELTS: Telegram Mini App + Admin Panel + Bot

A focused platform that presents the MASTER IELTS center and receives course applications.
**Not** an LMS: there are no student accounts, tests, lessons or progress tracking.

> Prototype. It is not officially affiliated with MASTER IELTS until the center authorizes it.
> The logo is a placeholder monogram, not the official logo.

| Part | Where | Stack |
|---|---|---|
| Telegram Mini App | `src/pages/*` (routes `/`) | React, Vite, Tailwind, `@twa-dev/sdk`, Lucide |
| Web Admin Panel | `src/pages/Admin/*` (route `/admin`) | same app, lazy-loaded |
| Backend + Bot | `functions/` | Firebase Cloud Functions (`submitApplication`, `telegramWebhook`) |
| Security | `firestore.rules`, `storage.rules` | Firebase rules |

---

## What works where

| Capability | Demo mode (no credentials) | Needs Firebase | Needs Telegram bot |
|---|---|---|---|
| Home, Courses (+details), Mentors, Branches, About, Contact, Announcements | Yes (seed data in the browser) | Content from Firestore | n/a |
| Application form (fixed `+998`, 9 digits, validation, loading/error/success, duplicate guard, unique ID, status `New`) | Yes, saved to this browser only, labeled *Demo* | Saved to Firestore through the `submitApplication` function | `initData` check needs the bot token |
| Admin sign-in | Demo login (shown on the login page) | Firebase email/password + `admins/{uid}` | n/a |
| Dashboard, Applications (search, filters, details, status), Courses / Mentors / Branches / Announcements CRUD, publish/hide, mentor photo upload | Yes (browser storage; photos are downscaled to fit) | Yes (photos go to Firebase Storage) | n/a |
| Telegram integration (`ready`/`expand`, Back button, haptics, header color, `initData` signature check on the server) | Skipped outside Telegram | n/a | Yes |
| Bot `/start` with "Open MASTER IELTS" button; `/myid` | n/a | Deployed function | Yes |
| Staff notification on each new application | n/a | Function | Bot token + staff chat IDs |

Content rules followed: only publicly advertised facts are used. Prices, addresses, opening hours, schedules and map links are **not invented**: they show "To be confirmed". Bios of three mentors are marked **Demo content**.

### What has actually been tested
- `npm run build`: passes.
- `npm test` (9 UI/logic tests in jsdom, demo mode): course/mentor/branch rendering; phone field (prefix fixed, digits only, paste handling); validation; submit -> saved as `New` with unique ID; duplicate blocked; error shown (not success) when saving fails; admin redirect and bad login; dashboard counts; search and filters; status change; course create/validate/hide/delete and public visibility.
- `npm run test:functions` (5 tests): Telegram `initData` HMAC verification (valid, tampered, wrong token, missing hash, expired), name validation, ID format.
- The functions module loads and exports `submitApplication` and `telegramWebhook`.

### Not tested (needs your credentials/devices)
Real Firebase (Auth, Firestore rules, Storage, deployed functions), the real Telegram client, the real bot, and visual QA on physical phones. Test with the Firebase Emulator Suite and a real bot before showing it to the center.

---

## Run locally (demo mode)

```bash
npm install
npm run dev          # http://localhost:5173
npm test && npm run build
```
- Mini App: `/`. Admin: `/admin` (demo login `demo@masterielts.local` / `demo1234`).
- Demo data lives in `localStorage` (keys `mi_demo_v1_*`). Clear it to reset.
- Demo mode turns on automatically when `VITE_FIREBASE_API_KEY` is empty, or when `VITE_DEMO_MODE=true`. The Firebase SDK is not even loaded in demo mode.

## Connect Firebase

1. Create a project at <https://console.firebase.google.com>; upgrade to **Blaze** (Cloud Functions must call the Telegram API).
2. Enable **Authentication -> Email/Password**, **Firestore** (production mode), **Storage**.
3. Add a **Web app**, then copy its config into `.env` (see `.env.example`) and set `VITE_DEMO_MODE=false`.
4. Put your project ID in `.firebaserc`, then:
   ```bash
   npm i -g firebase-tools && firebase login
   firebase deploy --only firestore:rules,firestore:indexes,storage
   cd functions && npm install && cp .env.example .env && cd ..
   firebase deploy --only functions
   ```
5. Seed the initial courses, mentors and branches (existing docs are never overwritten). Download a service-account key from *Project settings -> Service accounts* (**keep it out of git**):
   ```bash
   GOOGLE_APPLICATION_CREDENTIALS=./serviceAccount.json FIREBASE_PROJECT_ID=your-id npm run seed
   ```
6. Create staff accounts: add each person in *Authentication -> Users*, then authorize them:
   ```bash
   GOOGLE_APPLICATION_CREDENTIALS=./serviceAccount.json FIREBASE_PROJECT_ID=your-id npm run add-admin -- staff@example.com
   ```
   Any authorized staff member can manage everything. Admin rights come **only** from the `admins/{uid}` document, which clients cannot write.

## Connect the Telegram bot (`@MasterIELTSInfoBot`) later

1. In Telegram open **@BotFather** -> `/newbot` -> name `MASTER IELTS`, username `MasterIELTSInfoBot`. Copy the token.
2. Edit `functions/.env`: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET` (any long random string), `WEBAPP_URL` (your Vercel URL), optionally `ADMIN_URL`. Redeploy: `firebase deploy --only functions`.
3. Register the webhook using the `telegramWebhook` URL printed by the deploy:
   ```bash
   curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
     -d url="<telegramWebhook URL>" -d secret_token="<TELEGRAM_WEBHOOK_SECRET>"
   ```
4. In BotFather: `/mybots` -> your bot -> **Bot Settings -> Menu Button** -> set your Vercel URL (the bot's `/start` message also has an "Open MASTER IELTS" button).
5. Staff open the bot and send `/myid`. Put their IDs (comma separated) in `TELEGRAM_STAFF_CHAT_IDS` and redeploy. Staff must press **Start** on the bot once, or Telegram will not let it message them.

Until the token exists everything else keeps working; notifications and the bot are simply skipped. The token never reaches the frontend or the repo.

## Deploy the frontend to Vercel

1. Push the repo to GitHub, **Import** it in Vercel (framework: Vite; build `npm run build`; output `dist`).
2. Add the `VITE_*` variables from `.env.example` under *Settings -> Environment Variables* (no secrets belong there).
3. `vercel.json` already rewrites all routes to `index.html`, so `/admin` and deep links work.
4. Add your Vercel domain to *Firebase -> Authentication -> Settings -> Authorized domains*.

## Security model

- **Applications cannot be written by clients.** Rules deny `create`/`delete`; only the `submitApplication` function (Admin SDK) writes them. It validates name and phone (`+998` + 9 digits), checks the course and branch exist and are published, verifies Telegram `initData` (HMAC-SHA256 with the bot token, max age 24 h), and de-duplicates the same phone + course + branch for 24 h in a transaction.
- Production requires valid `initData` (`REQUIRE_TELEGRAM_INIT_DATA=true`, and the form tells browser visitors to open the bot). Telegram identity shown in the UI (`first_name`) is display-only and never used for authorization.
- Public users can read only `published`/`active` content. Staff (`admins/{uid}`) can read applications, change **only** their status, and manage content. Storage: public read of `mentors/*`; staff-only image upload (<= 2 MB).
- No bot token, service account or Admin credentials in frontend code. `.env`, `functions/.env` and `serviceAccount*.json` are git-ignored.
- Recommended before launch: enable **Firebase App Check** and add rate limiting to `submitApplication`; consider Secret Manager (`firebase functions:secrets:set`) for the bot token.

## Staff guide (no developer needed)

Admin panel -> **Courses / Mentors / Branches / Announcements**: Add, Edit, Hide/Show (unpublish/deactivate) or Delete. Fill in "To be confirmed" fields (addresses, hours, map links, durations) once the center confirms them; uncheck "Demo content" on mentors when the bio is real. **Applications**: search by name/phone, filter by course/branch/status, open an application, and set *New / Contacted / Accepted / Rejected*.

## Structure

```
src/config      env + brand constants        src/services   db.js (facade), demoBackend.js, firebaseBackend.js
src/data        seed content                 src/pages      Home, Courses, Mentors, Branches, Apply, About, Contact, Announcements, Admin
src/components  UI kit, CourseCard, Logo     src/layouts    MiniLayout, AdminLayout
functions/      submitApplication, telegramWebhook, tests    scripts/  seed.mjs, add-admin.mjs
firestore.rules, storage.rules, firebase.json, vercel.json, .env.example
```
The app talks to one interface (`src/services/db.js`); switching from demo to Firebase is only an environment change, with no code changes.

## Known limitations
- English-only UI (Uzbek/Russian would be the natural next step).
- Deleting a mentor does not delete the photo file from Storage.
- Dedupe window and notification wording are in `functions/index.js`.
- Visual theme follows the brand (navy/white), not Telegram's user theme.
- Instagram/YouTube use neutral icons because the installed Lucide version has no brand icons.
