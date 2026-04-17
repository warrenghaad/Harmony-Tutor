# Maestro — Music Tutor App

## Overview

Maestro is an AI-powered guitar/music composition tutoring app built with Expo (React Native). It guides musicians through a structured 7-rung "Learning Ladder" — from basic counterpoint to personal harmonic language — with a particular focus on being tremor-friendly and treating every exercise as a real musical composition, not a mechanical drill.

The app has two main runtime components:
- **Expo mobile/web frontend** — the React Native app with tabs for Home, Lessons, Tutor Chat, and Practice tracking
- **Express backend server** — handles OpenAI API calls (streaming chat and lesson generation) and serves the static web build

User data (conversations, practice entries, lesson progress) is stored locally using AsyncStorage on device. The server has a PostgreSQL database via Drizzle ORM, but this is currently only used for the server-side conversation/message models (not the primary client-side data flow).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (Expo / React Native)

- **Framework**: Expo SDK ~54 with Expo Router v6 (file-based routing)
- **Navigation**: Tab-based with 4 main tabs (Home, Lessons, Tutor Chat, Practice). Modal-style screens for individual lesson and chat detail views.
- **State Management**: React Context (`AppContext`) holds all app state — conversations, practice entries, lesson progress. TanStack React Query (`QueryClient`) is set up for server data fetching but the primary data store is local.
- **Local Storage**: `@react-native-async-storage/async-storage` persists all user data on-device. This means no login required and data survives app restarts.
- **Styling**: Manual StyleSheet-based styling with a centralized `constants/colors.ts` theme file. Supports light/dark mode via `useColorScheme`. Font: DM Sans (via `@expo-google-fonts/dm-sans`).
- **UI Libraries**: `expo-blur`, `expo-linear-gradient`, `expo-glass-effect`, `expo-haptics` for tactile feedback, `react-native-reanimated` for animations, `react-native-gesture-handler`.
- **Responsive desktop layout**: `hooks/useResponsive.ts` exposes `contentMaxWidth`, `contentPadding`, and `isTabletOrLarger` breakpoints. All tab screens center content within a max-width (760px tablet, 1100px desktop, 1280px wide) and switch to multi-column grids — Home renders Quick Actions and The 3 Layers as horizontal rows, Lessons shows a 2-column lesson grid per rung, Tutor and Practice use FlatList `numColumns={2}`, and the Chat detail centers messages and input within the same container.
- **Key screens**:
  - `app/(tabs)/index.tsx` — Dashboard with progress summary and quick-start
  - `app/(tabs)/lessons.tsx` — The Learning Ladder (7 rungs of lessons, expandable)
  - `app/(tabs)/chat.tsx` — Conversation list with context picker modal (select rung, style, topic before starting a chat)
  - `app/chat/[id].tsx` — Individual chat with AI tutor (streaming SSE). Auto-generates a contextual greeting when the conversation has pre-loaded context.
  - `app/lesson/[id].tsx` — Lesson detail with notes, completion toggle, and link to start a chat in that lesson's context
  - `app/(tabs)/practice.tsx` — Log practice sessions with body state, concept, and reflection

### Backend (Express + Node)

- **Framework**: Express 5, served via `server/index.ts`
- **Primary route**: `POST /api/chat` — takes a message array and optional lesson context, streams back AI responses as Server-Sent Events (SSE) using OpenAI's streaming API
- **AI**: OpenAI SDK with a detailed music-tutor system prompt (`MUSIC_TUTOR_SYSTEM_PROMPT`) that encodes the 7-rung learning ladder, 3-layer teaching system, guitar-specific guidance, and tremor-awareness philosophy
- **CORS**: Dynamic CORS configuration that allows Replit dev/deployment domains and localhost
- **Database**: PostgreSQL via Drizzle ORM (`drizzle.config.ts` points to `DATABASE_URL`). Schema in `shared/schema.ts` (users) and `shared/models/chat.ts` (conversations, messages). The server-side `chatStorage` uses the DB; client-side data uses AsyncStorage.
- **Storage layer**: `server/storage.ts` provides a `MemStorage` fallback for users; `server/replit_integrations/chat/storage.ts` uses Drizzle for conversation/message persistence.

### Lesson Content

- All lesson content is statically defined in `lib/lessons.ts` as a `LADDER_DATA` array of 7 `LadderRung` objects, each containing multiple `Lesson` objects.
- Each lesson has: `id`, `title`, `style` (classical/jazz/pop/composition), `rung`, `concepts`, `storyPrompt`, `explorePrompts`, `reflectionQuestion`.
- No lesson content is fetched from the server — it is entirely baked into the client bundle.

### Chat Streaming

- `lib/chat-stream.ts` makes a `fetch` call to `POST /api/chat` with `Accept: text/event-stream` and reads the SSE stream chunk by chunk.
- The server uses OpenAI's `stream: true` mode and forwards `data: {"content": "..."}` events to the client.
- The chat screen (`app/chat/[id].tsx`) shows the streaming response in real-time using local `streamingContent` state.

### Replit Integration Utilities

- `server/replit_integrations/` contains reusable integration modules for chat, audio (STT/TTS), image generation, and batch processing. These are modular route registrars that can be plugged into the Express app.
- Audio integration uses OpenAI Whisper (speech-to-text) and TTS, with format detection and ffmpeg conversion.
- Batch utility (`batch/utils.ts`) provides rate-limited, retriable processing with p-limit and p-retry.

### Build & Deployment

- Development: `npm run expo:dev` (Expo Metro bundler) + `npm run server:dev` (tsx for TypeScript server)
- Production: `scripts/build.js` builds the Expo static web output, then `server:prod` runs the esbuild-compiled Express server which serves the static files
- `EXPO_PUBLIC_DOMAIN` env var tells the client where the Express server lives; set automatically from `REPLIT_DEV_DOMAIN` in dev scripts

## External Dependencies

| Dependency | Purpose |
|---|---|
| **OpenAI API** | AI tutor chat (streaming completions), speech-to-text (Whisper), TTS, image generation. Accessed via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` env vars (Replit AI Integrations proxy) |
| **PostgreSQL** | Server-side storage for conversations and messages via Drizzle ORM. Requires `DATABASE_URL` env var. Currently the main client data path uses AsyncStorage instead. |
| **Drizzle ORM** | Type-safe PostgreSQL query builder. Schema defined in `shared/schema.ts` and `shared/models/chat.ts`. Migration output in `./migrations`. |
| **AsyncStorage** | On-device persistent storage for all user-facing data (conversations, practice log, lesson progress) — no server round-trip needed |
| **TanStack React Query** | HTTP data fetching layer on the client; QueryClient is configured but most data currently flows through AppContext/AsyncStorage |
| **Expo ecosystem** | Router, fonts, haptics, blur, linear gradient, image picker, location, splash screen, symbols, web browser |
| **react-native-reanimated** | Animations |
| **react-native-gesture-handler** | Gesture handling |
| **react-native-keyboard-controller** | Keyboard-aware scroll views |
| **p-limit / p-retry** | Concurrency control and retry logic for batch AI processing |