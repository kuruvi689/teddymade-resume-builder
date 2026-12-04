# Teddymade Resume Builder

**Try it free: [teddycubed-resume-builder.vercel.app](https://teddycubed-resume-builder.vercel.app)**

A free, source-open AI resume builder for **students**, built under the name **Teddy**. Build a resume, get honest HR-style feedback, practice mock interviews and follow a free learning path.

> **Best on a laptop or PC.** The app is mobile responsive and works on phones, but editing a resume side by side with the live preview is much easier on a larger screen.

This is the student-only edition: there is no admin panel and no college/placement dashboard.

## What it can do

- **Resume editor** with 7 templates (Apex, Horizon, Vault, Prism, Canvas, Nova, Zenith) and a live preview
- **Import** an existing DOCX resume and tidy it up
- **Export** to PDF or DOCX, free and unlimited
- **AI review**: ATS-style score, section-by-section feedback and keyword suggestions, optionally tailored to a pasted job description. It never invents skills you did not list.
- **Mock interviews**: HR, behavioural, technical or mixed, with a score and feedback on each answer and a final report
- **Learn**: a catalogue of free certified AI and tech courses with progress tracking
- **Google sign-in**, installable as a PWA

AI runs in the browser through [Puter.js](https://puter.com), so there is **no AI API key to manage**. Sign-in and saved resumes use Firebase.

## Tech

React 19, Vite, TypeScript, Tailwind CSS 4, Firebase (Auth + Firestore), Puter.js.

## Quick start

Requires Node.js 20+ and a free Firebase project.

```bash
git clone https://github.com/kuruvi689/teddymade-resume-builder.git
cd teddymade-resume-builder
npm install
cp .env.example .env.local   # then fill in your Firebase values
npm run dev                  # http://localhost:3000
```

### Firebase setup (one time)

1. Create a project at <https://console.firebase.google.com>.
2. **Authentication > Sign-in method**: enable **Google**. Under **Settings > Authorized domains** add `localhost` and your deployed domain.
3. **Firestore Database**: create a database (production mode).
4. **Project settings > Your apps**: add a **Web app** and copy its config values into `.env.local` (`VITE_FIREBASE_*`).
5. Deploy the security rules in `firestore.rules` (paste them in the Firestore Rules tab, or run `firebase deploy --only firestore:rules`).

### Deploy

`npm run build` outputs a static site in `dist/`. It works on Vercel, Netlify, Cloudflare Pages or Firebase Hosting. Set the same `VITE_FIREBASE_*` variables on the host and rewrite all routes to `index.html` (`vercel.json` already does this for Vercel).

## Setup instructions for an AI coding agent

Paste this to Claude Code, Codex or any coding agent:

> Set up this repo locally. Run `npm install`. Copy `.env.example` to `.env.local`. Ask me for my Firebase web-app config values (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId) and fill them in; never commit `.env.local`. Remind me to enable Google sign-in and create a Firestore database in the Firebase console, add `localhost` to authorized domains, and publish `firestore.rules`. Then run `npm run lint` and `npm run build` to verify, start `npm run dev`, and open http://localhost:3000.

Agent notes:

- `src/firebase.ts` reads all config from `VITE_FIREBASE_*` env vars and throws a clear error if they are missing.
- Pages are in `src/pages`, resume templates in `src/components/templates`, AI prompts in `src/services/aiService.ts` and `src/services/interviewService.ts`, courses in `src/data/courses.ts`.
- Per-user data lives in Firestore `users/{uid}` and `resumes/{id}`; rules only allow owners to read and write their own documents.
- Checks: `npm run lint` (typecheck) and `npm run build`.

## Contributing

Issues and pull requests are welcome. Please keep the app student-focused and keep the Teddymade branding intact.

## License

Free to use, modify and even earn money with. No fee, no credit, no permission needed. **One rule: you may not change the Teddymade branding** (name, tagline, logo, icons and the brand shown in the app). Everything else is yours to change. Full text in [LICENSE](LICENSE).

Note: because of the branding rule this is "source-available", not an OSI-approved open-source license like plain MIT.

AI feedback is guidance, not a guarantee of interviews or offers.
