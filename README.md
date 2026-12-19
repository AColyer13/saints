# Saints

A skeleton website for a reference on saints: who they are, how they became saints, what each is most famous for, their writings (with an explanation of each book), and their battles, spiritual or literal.

Nothing here is finished writing. Routes, layout, and a typed data file are in place so the content can be added without restructuring the app.

## Planned sections

- **Home** (`/`) — what the site is for, and links into the sections below.
- **Saints** (`/saints`) — index of records. Each person has a page at `/saints/[slug]` for years, canonization, what they are famous for, writings with book summaries, and battles.
- **What is a saint** (`/what-is-a-saint`) — a definition, and the canonization process.
- **Famous works and literature** (`/works`) — how books by and about saints will be explained.
- **Battles and struggles** (`/battles`) — spiritual and literal conflicts.
- **Sources** (`/sources`) — bibliography and how claims will be cited.

Example records live in `data/saints.ts`. They are marked `example: true` and should be replaced.

## Run locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

To check the production build:

```bash
npm run build
```
