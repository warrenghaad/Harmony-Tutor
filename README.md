# Maestro — AI Music Tutor

> A tremor-aware, AI-powered guitar/composition tutor built on a 7-rung Learning Ladder. Mobile-first (Expo / React Native) with a desktop web build, backed by an Express API that streams ChatGPT responses.

This README is the entry point for any AI coworker (Claude, Cursor, etc.) making changes outside Replit. Read the whole file before editing — it contains the conventions and gotchas that prevent rework.

---

## 1. What this app is

Maestro guides a musician through a structured curriculum from basic counterpoint (Rung 1) to a personal harmonic language (Rung 7). It is opinionated:

- **Tremor-friendly.** The owner has a hand tremor. No drills that demand precision speed. Always offer adjacent-string voicings, drones, two-finger dyads, and "if it sounds good, you're doing it right."
- **Composition-first.** Every exercise is treated as a real piece, not a mechanical drill. The core framework: **"motif stays fixed, bass moves, harmony emerges."**
- **3-Layer System.** Body State (am I safe and loose?) → Concept (what idea am I inhabiting?) → Musical Output (am I already making music?). The AI tutor and lesson copy both reference these three layers.
- **Multi-style.** Classical, jazz, pop, and free composition all sit on the same ladder.

The full curriculum content is the source of truth in `lib/lessons.ts` (`LADDER_DATA`) and `lib/banks.ts` (`CHORD_CHANGES`, `SONGS`, `CHARTS`). When in doubt about voice, copy, or pedagogy, read those files.

---

## 2. Stack

| Layer | Tech |
|---|---|
| Mobile / web client | Expo SDK 54, Expo Router 6 (file-based), React Native, React Native Web |
| State | React Context (`AppContext`) for shared state, AsyncStorage for persistence, TanStack Query for server data (configured but mostly unused) |
| Styling | `StyleSheet` only. Centralized theme in `constants/colors.ts`. Font: DM Sans (`@expo-google-fonts/dm-sans`). Light/dark via `useColorScheme`. |
| Server | Express 5 (TypeScript via `tsx` in dev, esbuild bundle in prod) on port 5000 |
| AI | OpenAI SDK against Replit's AI Integrations proxy (`AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`). Streaming via SSE. |
| DB | Postgres + Drizzle ORM (server-side conversations only). The primary data path is AsyncStorage on-device. |
| Build | `scripts/build.js` runs `expo export --platform web` → `static-build/web`, then esbuild bundles the server. |

---

## 3. Repo layout

```
app/                          Expo Router pages (file-based routing)
  _layout.tsx                 Root stack: registers all non-tab screens
  (tabs)/_layout.tsx          Bottom tab bar (Home, Lessons, Tutor, Practice)
  (tabs)/index.tsx            Home — 4 detachable horizontal scrollers (Ladder, Chord Changes, Songs, Charts)
  (tabs)/lessons.tsx          The Learning Ladder (7 rungs, expandable)
  (tabs)/chat.tsx             Conversation list + context picker modal
  (tabs)/practice.tsx         Practice log
  about.tsx                   About / philosophy page (info button on Home)
  bank/[type].tsx             Detail screen for chord-changes | songs | charts (with cross-links between them)
  chat/[id].tsx               Individual chat — streams SSE from /api/chat
  lesson/[id].tsx             Lesson detail with concepts, prompts, completion toggle

lib/
  lessons.ts                  LADDER_DATA — the 7 rungs and their lessons (curriculum source of truth)
  banks.ts                    CHORD_CHANGES, SONGS, CHARTS with cross-references and rung tags
  chat-stream.ts              streamChat() — SSE reader using expo/fetch
  query-client.ts             getApiUrl() and a default React Query fetcher

constants/colors.ts           Theme palette (light/dark)
hooks/
  useResponsive.ts            Breakpoints (mobile / tablet / desktop / wide), contentMaxWidth, contentPadding
  useColors.ts                Theme accessor

server/
  index.ts                    Express setup, CORS, static serving of static-build/web
  routes.ts                   /api/chat and other endpoints
  storage.ts                  In-memory user store (fallback)
  replit_integrations/        Reusable integration modules (chat, audio STT/TTS, image, batch)
    chat/storage.ts           Drizzle-backed conversation/message persistence
  templates/landing-page.html Static landing served at /landing

shared/
  schema.ts                   Drizzle schema (users)
  models/chat.ts              Drizzle schema (conversations, messages)

static-build/web              Built Expo web bundle (committed; rebuild after frontend changes)
scripts/build.js              Production build: expo export web + esbuild server
```

### Routing rules

- File-based via Expo Router. `app/foo.tsx` → `/foo`. `app/bar/[id].tsx` → `/bar/:id`.
- All non-tab screens **must** be registered in `app/_layout.tsx` with `<Stack.Screen name="..." />`, otherwise the route 404s on web.
- Tab order is set in `app/(tabs)/_layout.tsx`.

---

## 4. Running locally

Two workflows must run in parallel:

```bash
npm run server:dev    # Express on :5000 (also serves the built web bundle at /)
npm run expo:dev      # Expo Metro on :8081 (mobile dev / Expo Go)
```

Important env vars (set automatically by Replit dev scripts; required in any other env):

- `EXPO_PUBLIC_DOMAIN` — host of the Express API as seen by the client (e.g. `your-repl.replit.dev:5000`).
- `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` — Replit AI Integrations proxy creds for OpenAI.
- `DATABASE_URL` — Postgres for the server-side conversation tables (optional unless you exercise that path).
- `SESSION_SECRET` — Express session signing.

### Production build

```bash
node scripts/build.js     # writes static-build/web and dist/server
npm run server:prod       # serves the static bundle + API on :5000
```

---

## 5. The AI tutor

- Endpoint: `POST /api/chat` accepts `{ messages: [{ role, content }], lessonContext? }` and streams `data: {"content":"..."}` SSE chunks.
- System prompt lives server-side as `MUSIC_TUTOR_SYSTEM_PROMPT` in `server/routes.ts` (or wherever the chat handler lives — grep for it). It encodes the 7 rungs, the 3-Layer system, the guitar/tremor philosophy, and the "motif fixed, bass moves" framework. **Edits to the tutor's voice or pedagogy go in this prompt.**
- Client reader: `lib/chat-stream.ts` — uses `expo/fetch` (not `react-native`'s fetch) because only `expo/fetch` supports `getReader()` on all platforms.

### Reaching the AI in the UI

Tutor tab → tap `+` (top-right) → context picker (Rung / style / topic) → "Start chat" → opens `/chat/[id]` and streams the response.

If you want to add a one-tap entry, push to `/chat/[id]` with a freshly-created conversation id and let the chat screen auto-greet.

### Verifying the AI works (no UI needed)

```bash
curl -N -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Accept: text/event-stream" \
  -d '{"messages":[{"role":"user","content":"Say hi in 5 words"}]}'
```

You should see streamed `data: {"content":"..."}` lines. If you don't, the OpenAI proxy creds or the system prompt setup is broken.

---

## 6. Data model

### Curriculum (client-side static)

`lib/lessons.ts` exports `LADDER_DATA: LadderRung[]` — 7 rungs, each with `lessons: Lesson[]`. Every lesson has `id`, `title`, `style` (`classical | jazz | pop | composition`), `rung`, `concepts[]`, `storyPrompt`, `explorePrompts[]`, `reflectionQuestion`. Adding lessons: append to the appropriate rung's `lessons` array. Don't move lessons between rungs without updating cross-references in `lib/banks.ts`.

### Banks (client-side static, cross-linked)

`lib/banks.ts` exports `CHORD_CHANGES`, `SONGS`, `CHARTS`. Every item carries:

- `style`, `rung` — for filtering and color
- Cross-reference id arrays — e.g. a `ChordChange` has `songIds` and `chartIds`, a `Song` has `changeIds` and `chartIds`, a `Chart` has `changeIds` and `songIds`.
- Helpers: `getChange`, `getSong`, `getChart`, `getStyleColor`.

The bank detail screen (`app/bank/[type].tsx`) renders Related chips that navigate between banks with a `?focus=<id>` param to highlight the target item.

### User data (on-device)

All conversations, practice entries, and lesson progress live in AsyncStorage via `AppContext`. **No login**. The Postgres tables (`shared/models/chat.ts`) exist but are not currently the primary path.

---

## 7. Conventions for editing

### Styling
- Use `constants/colors.ts` via `useColorScheme()` and the `theme` object. Don't hardcode hex.
- DM Sans family — use the loaded weights: `DMSans_400Regular`, `DMSans_500Medium`, `DMSans_600SemiBold`, `DMSans_700Bold`. Don't introduce new fonts without updating the font-gating block in `app/_layout.tsx`.
- All screens use `useResponsive()` for `contentMaxWidth`, `contentPadding`, and breakpoint flags. Center content with `maxWidth: contentMaxWidth, alignSelf: "center"`.
- Horizontal scrollers: set `style={{ width: "100%" }}` on the `ScrollView` and compute the leading inset as `Math.max(contentPadding, (width - contentMaxWidth) / 2 + contentPadding)` so the first card aligns with centered section titles. (Without `width: 100%`, the scroller shrinks inside `alignItems: center` parents.)

### Web parity
- Add a `webTopInset = Platform.OS === "web" ? 67 : 0` and apply to top-level header padding so the status bar / browser chrome doesn't overlap content.
- The bottom tab bar on web should be 84px tall (50 + 34 inset). Don't add `paddingBottom` to the tab bar.

### React Native pitfalls (recurring traps)
- `width`/`height` on iframe-style scrollers: see "Horizontal scrollers" above.
- Don't use the `uuid` package — use `Date.now() + Math.random().toString(36).substr(2, 9)` or `expo-crypto` (pinned to 15.0.x).
- Don't sync props → state in `useEffect`. Derive directly.
- Don't dynamically toggle `headerShown` inside a screen; configure it in `_layout.tsx`.
- Use `useSafeAreaInsets()` — never hardcode top padding.
- For chat UIs, use an inverted FlatList. Don't try to `scrollToEnd()`.
- For boolean FlatList props, coerce with `!!` (e.g. `scrollEnabled={!!data.length}`).

### Express 5 routing
- `app.get("*", ...)` throws — Express 5 doesn't accept `*` as a path. Use `app.use(...)` middleware as a fallback to serve the SPA.

### When to rebuild the web bundle
The desktop preview iframe is served from `static-build/web`. Frontend changes only show up after:

```bash
npx expo export --platform web --output-dir static-build/web
```

Then restart `Start Backend` (the Express server caches the static files at boot in some configurations).

The Expo dev server on :8081 hot-reloads automatically — only the desktop static preview needs rebuilding.

---

## 8. Forbidden / careful

- **Do not edit `package.json` directly.** Use the package manager. Do not downgrade React Native or Expo. Do not change the bundle id.
- **Do not create `app.config.ts` or `app.config.js`.** Use the static `app.json`. Dynamic config files break Replit's Expo Launch publishing.
- **Do not run EAS CLI commands.** iOS publishing happens via Replit's Expo Launch.
- **Don't introduce a second `QueryClient`.** Use `@/lib/query-client`.
- **Don't store secrets in code or commit them.** All secrets flow through env vars.

---

## 9. Common tasks (cheat sheet)

| Task | Where to edit |
|---|---|
| Adjust the tutor's voice / pedagogy | `MUSIC_TUTOR_SYSTEM_PROMPT` in `server/routes.ts` |
| Add a lesson | `LADDER_DATA` in `lib/lessons.ts` |
| Add a chord change / song / chart | Corresponding array in `lib/banks.ts`. Update cross-link id arrays on related items. |
| Add a new screen | Create `app/<name>.tsx` and register it in `app/_layout.tsx` |
| Change the tab bar | `app/(tabs)/_layout.tsx` |
| Tweak theme colors | `constants/colors.ts` |
| Change responsive breakpoints | `hooks/useResponsive.ts` |
| Add a new API route | `server/routes.ts` (or a new file in `server/replit_integrations/<feature>/` registered from `server/index.ts`) |

---

## 10. Open work / known gaps

- **Spotify connector** — not built yet. Plan: let the user authorize Spotify, ingest liked tracks, auto-tag each with the rung/concept it best demonstrates, then drive the Song Bank from real listening data instead of the placeholder list.
- **One-tap "Ask Maestro"** — currently the AI requires a context picker. A shortcut button on Home that creates an empty chat and routes to `/chat/[id]` would shorten the path.
- **Lesson → chat handoff** — opening a lesson should be able to drop the user into a chat seeded with that lesson's `storyPrompt`.
- **Audio practice capture** — `server/replit_integrations/audio/` is wired for Whisper STT and TTS but not surfaced in the UI.
- **The Grid composer** — visual tool for "motif fixed, bass moves." Not built yet; lives on the wishlist.

---

## 11. Tone for the AI tutor (and for any copy you write)

The tutor speaks like a patient, slightly poetic teacher. Short sentences. Physical metaphors (rooms, hallways, dancers, floors, sky). Never preachy, never theory-first. When in doubt: would this sentence calm a tremoring hand and invite the next note? If not, rewrite it.

Examples of in-voice phrases already in the codebase:

- "A diminished chord is not tension — it's a hallway between rooms."
- "The thumb is the floor: constant, patient, reassuring. The upper voice is the body warming."
- "If it sounds good, you're doing it right."
- "Same room, different light."

Match this register in any new lesson copy, system prompt edits, or UI microcopy.
