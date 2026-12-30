# e-TuitionBD — Frontend

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?style=flat-square&logo=socket.io)](https://socket.io/)
[![Firebase](https://img.shields.io/badge/Firebase-13-FFCA28?style=flat-square&logo=firebase)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)](LICENSE)

Tuition marketplace for Bangladesh. Connects students with verified tutors across all curricula (Bangla, English, Cambridge, IB).

## Pages

### Public

| Route | Page | Features |
|-------|------|----------|
| `/` | **Home** | Hero with search, featured categories, popular tutors, animated stats, testimonials, FAQ accordion, newsletter signup, mission statement |
| `/tutors` | **Tutors** | Browse/search with advanced filters (subject, class, area, language, price), URL-synced state, infinite scroll, save tutors |
| `/tuitions` | **Tuitions** | Browse tuition posts with filters (class, location, subject, price), URL-synced state, save tuitions |
| `/tutor/:id` | **Tutor Details** | Full profile, qualifications, subjects, availability, reviews/ratings, booking |
| `/tuition/:id` | **Tuition Details** | Full post details, apply as tutor |
| `/search` | **Search** | Unified search across tutors/tuitions, autocomplete suggestions, keyboard nav, recent searches |
| `/about` | **About** | Platform mission, stats, values, coverage |
| `/contact` | **Contact** | Contact form, email/phone/location |
| `/blog` | **Blog** | Static blog posts |
| `/login` | **Login** | Email/password, Google login, demo credentials, role-based redirect |
| `/register` | **Register** | Two-step registration (role → form), Google register with role |
| `/become-tutor` | **Become Tutor** | Multi-step application (personal info, qualifications, subjects, availability, salary, location) |
| `/post-tuition` | **Post Tuition** | Tuition creation (subject, class, salary, medium, location, gender preference, days, description) |

### Authenticated

| Route | Page | Features |
|-------|------|----------|
| `/dashboard` | **Dashboard** | Role-aware hub (Student/Tutor/Admin) with sidebar, stats, recent activity |
| `/dashboard/profile` | **Profile** | Edit personal info, avatar, preferences |
| `/dashboard/my-profile` | **Tutor Profile** | Tutor-specific: subjects, qualifications, availability |
| `/dashboard/notifications` | **Notifications** | Full history, mark read, batch operations, real-time updates |
| `/dashboard/messages` | **Chat** | Full-page real-time messaging with Socket.IO |
| `/dashboard/verification` | **Verification** | Document upload (NID, certificates) via Firebase Storage, status tracking |
| `/dashboard/saved-tutors` | **Saved Tutors** | Bookmarked tutor profiles |
| `/dashboard/saved-tuitions` | **Saved Tuitions** | Bookmarked tuition posts |
| `/dashboard/sessions` | **Sessions** | View/manage tutoring sessions (tutor) |
| `/dashboard/users` | **Users** | User directory, role management, search (admin) |
| `/dashboard/analytics` | **Analytics** | Platform stats, charts via Recharts (admin) |
| `/dashboard/payments` | **Payments** | Transaction oversight, verification (admin) |
| `/dashboard/tuitions` | **Tuitions** | Approve/reject/manage posts (admin) |
| `/dashboard/verifications` | **Verifications** | Review tutor documents (admin) |
| `/dashboard/settings` | **Settings** | Platform settings (admin) |
| `/checkout/:id` | **Checkout** | Multi-method payment (bKash, Nagad, Rocket, Bank) |
| `/session/:id` | **Session Room** | WebRTC video/audio calls with simple-peer, text chat |
| `/payment-success` | **Payment Success** | Payment confirmation |

## Features

### Role-Based Dashboards

Three distinct dashboard experiences:

- **Student**: Post tuition requests, browse tutor applications, manage bookings, saved tutors/tuitions, payment history
- **Tutor**: Manage profile, set availability, track applications, manage sessions, verification documents
- **Admin**: User management, tuition approval workflow, payment verification, platform analytics (charts: user distribution, tuition status, revenue, search trends), platform settings

### Real-Time Chat

Socket.IO-powered messaging system:
- Conversation sidebar with last message preview
- Read receipts, typing indicators
- Emoji reactions (toggle on any message)
- Floating chat widget (Facebook Messenger style)
- Unread badges

### Search & Discovery

- **Global search**: Unified tutors + tuitions with autocomplete
- **Advanced filters**: Subject, class, location, language, price range, sort
- **URL-synced filters**: Shareable filter state
- **Keyboard navigation**: Cmd+K / `/` to focus search
- **Infinite scroll** on browse pages
- **Save search alerts**: Get notified when new matches appear

### Payment

- **bKash / Nagad / Rocket**: Manual transaction ID entry with admin verification
- **Bank Transfer**: Manual verification flow
- **Admin verification queue**: Review, approve, or reject payments

### Avatars

DiceBear pixel art avatars generated from user email/name as fallback when no photo URL is set. Gender-aware (male/female pixel art styles).

### Authentication

- **Firebase Auth**: Email/password + Google OAuth
- **JWT tokens**: Backend session management with refresh token rotation
- **Role-based routing**: Redirect to appropriate dashboard on login
- **Demo credentials**: Quick access for admin/student testing

### Verification System

Tutors upload documents (NID, certificates) to Firebase Storage. Admin reviews and issues verification status: `unverified` → `pending_review` → `verified_basic` → `verified_premium`.

### Onboarding Checklist

Student and tutor dashboards show an onboarding checklist (`src/components/Dashboard/widgets/OnboardingChecklist.jsx`) that guides first-time users through profile, verification and booking steps.

### Video Sessions

WebRTC-based session room using `simple-peer` and Socket.IO signaling. Includes mic/video toggle, chat, booking verification, call timer.

### Notifications

Real-time notification system covering: bookings, payments, messages, reviews, applications, verification updates, admin broadcasts. Unread count in header, dropdown preview, full history page with batch operations.

### Internationalization

i18n foundation with English and Bengali translations (expandable via JSON locale files). Currently covers navigation.

### Design System

**"Technical Emerald Minimalism"** — Apple-inspired sharp-edged UI:
- **Fonts**: Inter (body), Space Grotesk (headings)
- **Colors**: Primary `#2563EB`, dark mode `#081225`, light mode `#F5F7FA`
- **Components**: Radix primitives + shadcn/ui customized with CSS custom properties
- **Dark mode**: Class-based toggle, persisted to localStorage, respects system preference
- **Animations**: Tailwind transitions and `tailwindcss-animate`
- **AppleUI**: Alternative sharp-edged design system (AppleCard, AppleButton, AppleBadge)

## Tech Stack

| Category | Libraries |
|----------|-----------|
| **Core** | React 19, React Router 7, react-helmet-async |
| **Build** | Vite 8 (Rolldown), @vitejs/plugin-react, vite-plugin-node-polyfills, PostCSS |
| **Data & state** | TanStack Query 5, Zustand 5, axios |
| **Styling** | Tailwind 3, tailwindcss-animate, clsx, tailwind-merge, class-variance-authority |
| **Components** | Radix UI primitives (`@radix-ui/react-*`), shadcn-style components in `src/components/ui` |
| **Icons** | lucide-react |
| **Auth** | Firebase 13 (Auth), config fetched at runtime from `GET /api/config`; cookie sessions via the backend |
| **Real-time** | socket.io-client |
| **Payments** | Manual bKash / Nagad / Rocket / bank transfer with admin verification |
| **Video** | simple-peer (WebRTC) |
| **Forms** | react-hook-form |
| **Charts** | recharts |
| **Markdown & code** | react-markdown, remark-gfm, rehype-raw, rehype-sanitize, shiki, KaTeX (react-katex) |
| **Alerts** | react-hot-toast |
| **PWA** | vite-plugin-pwa (Workbox) |
| **i18n** | i18next, react-i18next (English, Bangla) |
| **Testing** | Vitest 4, Testing Library, jsdom; Playwright (e2e) |

## Setup & Testing

```bash
# Requires Node.js 22.12+ (see .nvmrc; Node 20 is end of life)
nvm use        # optional, picks up .nvmrc
npm ci         # install exactly what package-lock.json lists

npm run dev      # Vite dev server (http://localhost:5173); expects the backend on http://localhost:5000
npm run build    # Production build (PWA service worker + vendor chunks) into dist/
npm run preview  # Serve the production build locally
npm run lint     # ESLint (design-system rules are warnings, real problems are errors)
npm test         # Vitest unit and component tests (src/**/*.test.{js,jsx})
npm run test:watch
npm run doctor   # react-doctor health report (same CLI version as CI)
```

## Developer Guide

### Project structure

| Path | Contents |
|------|----------|
| `src/pages/` | Route-level pages (lazy-loaded in `src/App.jsx` and `src/routes/`) |
| `src/components/ui/` | Design-system primitives (buttons, dialogs, badges, tabs) |
| `src/components/shared/` | App-wide pieces (Navbar, SEO, route guards, error boundaries) |
| `src/components/<Feature>/` | Feature components (Dashboard, AiAssistant, TutorProfile, Organizations, ...) |
| `src/hooks/`, `src/hooks/queries/` | Custom hooks and TanStack Query hooks |
| `src/lib/` | Pure, framework-free logic (best place for unit tests) |
| `src/services/` | API clients: `api.js` (axios instance with CSRF header, refresh queue and Firebase re-auth), `aiService.js` |
| `src/contexts/` | React contexts (`AuthContext` exposes `useAuthUser`, `useAuthActions` and the legacy `useAuth`) |
| `src/config/` | Backend URL (`api.js`) and runtime client config (`clientConfig.js`) |
| `src/locales/` | i18n strings (`en.json`, `bn.json`) |
| `e2e/` | Playwright specs |

Import alias: `@/` maps to `src/` (see `vite.config.js` and `jsconfig.json`).

### Tests

- Unit and component tests live next to the code in `__tests__/` folders and run with `npm test`.
- Mock network access with `vi.mock` or a fake axios adapter (see `src/services/__tests__/api.test.js`); tests must not call real services.
- Prefer testing pure logic in `src/lib/` and behaviour through Testing Library queries rather than implementation details.

### End-to-end tests

`e2e/login.spec.js` signs in with a dedicated test account. Credentials are never committed; they are read from environment variables (see `.env.example`):

| Variable | Purpose |
|----------|---------|
| `E2E_BASE_URL` | Site under test. When unset, Playwright starts a local Vite server on port 5174. |
| `E2E_EMAIL` | Test-account email (GitHub Actions secret `E2E_EMAIL`) |
| `E2E_PASSWORD` | Test-account password (GitHub Actions secret `E2E_PASSWORD`) |

The login test is skipped when either credential is missing.

```bash
npx playwright install chromium
E2E_BASE_URL=http://localhost:4173 E2E_EMAIL=... E2E_PASSWORD=... npm run test:e2e
```

### Continuous integration

| Workflow | Trigger | What it does |
|----------|---------|--------------|
| `test.yml` | push to `master`/`main`, PRs | Lint and unit tests; e2e login test against the deployed site |
| `deploy.yml` | push to `master`/`main`, PRs, manual | Lint, test, build, `npm audit`; then Vercel CLI deploy to staging (push) or production (manual, environment approval) |
| `secret-scan.yml` | every push and PR | gitleaks over the full history |
| `react-doctor.yml` | PRs | react-doctor (version pinned by the lockfile), findings as annotations |

All workflows use read-only `GITHUB_TOKEN` permissions and the Node version in `.nvmrc`. Dependabot (`.github/dependabot.yml`) opens weekly, grouped updates for npm packages and GitHub Actions.

### Component Architecture

- **Modular Tutor Profile (`src/components/TutorProfile/`):**
  - `TutorProfileHeader`: Profile overview, verification badges, response time metrics.
  - `TutorSubjectsBadges`: Curriculums, subjects, and grade level pill strips.
  - `TutorCredentialsCard`: Academic background, certifications, institutional affiliations.
  - `TutorAvailabilityGrid`: Interactive weekly timeslot matrix with booking action.
  - `TutorReviewsSection`: Verified student reviews, rating breakdown, and sentiment summary.
  - `TutorConversionSidebar` & `TutorMobileActionBar`: Direct hire CTA, sticky booking bar.
- **Institutional Workspace (`src/components/Organizations/`):**
  - `OrganizationCard`: Coaching center profile, admission details, branches list.
  - `OrgAdmissionModal`: Direct enrollment and course enquiry dialog.
  - `OrgDashboardLayout`: Multi-tenant portal with suspension/ban sticky status banners.
- **Administrative Intelligence (`src/components/Dashboard/SuperAdmin/`):**
  - `Reports.jsx`: Platform growth reports, user activity trends, and sanitized CSV exports.

## Environment Variables

**The frontend has NO environment variables.** All configuration (Firebase
web config, Google Analytics ID, UI flags) lives in the **backend** `.env` and
is served to the browser via the public `GET /api/config` endpoint, which the
app fetches once at boot (`src/config/clientConfig.js`).

The only exception is the backend API base URL, hardcoded in
`src/config/api.js` (`http://localhost:5000` in dev, the Vercel backend URL in
production — change it there if your deployment domain differs).

Backend-side variables that feed `/api/config`:

| Backend variable | Purpose |
|------------------|---------|
| `FIREBASE_PROJECT_ID` | Firebase project (also used for ID-token verification) |
| `FIREBASE_WEB_API_KEY` | Firebase web API key (public by design) |
| `FIREBASE_WEB_AUTH_DOMAIN` | Firebase auth domain |
| `FIREBASE_WEB_STORAGE_BUCKET` | Firebase Storage bucket (document uploads) |
| `FIREBASE_WEB_MESSAGING_SENDER_ID` | Firebase sender id |
| `FIREBASE_WEB_APP_ID` | Firebase web app id |
| `GA_MEASUREMENT_ID` | Google Analytics 4 measurement id |

## Deployment

- **Vercel:** `etuitionhub-frontend` deploys from `master` via Vercel Git integration (push to master → auto-deploy). Each deployment gets a unique URL plus the stable alias `etuitionhub-frontend.vercel.app`.
- **GitHub Actions:** `deploy.yml` also builds and deploys with the Vercel CLI (staging on push, production on manual dispatch). Keep only one of the two paths enabled to avoid double deploys.
- **API wiring:** the frontend hardcodes the backend URL in `src/config/api.js` (dev: `http://localhost:5000`, prod: `https://etuitionhub-backend.vercel.app`). If the backend domain changes, update that file and redeploy.

### Rollback

- **App revert:** `VERCEL_TOKEN=... vercel rollback <deployment-url>` (find the last READY
  deployment with `vercel ls`), or Vercel dashboard → Deployments → ⋯ → Rollback.
- **Env changes:** the frontend has no Vercel env vars (all config is served from `GET /api/config`). A rollback is a redeploy of the previous commit, not a data restore.
