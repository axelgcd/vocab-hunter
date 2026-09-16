# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

VocabHunter — an Expo (SDK 57) / React Native 0.86 / React 19 vocabulary-learning app. Users create word "playlists" (word + translations in two languages), quiz themselves by typing the translation, and share playlists via a 6-char code. There is no custom backend: the app talks to Supabase (Postgres + Auth) directly from the client.

## Commands

- `npm i` — install
- `npm start` (= `expo start --go`) — dev server for Expo Go; `npm run android` / `npm run ios` / `npm run web` for a specific target
- `npx tsc --noEmit` — type-check (no lint or test scripts exist; `prettier` 3.3.3 is the formatter). `tsconfig.json` keeps `strict: false` (the code predates strict mode) and excludes `supabase/functions` (Deno).
- `npx expo install <pkg>` — always use this (not `npm install`) for Expo/RN packages so versions match the SDK; `npx expo install --check` and `npx expo-doctor` report drift. Since SDK 57 `@expo/vector-icons`, `babel-preset-expo`, `expo-splash-screen` and `prop-types` must be direct dependencies.
- `npm run build-android` — EAS cloud build; `npm run build-local` — local Android build
- `npm run update-version [patch|minor|major|bump]` — bumps `app.versions.json` (`buildNumber` always +1, `buildName` semver-bumped unless `bump`) and syncs `package.json` version. `app.config.ts` reads `app.versions.json` for the native version/build numbers.
- Supabase edge functions live in `supabase/functions/` (Deno) and are deployed with the `supabase` CLI (devDependency). `.vscode/settings.json` enables Deno only under that path.

Environment: `.env` (git-ignored, see `.env.example`) must define `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `OPENROUTER_API_KEY` (image → vocabulary extraction). They're loaded via `react-native-dotenv` as `import { SUPABASE_URL } from "@env"` (typed in `env.d.ts`). EAS build profiles in `eas.json` set them as build env vars.

## Architecture

**Entry / auth gate** — `App.tsx` subscribes to `supabase.auth` session state and renders either `src/screens/Auth/Auth.tsx` or the tab navigator. Session is persisted in AsyncStorage (see `src/lib/supabase.ts`).

**Navigation** — `src/Navigation/TabNavigator.tsx` is the bottom tab bar (tabs: `Playlists`, `NewChoice`; `Classrooms` is commented out). Each tab is a stack; `PlaylistsStack.tsx` holds nearly every screen (`PlaylistList`, `CreatePlaylist`, `AddWord`, `QuizzOptions`, `Quizz`, `UpdatePlaylist`, `UpdateWordList`, `Account`, `ToU`, `FindPlaylist`). New screens go in the relevant stack. Screens are untyped (`props: any`, `navigation: any`) and pass data via `route.params` (`playlistId`, `playlistName`, `code`, `language1`, `language2`, `wordId`, ...).

**Screens & components** — `src/screens/<Feature>/` one file per screen; shared UI in `src/components/`. Every screen wraps its content in `WrapperContainer` (white bg, padding, `Header` with optional back button and the account button that navigates to `Account`). Styling is NativeWind v2 (`className` with Tailwind classes); the palette is defined in `tailwind.config.js` (`primary` #047857, `secondary`, `borderPrimary`, `white`, `red`) — use those names rather than raw colors.

**Data model (Supabase tables, queried directly from screens)**
- `playlist` — `id`, `name`, `code` (6-char share code from `getNanoIdOfSix` in `src/lib/helpers.ts`), `language1`, `language2`, `user_id`
- `word` — `id`, `word`, `language`, `playlist_id`
- `translation` — join `word1` → `word2`; FKs are named `translation_word1_fkey` / `translation_word2_fkey` and queries rely on those names for embedded selects, e.g. `word.select("*, translation!translation_word1_fkey(word!translation_word2_fkey(*))")`. A source word in `language1` links to its translations (rows in `word` with `language2`) through this table.
- `user_playlist_follow_join` — `user_id` ↔ `playlist_id`, for playlists followed via code (`FindPlaylist`)

**Image import** — `src/lib/vocabExtraction.ts` is the only file that talks to the AI provider (OpenRouter, model constant `MODEL`); `src/lib/words.ts` bulk-inserts `{word, translations[]}` entries; `ImportWords` screen drives pick → extract → review → save. Design: `docs/superpowers/specs/2026-09-15-image-vocab-import-design.md`.

There is no schema file in the repo (`supabase/seed.sql` is empty); the schema lives in the hosted Supabase project. Account deletion calls the `delete_user_account` edge function (`supabase/functions/delete_user_account`) with the service-role key.

**Legal text** — ToU / privacy policy HTML (FR and EN) is in `src/refs/urls.js` and rendered in `ToU.tsx` via a WebView.

## Conventions (from README)

- Branch names: `fix--name` / `feat--name`; PR titles `fix: ...` / `feat: ...`; keep PRs small.
- Kanban/backlog is on Notion (link in README).
