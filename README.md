# WorkMotion · Hire Ana in Lisbon

A working prototype of my WorkMotion Product Designer case: Lina, Head of People at Northwind Labs in Berlin, hires Ana Silva, a senior backend engineer in Lisbon.

It is a real front end, not linked pictures. Every choice you make is kept and carried through the flow, and the browser's back button and refresh work.

## What works

- **Start.** Start from Ana's accepted offer in Personio, or describe a hire in one sentence. It picks out the role, country, salary and start date, and asks only for what is missing.
- **Terms.**
  - Accept the recommended terms one by one or all at once, and change any of them on the card.
  - Probation over 180 days is blocked, with the reason, a one-click fix and an explanation panel.
  - Annual leave can't go below the legal minimum.
  - The health plan changes the monthly cost.
  - A signing bonus can be added, with an amount.
  - The non-compete goes to a WorkMotion expert: the expert "types" and replies, and you apply or remove the suggestion.
  - The cost card updates live, against the €95,000 budget.
- **Your own non-compete.** Instead of asking an expert, Lina can set the length and pay herself. More than 24 months is blocked, and pay under 50% gets a warning.
- **Second and 15th hires.** In the prototype controls, pick how many people Northwind has hired in Portugal before. From the second hire on, every term comes from the Portugal playbook and is already accepted.
- **Legal minimums.** A side panel that can be dragged to either side of the screen.
- **Review and send.**
  - Everything you agreed, with where each value came from.
  - Read the full contract in a side panel, in English or Portuguese, with a plain summary of each section.
  - Preview what Ana sees.
  - Send now, schedule the email, or create a link to share.
- **After sending.** A timeline with dates and owners. Click any step to move the hire forward or back; the cards and deposit action follow. The hires list shows Ana's real status.
- **Ana's side.** Ana adds her details (with checks on NIF, NISS, IBAN, ID upload and emergency contact, or "I don't have one yet"), reads the contract, and signs by typing her name. Lina's timeline then shows her as signed.
- **2028 wild card (`/2028`).** Hiring from the team chat: the WorkMotion agent drafts and checks the contract, asks for the one real decision, refuses values outside the law, and needs a passkey to send or pay. A generic chat app, not any brand.
- **Prototype controls.** The round button at the bottom left lets you start again, and opens the other situations in the design: several candidates, no hiring tool connected, the legal minimums panel and what Ana sees.

The data is sample data. Legal rules cover Portugal only. Nothing is sent anywhere; your progress is saved in your own browser (localStorage).

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Deploy

The app is a static single-page app. `netlify.toml` and `vercel.json` already send every address to `index.html`, so links like `/hire/ana/review` work when opened directly.

**Netlify**
1. Go to app.netlify.com, choose **Add new site → Import an existing project**, and pick this GitHub repo.
2. Netlify reads the settings from `netlify.toml` (build `npm run build`, publish `dist`). Click **Deploy**.

Or, without GitHub: run `npm run build` and drag the `dist` folder onto app.netlify.com/drop.

**Vercel**
1. Go to vercel.com/new and import this repo.
2. Vercel detects Vite. Keep the defaults and click **Deploy**.

## How it is built

- Vite + React 18 + React Router.
- `design/` holds the original screen files from Claude Design. `tools/convert.mjs` turned them into the React screens in `src/screens/`, which I then connected to a shared store (`src/store.js`). Re-running the converter overwrites the hand-made connections, so edit `src/screens/` directly from now on.
- `src/store.js`: the hire record, plus the derived terms and live cost.
- `src/Persist.jsx`: saves each screen's state into the store.
- `src/ContractPanel.jsx`: the contract side panel.
- `src/DemoBar.jsx`: the prototype controls.
- Screen changes use the View Transitions API where the browser supports it.
