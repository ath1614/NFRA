Frontend (Next.js + shadcn/ui) — Quick Start

Goal

- Create a minimal, professional black/white themed frontend using Next.js and shadcn/ui style.
- Provide a landing page and a main dashboard page (minimal, responsive).
- Keep design minimal and production-ready scaffold.

Notes

- This repository contains a quick bootstrap script `bootstrap.sh` that runs the recommended commands to create a Next.js app, install TailwindCSS, and add shadcn/ui helper steps.
- You need Node.js (>=18 recommended) and npm or pnpm installed locally.

Quick setup (recommended)

Run these commands from the workspace root (/Users/ath1614/YellowSense/IDP2):

```bash
# 1) Create the Next.js app with Tailwind ready
npx create-next-app@latest frontend --use-npm --app --eslint --src-dir --tailwind --import-alias "@/*"

cd frontend

# 2) Install shadcn/ui toolchain and deps
# (Follow shadcn installation - installs command-line helper and required packages)
npm install @radix-ui/react-icons class-variance-authority tailwind-merge lucide-react

# 3) (Optional) Install shadcn CLI if you want to use automated component scaffolding
# npm i -D shadcn-ui

# 4) Initialize shadcn/ui (manual steps may be required):
# - Add shadcn tailwind config/modifications (see below)

# 5) Run dev server
npm run dev
```

Minimal Tailwind + theme notes

Add or confirm these entries in `tailwind.config.js` (created by create-next-app with --tailwind):

- Set content paths to include `app`, `pages`, `components`, `src`.
- Use a minimal color palette centered on black/white and subtle grays.

Example `tailwind.config.js` excerpt:

```js
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#000000',
        background: '#ffffff',
        muted: '#f3f4f6',
      },
    },
  },
  plugins: [],
}
```

Project structure (after bootstrap)

```
/frontend
  /app (or /pages)
  /components
  /styles
  tailwind.config.js
  postcss.config.js
  package.json
```

Proposed Next steps (I can run or generate these files for you):

1. Run the `bootstrap.sh` script to scaffold a proper Next.js + Tailwind app.
2. Create `components/Layout`, `components/Hero`, and a minimal `app/page.tsx` (landing) and `app/dashboard/page.tsx` (main page) styled with Tailwind black/white palette.
3. Add API proxy endpoints to call the NFRA backend (`/api/process` etc.).
4. Add authentication stub (optional).

If you want, I can:
- Run the bootstrap commands here (I won't run them without your permission). Or
- Create the `components` and `app` files directly under `frontend/` so you can run `npm install` and `npm run dev` immediately.

Tell me which you prefer:
- "Run bootstrap commands" (you want me to run them here), or
- "Generate files" (I create the Next.js app files and components for you to npm install and run).
