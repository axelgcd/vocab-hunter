# Import words from images — design

**Date:** 2026-09-15
**Status:** approved

## Goal

Let a user fill a playlist by photographing (or picking from the gallery) one or more images of a vocabulary list. A vision LLM turns each image into `{word, translations[]}` entries, the user reviews/edits them, and they are inserted into the playlist in bulk.

Available both when creating a playlist and from an existing playlist's word list.

## Decisions (from brainstorming)

| Topic | Decision |
|---|---|
| Extraction engine | Vision LLM via **OpenRouter** (OpenAI-compatible `/chat/completions`). Classic OCR rejected: it still leaves the layout-parsing problem. |
| Model | Hard-coded constant in `src/lib/vocabExtraction.ts`: `openrouter/free` to start (free router that picks a model supporting image input + structured output; ~20 req/min, 200/day). Swap to e.g. `google/gemini-2.5-flash-lite` if free models prove flaky. Not an env var. Future: store in DB so it can change without a release. |
| Where the call runs | Directly from the app, key in `.env` (`OPENROUTER_API_KEY`). Acceptable because the app currently has a single user; a dedicated server is the planned next step. All AI-specific code lives in one module so that move is a one-file change. |
| Multi-image | All images are pages of one list; processed one request per image, sequentially, results concatenated in order. |
| Review | Editable review screen before anything is saved. |
| Image source | Camera + gallery (multi-select) via `expo-image-picker`. |
| Entry points | `CreatePlaylist`: third button. `UpdateWordList`: `Import` pill next to `Add`. |
| Testing | None in this iteration (no test runner in the repo). Manual verification in Expo Go. |

## UI

### CreatePlaylist (`src/screens/Playlists/CreatePlaylist.tsx`)

Bottom row becomes three buttons:

```
[ Create Empty ] [ Add words manually ] [ Add words from images ]
```

`Add words from images` runs the existing `handleCreatePlaylist()` then navigates to `ImportWords` with the same params `AddWord` receives: `playlistId, playlistName, code, language1, language2`.

### UpdateWordList (`src/screens/Playlists/UpdateWordList.tsx`)

An `Import` pill next to the existing `Add` pill, navigating to `ImportWords` with that playlist's params.

### ImportWords (new: `src/screens/Playlists/ImportWords.tsx`, registered in `PlaylistsStack`)

Wrapped in `WrapperContainer` (title = playlist name, secondTitle = code, `goBack`). One screen, three states:

1. **Pick** — `Take photo` and `Choose from gallery` buttons; thumbnail strip of selected images, each with a remove ×; `Extract words` button (disabled until ≥ 1 image).
2. **Extracting** — spinner and "Reading image i / n…". Images processed sequentially; entries accumulate. A failed image shows a toast and processing continues.
3. **Review** — one row per entry: `word` input (language1), `translations` input (language2, several translations separated by `;` — chosen over `,` so a translation containing a comma survives; the column header says so), delete icon. `+ Add row` at the bottom. Footer: `Add more images` (back to Pick, keeps rows) and `Save N words` where N counts valid rows (non-empty word and ≥ 1 translation). On save success: success toast (same style as `AddWord`) and `navigation.navigate("PlaylistList")`.

Styling: NativeWind classes and the palette from `tailwind.config.js`, reusing `Button`.

### Dependencies / config

- `expo-image-picker` (SDK 51 compatible; works in Expo Go) — add the `expo-image-picker` config plugin in `app.config.ts` with camera and photo-library permission strings.
- `expo-image-manipulator` for downscaling.
- `.env`: `OPENROUTER_API_KEY`; declared in `env.d.ts`. Add `.env.example` listing all env vars (Supabase ones included).

## Extraction module — `src/lib/vocabExtraction.ts`

The only file that knows about the AI provider.

```ts
export interface ExtractedEntry { word: string; translations: string[] }
export class VocabExtractionError extends Error { kind: "no_key" | "network" | "rate_limited" | "bad_response" }
export async function extractVocabFromImage(
  image: { uri: string }, language1: string, language2: string
): Promise<ExtractedEntry[]>
```

1. **Downscale + encode** with `expo-image-manipulator`: max width 1280 px, JPEG ~0.8, `base64: true`.
2. **Request** `POST https://openrouter.ai/api/v1/chat/completions`, `Authorization: Bearer OPENROUTER_API_KEY`. Body: `model: MODEL`, `temperature: 0`, `response_format: { type: "json_schema", json_schema: { name: "vocab", strict: true, schema } }` with schema `{ entries: [{ word: string, translations: string[] }] }`, and one user message containing an `image_url` part (`data:image/jpeg;base64,…`) and a text part.
3. **Prompt** (system): extract vocabulary pairs from the photo; the list pairs words in *<language1 name>* with translations in *<language2 name>* (names from `iso-639-1`); return every pair; if a word has several translations (commas, slashes, multiple lines) put them all in `translations`; ignore headers, page numbers, example sentences and anything that is not a word pair; preserve accents and spelling exactly; never translate anything yourself.
4. **Parse** `choices[0].message.content`: `JSON.parse`; on failure strip code fences / take the first `{…}` and retry (free models may ignore `response_format`). Validate shape; normalise each string with `trim().toLowerCase()`; drop empty strings and entries with no translations.
5. **Errors**: missing key → `no_key`; fetch failure → `network`; HTTP 429 → `rate_limited`; other non-2xx or unparsable body → `bad_response`. Each carries a short user-facing message.

## Bulk insert — `src/lib/words.ts`

`insertWordEntries(playlistId, language1, language2, entries: ExtractedEntry[])`:

1. Insert all source words (`language: language1`) in one `word` insert with `.select("id")`.
2. Insert all translations (`language: language2`), flattened, in one `word` insert with `.select("id")`.
3. Build `translation` rows `{ word1, word2 }` by **index** (insert results come back in input order; index matching avoids collisions on duplicate spellings) and insert them in one call.

No transaction is possible over REST; if step 2 or 3 fails, best-effort delete the `word` ids inserted so far, then rethrow. Duplicates against words already in the playlist are not checked (matches the manual flow).

## Error handling (ImportWords)

- Permission denied → toast "Camera/photo access is needed to import words"; stay on Pick.
- Per-image failure → toast using the error's message, prefixed with the image number; continue. If all images fail, stay on Pick with the selection intact.
- Zero entries overall → "No words found in these images"; stay on Pick.
- Save failure → error toast; stay on Review with rows intact.
- `no_key` surfaces as a toast on the first attempt so a misconfigured build fails loudly.

## Out of scope

- Server-side proxy / key protection (next step: dedicated server).
- Model selection stored in DB.
- Duplicate detection against existing playlist words.
- Automated tests.
