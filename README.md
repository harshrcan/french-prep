# Français A1 → A2 → B1

A topic-based French course (20 grammar topics in 7 units, A1 → B1) as a static web app, done at your own pace. No build step.

Topics keep their internal number (1–20) so saved progress stays attached; there is no start date or calendar day. `S.cur` is the topic you chose, otherwise the first topic below 80%.

- 20 lessons (sounds and basics → present → futur proche → passé composé → imparfait → pronouns → futur → conditionnel), each with a concept page with audio, a concept map and ~20 exercises (MCQ, fill-ups, sentence building, translation)
- 20 graded stories (A1 to B1) with reading, listening-only mode, questions, shadowing, dictation and sentence ordering
- 500 flashcards in 20 decks plus a 99-verb deck, with spaced repetition
- Verb tables and a conjugation drill for 6 tenses
- 14 guided writing tasks with a live checklist, error scan and model answers
- 20 daily speaking topics (30 words, verbs, native phrases, grammar examples, graded questions with a recorder, opinion builders, sample answers at day level and B1)
- 3 assessments (day 7, day 11, final A2 mock) with a gap report
- Daily 3-hour plan, active-time tracking, mastery levels with 1/3/7/14-day retests

## Daily flow (v6)
- Flexible plan: pick 30m / 45m / 1h / 1.5h / 2h. Core topics (grammar, today's 50 words, revise yesterday's 50, speaking) always appear, shortened on light days; story, AI chat, expressions and writing are added when there is time.
- Progress is counted in topics finished per date (`topics`), shown on Today and the Dashboard.
- 50 words a day: the day's speaking-topic deck (vocab + verbs + `words50.js`), revised the next day.
- AI chat partner: Supabase edge function `fr-chat` (source in `supabase/functions/fr-chat`). Needs secrets `ANTHROPIC_API_KEY` and `CHAT_USERS` (app usernames allowed, comma-separated); optional `CHAT_MODEL`. 150 messages/day per user.

## 50 verbs per topic (v8)
- `js/data/verb50.js`: 50 themed verbs for each topic (401 distinct), verbs repeat so they come back in new tenses.
- `js/verbs2.js`: builds full conjugations from French verb families (spelling-change -ER, partir/ouvrir/venir/tenir types, -duire, -indre, -aître, prendre/mettre/faire/écrire/lire families, expressions like "avoir peur") and adds the imperative. Hand-written verbs in `verbs.js` take priority.
- Tenses unlock by topic: présent (1), impératif + futur proche (8), passé composé (9), imparfait (12), futur simple (17), conditionnel (18).

## Installable app (v9)
- `manifest.webmanifest` + `icons/` + `sw.js`: installs to the home screen (Android: Install button / Chrome menu; iPhone: Safari → Share → Add to Home Screen), runs full screen, works offline.
- The service worker caches the app shell only. Pages are network-first so updates arrive; assets are cache-first with background refresh. Supabase calls are never cached. Bump `VERSION` in `sw.js` together with the `?v=` numbers in `index.html` on each release.

## Saving
Progress saves in the browser (`fr-prep-v1`). Optional cloud save uses the same name + password pattern as Ctrl+Alt+Harsh: Supabase tables `fr_players` / `fr_sessions` (RLS on, no policies) reached only through the `fr_register`, `fr_login`, `fr_load`, `fr_save`, `fr_logout` functions. The key in `js/core.js` is a publishable key.

## Files
- `js/data/lessons1-3.js` lessons · `stories.js` · `vocab.js` · `verbs.js` (conjugation engine) · `writing.js`
- `js/core.js` state, cloud, speech, SRS · `js/engine.js` exercises, cards, shadowing · `js/pages.js` pages and router

## Progress safety (for future edits)
- Save key `fr-prep-v1` never changes. New fields get defaults; old saves are migrated by `FR.adopt` (v1 index ids → content ids).
- Exercise and card ids come from their text, so adding, removing or reordering content never shifts anyone's stats. Editing one question's text only resets that one question.
- Cloud, save codes and sign-in always **merge** (`FR.merge`: best scores, union of passes and blocks, max time), never overwrite. A backup is stored in `fr-prep-backup` before any merge/reset and can be restored from Me.
- Asset URLs carry `?v=N`; bump N on each release so all files update together.
