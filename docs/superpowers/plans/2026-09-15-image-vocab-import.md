# Import Words From Images — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a user fill a playlist by photographing / picking images of a vocabulary list; a vision LLM (via OpenRouter) extracts `{word, translations[]}` entries, the user reviews them, and they are bulk-inserted into the playlist.

**Architecture:** One new screen (`ImportWords`) with three in-screen states (Pick → Extracting → Review), reached from `CreatePlaylist` and `UpdateWordList`. All AI code lives in `src/lib/vocabExtraction.ts` (one request per image, OpenRouter, strict JSON schema, tolerant parse). Bulk DB writes live in `src/lib/words.ts` (three Supabase inserts, index-matched translation links).

**Tech Stack:** Expo SDK 51 / React Native 0.74, TypeScript, NativeWind v2, Supabase JS, `expo-image-picker` 15.0.x, `expo-image-manipulator` 12.0.x, OpenRouter chat-completions REST API via `fetch`.

**Spec:** `docs/superpowers/specs/2026-09-15-image-vocab-import-design.md` — mockups in `docs/design/import-words-from-images/` (canvas: https://claude.ai/artifact/TzTB3x7SdDu9pUdw5LbesK).

## Global Constraints

- Expo SDK `~51.0.24`; install Expo packages with `npx expo install <pkg>` so versions match the SDK (`expo-image-picker@~15.0.7`, `expo-image-manipulator@~12.0.5`). Must keep working in Expo Go.
- The AI model is a **hard-coded constant** `MODEL = "openrouter/free"` in `src/lib/vocabExtraction.ts` — not an env var.
- Only new env var: `OPENROUTER_API_KEY`, read via `import { OPENROUTER_API_KEY } from "@env"` and declared in `env.d.ts`.
- Translations in the review UI are one text field per row, several translations **separated by `;`**.
- Words are normalised exactly like `AddWord` does: `trim().toLowerCase()`; empty strings dropped.
- Styling: NativeWind classes only, palette names from `tailwind.config.js` (`primary`, `secondary`, `borderPrimary`, `white`, `red`); reuse `WrapperContainer` and `Button`. Toasts via `useToast()` from `react-native-toast-notifications` with `placement: "top"`, `style: { opacity: 100 }`, `type: "success" | "danger"` (same call shape as `AddWord`).
- No automated tests in this iteration. Every task verifies with `npx tsc --noEmit` (must print nothing) and, where UI is involved, a manual check in Expo Go.
- Branch `feat--import-words-from-images`; commit after every task; PR title `feat: import words from images`.
- Screens receive params through `props.route.params` (untyped, `props: any`) — same convention as existing screens.

---

### Task 1: Branch, dependencies, config

**Files:**
- Modify: `package.json` (dependencies added by `npx expo install`)
- Modify: `app.config.ts:10-52` (add `plugins`)
- Modify: `env.d.ts`
- Create: `.env.example`
- Modify (local only, git-ignored): `.env`

**Interfaces:**
- Produces: `OPENROUTER_API_KEY` importable from `@env`; `expo-image-picker` and `expo-image-manipulator` installed; camera/photo permission strings configured.

- [x] **Step 1: Create the feature branch**

```bash
git checkout -b feat--import-words-from-images
```

- [x] **Step 2: Install the two Expo packages**

```bash
npx expo install expo-image-picker expo-image-manipulator
```

Expected: `package.json` gains `"expo-image-picker": "~15.0.7"` and `"expo-image-manipulator": "~12.0.5"` (patch numbers may differ; majors must be 15 and 12).

- [x] **Step 3: Register the image-picker plugin in `app.config.ts`**

Add a `plugins` key at the same level as `extra` (after the `android` block):

```ts
    plugins: [
      [
        "expo-image-picker",
        {
          photosPermission:
            "VocabHunter needs access to your photos to import words from pictures of a vocabulary list.",
          cameraPermission:
            "VocabHunter needs the camera to photograph a vocabulary list.",
        },
      ],
    ],
```

- [x] **Step 4: Declare the env var in `env.d.ts`**

Replace the file content with:

```ts
declare module "@env" {
  export const SUPABASE_URL: string;
  export const SUPABASE_ANON_KEY: string;
  export const OPENROUTER_API_KEY: string;
}
```

- [ ] **Step 5: Add `.env.example` and the real key to `.env`**

Create `.env.example`:

```
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_ANON_KEY=<anon key>
# https://openrouter.ai/keys — used by src/lib/vocabExtraction.ts
OPENROUTER_API_KEY=sk-or-...
```

Append to your local `.env` (git-ignored) a line `OPENROUTER_API_KEY=<your key>`. `react-native-dotenv` caches values: after editing `.env`, restart Metro with `npx expo start --go --clear`.

- [x] **Step 6: Verify**

```bash
npx tsc --noEmit
npx expo config --type public | grep -A3 expo-image-picker
```

Expected: `tsc` prints nothing; the config output shows the plugin with both permission strings.

- [x] **Step 7: Commit**

```bash
git add package.json package-lock.json app.config.ts env.d.ts .env.example
git commit -m "chore: add image picker/manipulator and OpenRouter env for image import"
```

---

### Task 2: Extraction module — `src/lib/vocabExtraction.ts`

**Files:**
- Create: `src/lib/vocabExtraction.ts`

**Interfaces:**
- Consumes: `OPENROUTER_API_KEY` from `@env` (Task 1).
- Produces:
  - `interface ExtractedEntry { word: string; translations: string[] }`
  - `class VocabExtractionError extends Error { kind: "no_key" | "network" | "rate_limited" | "bad_response" }` — `message` is user-facing.
  - `parseExtractionContent(content: string): ExtractedEntry[]` (exported for reuse/debugging; throws `VocabExtractionError("bad_response")`)
  - `extractVocabFromImage(image: { uri: string; width?: number }, language1: string, language2: string): Promise<ExtractedEntry[]>`

- [x] **Step 1: Write the module**

```ts
import * as ImageManipulator from "expo-image-manipulator";
import ISO6391 from "iso-639-1";
import { OPENROUTER_API_KEY } from "@env";

// Model is a code constant on purpose: it is feature-specific, and a future
// step is to read it from the DB so it can change without a release.
const MODEL = "openrouter/free";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MAX_IMAGE_WIDTH = 1280;

export interface ExtractedEntry {
  word: string;
  translations: string[];
}

export type VocabExtractionErrorKind =
  | "no_key"
  | "network"
  | "rate_limited"
  | "bad_response";

export class VocabExtractionError extends Error {
  kind: VocabExtractionErrorKind;
  constructor(kind: VocabExtractionErrorKind, message: string) {
    super(message);
    this.kind = kind;
  }
}

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    entries: {
      type: "array",
      items: {
        type: "object",
        properties: {
          word: { type: "string" },
          translations: { type: "array", items: { type: "string" } },
        },
        required: ["word", "translations"],
        additionalProperties: false,
      },
    },
  },
  required: ["entries"],
  additionalProperties: false,
};

const buildSystemPrompt = (language1: string, language2: string) => {
  const l1 = ISO6391.getName(language1) || language1;
  const l2 = ISO6391.getName(language2) || language2;
  return [
    "You extract vocabulary lists from photos.",
    `The list pairs words in ${l1} with their translations in ${l2}.`,
    `Return every pair as {"word": <${l1} word>, "translations": [<${l2} translations>]}.`,
    "If a word has several translations (separated by commas, slashes or on several lines), put all of them in translations.",
    "Ignore headers, page numbers, example sentences and anything that is not part of a word pair.",
    "Preserve accents and spelling exactly as written. Never translate anything yourself.",
    'Answer with JSON only, shaped {"entries": [...]}.',
  ].join(" ");
};

const normalise = (s: unknown) =>
  typeof s === "string" ? s.trim().toLowerCase() : "";

// Exported so the parsing rules can be exercised without a network call.
export const parseExtractionContent = (content: string): ExtractedEntry[] => {
  let parsed: any;
  try {
    parsed = JSON.parse(content);
  } catch {
    // Some free models wrap JSON in ``` fences or prose: keep the first {...}.
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) {
      throw new VocabExtractionError(
        "bad_response",
        "The image couldn't be read"
      );
    }
    try {
      parsed = JSON.parse(content.slice(start, end + 1));
    } catch {
      throw new VocabExtractionError(
        "bad_response",
        "The image couldn't be read"
      );
    }
  }
  const rawEntries = Array.isArray(parsed?.entries) ? parsed.entries : null;
  if (!rawEntries) {
    throw new VocabExtractionError("bad_response", "The image couldn't be read");
  }
  const entries: ExtractedEntry[] = [];
  for (const raw of rawEntries) {
    const word = normalise(raw?.word);
    const translations = (Array.isArray(raw?.translations) ? raw.translations : [])
      .map(normalise)
      .filter((t: string) => t !== "");
    if (word !== "" && translations.length > 0) {
      entries.push({ word, translations });
    }
  }
  return entries;
};

const toJpegBase64 = async (image: { uri: string; width?: number }) => {
  const actions =
    image.width && image.width > MAX_IMAGE_WIDTH
      ? [{ resize: { width: MAX_IMAGE_WIDTH } }]
      : [];
  const result = await ImageManipulator.manipulateAsync(image.uri, actions, {
    compress: 0.8,
    format: ImageManipulator.SaveFormat.JPEG,
    base64: true,
  });
  if (!result.base64) {
    throw new VocabExtractionError("bad_response", "The image couldn't be read");
  }
  return result.base64;
};

export const extractVocabFromImage = async (
  image: { uri: string; width?: number },
  language1: string,
  language2: string
): Promise<ExtractedEntry[]> => {
  if (!OPENROUTER_API_KEY) {
    throw new VocabExtractionError(
      "no_key",
      "Image import isn't configured (missing OpenRouter key)"
    );
  }
  const base64 = await toJpegBase64(image);

  let response: Response;
  try {
    response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0,
        response_format: {
          type: "json_schema",
          json_schema: { name: "vocab_entries", strict: true, schema: RESPONSE_SCHEMA },
        },
        messages: [
          { role: "system", content: buildSystemPrompt(language1, language2) },
          {
            role: "user",
            content: [
              { type: "text", text: "Extract the vocabulary pairs from this image." },
              {
                type: "image_url",
                image_url: { url: `data:image/jpeg;base64,${base64}` },
              },
            ],
          },
        ],
      }),
    });
  } catch {
    throw new VocabExtractionError("network", "No connection. Check your network and try again");
  }

  if (response.status === 429) {
    throw new VocabExtractionError("rate_limited", "Too many requests. Wait a minute and try again");
  }
  if (!response.ok) {
    console.error("OpenRouter error", response.status, await response.text());
    throw new VocabExtractionError("bad_response", "The image couldn't be read");
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;
  if (typeof content !== "string") {
    throw new VocabExtractionError("bad_response", "The image couldn't be read");
  }
  return parseExtractionContent(content);
};
```

- [x] **Step 2: Verify**

```bash
npx tsc --noEmit
```

Expected: no output. (If `iso-639-1` or `@env` typings complain, check the import spellings match `src/screens/Playlists/AddWord.tsx` and `src/lib/supabase.ts`.)

- [x] **Step 3: Commit**

```bash
git add src/lib/vocabExtraction.ts
git commit -m "feat: extract vocabulary entries from an image via OpenRouter"
```

---

### Task 3: Bulk insert — `src/lib/words.ts`

**Files:**
- Create: `src/lib/words.ts`

**Interfaces:**
- Consumes: `ExtractedEntry` from `src/lib/vocabExtraction.ts`; `supabase` from `src/lib/supabase.ts`.
- Produces: `insertWordEntries(playlistId: string, language1: string, language2: string, entries: ExtractedEntry[]): Promise<void>` — resolves on success, throws the Supabase error otherwise (after best-effort cleanup).

Data model reminder (see `CLAUDE.md`): `word { id, word, language, playlist_id }`; `translation { word1 → word.id, word2 → word.id }`. `AddWord.tsx` inserts the source word and its translations as `word` rows then one `translation` row per pair; this does the same for many entries in three requests.

- [x] **Step 1: Write the module**

```ts
import { supabase } from "./supabase";
import { ExtractedEntry } from "./vocabExtraction";

// Inserts every entry's source word, all its translations, and the
// translation links, in three requests. Supabase REST has no transactions,
// so on failure the word rows already inserted are deleted (best effort).
export const insertWordEntries = async (
  playlistId: string,
  language1: string,
  language2: string,
  entries: ExtractedEntry[]
): Promise<void> => {
  if (entries.length === 0) return;

  const { data: sourceRows, error: sourceError } = await supabase
    .from("word")
    .insert(
      entries.map((e) => ({
        word: e.word,
        language: language1,
        playlist_id: playlistId,
      }))
    )
    .select("id");
  if (sourceError || !sourceRows) throw sourceError;

  // Flatten translations, remembering which entry each one belongs to.
  const flat: { entryIndex: number; word: string }[] = [];
  entries.forEach((e, entryIndex) => {
    e.translations.forEach((word) => flat.push({ entryIndex, word }));
  });

  const insertedIds = sourceRows.map((r) => r.id);

  const { data: translationRows, error: translationError } = await supabase
    .from("word")
    .insert(
      flat.map((t) => ({
        word: t.word,
        language: language2,
        playlist_id: playlistId,
      }))
    )
    .select("id");
  if (translationError || !translationRows) {
    await supabase.from("word").delete().in("id", insertedIds);
    throw translationError;
  }
  insertedIds.push(...translationRows.map((r) => r.id));

  // Insert results come back in input order, so pair by index.
  const links = translationRows.map((row, i) => ({
    word1: sourceRows[flat[i].entryIndex].id,
    word2: row.id,
  }));
  const { error: linkError } = await supabase.from("translation").insert(links);
  if (linkError) {
    await supabase.from("word").delete().in("id", insertedIds);
    throw linkError;
  }
};
```

- [x] **Step 2: Verify**

```bash
npx tsc --noEmit
```

Expected: no output.

- [x] **Step 3: Commit**

```bash
git add src/lib/words.ts
git commit -m "feat: bulk insert word entries with translation links"
```

---

### Task 4: `ImportWords` screen and stack registration

**Files:**
- Create: `src/screens/Playlists/ImportWords.tsx`
- Modify: `src/Navigation/PlaylistsStack.tsx:10-27`

**Interfaces:**
- Consumes: `extractVocabFromImage`, `VocabExtractionError`, `ExtractedEntry` (Task 2); `insertWordEntries` (Task 3); `WrapperContainer`, `Button`, `useToast`.
- Produces: route `"ImportWords"` taking params `{ playlistId, playlistName, code, language1, language2 }` (same shape `AddWord` receives).

Mockups: `docs/design/import-words-from-images/ImportPick.dc.html`, `ImportSelected.dc.html`, `ImportExtracting.dc.html`, `Main.dc.html` (review), `ImportReviewError.dc.html`.

- [ ] **Step 1: Write the screen**

```tsx
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Feather, Ionicons } from "@expo/vector-icons";
import ISO6391 from "iso-639-1";
import { useToast } from "react-native-toast-notifications";
import WrapperContainer from "../../components/WrapperContainer";
import Button from "../../components/Button";
import {
  extractVocabFromImage,
  VocabExtractionError,
} from "../../lib/vocabExtraction";
import { insertWordEntries } from "../../lib/words";

type Step = "pick" | "extracting" | "review";

interface PickedImage {
  uri: string;
  width?: number;
}

// One editable row: translations are kept as the raw text the user types,
// several translations separated by ";", and split only on save.
interface Row {
  word: string;
  translations: string;
}

const SEPARATOR = ";";

const rowIsValid = (row: Row) =>
  row.word.trim() !== "" && splitTranslations(row.translations).length > 0;

const splitTranslations = (text: string) =>
  text
    .split(SEPARATOR)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t !== "");

const ImportWords = (props: any) => {
  const navigation: any = useNavigation();
  const toast = useToast();
  const playlistName = props.route.params.playlistName;
  const playlistCode = props.route.params.code;
  const playlistId = props.route.params.playlistId;
  const language1 = props.route.params.language1;
  const language2 = props.route.params.language2;

  const [step, setStep] = useState<Step>("pick");
  const [images, setImages] = useState<PickedImage[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [saving, setSaving] = useState(false);

  const showError = (message: string) =>
    toast.show(message, {
      placement: "top",
      type: "danger",
      style: { opacity: 100 },
    });

  const addAssets = (assets: ImagePicker.ImagePickerAsset[]) =>
    setImages((prev) => [
      ...prev,
      ...assets.map((a) => ({ uri: a.uri, width: a.width })),
    ]);

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showError("Camera access is needed to import words");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) addAssets(result.assets);
  };

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showError("Photo access is needed to import words");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) addAssets(result.assets);
  };

  const removeImage = (index: number) =>
    setImages((prev) => prev.filter((_, i) => i !== index));

  const extract = async () => {
    setStep("extracting");
    const newRows: Row[] = [];
    let failures = 0;
    for (let i = 0; i < images.length; i++) {
      setProgress({ current: i + 1, total: images.length });
      try {
        const entries = await extractVocabFromImage(images[i], language1, language2);
        entries.forEach((e) =>
          newRows.push({ word: e.word, translations: e.translations.join(`${SEPARATOR} `) })
        );
      } catch (error) {
        failures++;
        const message =
          error instanceof VocabExtractionError
            ? error.message
            : "The image couldn't be read";
        console.error("extraction error", error);
        showError(`Image ${i + 1}: ${message}`);
        if (error instanceof VocabExtractionError && error.kind === "no_key") break;
      }
    }
    if (failures === images.length) {
      setStep("pick");
      return;
    }
    if (newRows.length === 0 && rows.length === 0) {
      showError("No words found in these images");
      setStep("pick");
      return;
    }
    setRows((prev) => [...prev, ...newRows]);
    setImages([]);
    setStep("review");
  };

  const updateRow = (index: number, patch: Partial<Row>) =>
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  const removeRow = (index: number) =>
    setRows((prev) => prev.filter((_, i) => i !== index));

  const validCount = rows.filter(rowIsValid).length;

  const save = async () => {
    setSaving(true);
    const entries = rows.filter(rowIsValid).map((row) => ({
      word: row.word.trim().toLowerCase(),
      translations: splitTranslations(row.translations),
    }));
    try {
      await insertWordEntries(playlistId, language1, language2, entries);
      toast.show(`${entries.length} words saved`, {
        placement: "top",
        type: "success",
        style: { opacity: 100 },
      });
      navigation.navigate("PlaylistList");
    } catch (error) {
      console.error("error", error);
      showError("Something went wrong, nothing was saved");
    } finally {
      setSaving(false);
    }
  };

  const renderPick = () => (
    <View className="flex flex-col h-full pt-4 pb-8">
      <Text className="mb-6">
        Photograph each page of your list, or pick photos you already took.
      </Text>
      <View className="flex flex-col space-y-4">
        <TouchableOpacity
          className="flex flex-row justify-center items-center space-x-4 rounded-2xl bg-primary px-4 h-24"
          onPress={takePhoto}
        >
          <Feather name="camera" color="#FFFFFF" size={28} />
          <Text className="text-white font-medium">Take photo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex flex-row justify-center items-center space-x-4 rounded-2xl bg-primary px-4 h-24"
          onPress={pickFromGallery}
        >
          <Feather name="image" color="#FFFFFF" size={28} />
          <Text className="text-white font-medium">Choose from gallery</Text>
        </TouchableOpacity>
      </View>
      {images.length > 0 && (
        <View className="mt-8">
          <Text className="mb-3">
            {images.length} {images.length === 1 ? "image" : "images"}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex flex-row space-x-3">
              {images.map((image, index) => (
                <View key={image.uri + index} className="relative">
                  <Image
                    source={{ uri: image.uri }}
                    className="rounded-lg"
                    style={{ width: 88, height: 88 }}
                  />
                  <Pressable
                    className="absolute top-1 right-1 w-5 h-5 rounded-full items-center justify-center"
                    style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
                    onPress={() => removeImage(index)}
                  >
                    <Ionicons name="close" color="#FFFFFF" size={12} />
                  </Pressable>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      )}
      <View className="flex-1" />
      <Button
        text="Extract words"
        big
        onPress={extract}
        disabled={images.length === 0}
      />
    </View>
  );

  const renderExtracting = () => (
    <View className="flex flex-col h-full items-center justify-center space-y-4">
      <ActivityIndicator size="large" color="#047857" />
      <Text>
        Reading image {progress.current} of {progress.total}…
      </Text>
    </View>
  );

  const renderReview = () => (
    <View className="flex flex-col h-full pt-4">
      <View className="flex flex-row space-x-2 pr-8 mb-2">
        <Text className="flex-1">Word in {ISO6391.getName(language1)}</Text>
        <Text className="flex-1">
          Translations in {ISO6391.getName(language2)}, separated by {SEPARATOR}
        </Text>
      </View>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {rows.map((row, index) => (
          <View key={index} className="flex flex-row items-center space-x-2 mb-3">
            <TextInput
              className="flex-1 border border-borderPrimary rounded-lg py-1 px-2"
              value={row.word}
              onChange={(e) => updateRow(index, { word: e.nativeEvent.text })}
            />
            <TextInput
              className="flex-1 border border-borderPrimary rounded-lg py-1 px-2"
              value={row.translations}
              onChange={(e) => updateRow(index, { translations: e.nativeEvent.text })}
            />
            <Pressable className="w-6 items-center" onPress={() => removeRow(index)}>
              <Ionicons name="trash-outline" color="#B91C1C" size={22} />
            </Pressable>
          </View>
        ))}
        <Pressable
          className="mb-4"
          onPress={() => setRows((prev) => [...prev, { word: "", translations: "" }])}
        >
          <Text className="font-medium">+ Add row</Text>
        </Pressable>
      </ScrollView>
      <View className="flex flex-row justify-around pt-6 pb-8">
        <Button text="Add more images" secondary onPress={() => setStep("pick")} />
        <Button
          text={`Save ${validCount} ${validCount === 1 ? "word" : "words"}`}
          onPress={save}
          disabled={validCount === 0 || saving}
        />
      </View>
    </View>
  );

  return (
    <WrapperContainer title={playlistName} secondTitle={playlistCode} goBack>
      {step === "pick" && renderPick()}
      {step === "extracting" && renderExtracting()}
      {step === "review" && renderReview()}
    </WrapperContainer>
  );
};

export default ImportWords;
```

Notes for the implementer:
- `tailwind.config.js` overrides `colors` entirely (only `primary`, `secondary`, `borderPrimary`, `white`, `red` exist), so no `bg-black`/`text-gray-*` classes — use inline `style` for anything outside that palette, as done for the × badge.
- `Feather` `camera` / `image` and `Ionicons` `close` / `trash-outline` exist in `@expo/vector-icons` (already used across the app).
- Pressing the header back arrow on the Review step discards rows; that matches `AddWord`'s behaviour and is acceptable for this iteration.
- On `"pick"` after a review, previously extracted rows are kept (`rows` is only appended), which is the "Add more images" path from the spec.

- [ ] **Step 2: Register the route in `src/Navigation/PlaylistsStack.tsx`**

Add the import next to the other screen imports:

```ts
import ImportWords from "../screens/Playlists/ImportWords";
```

Add the screen after the `FindPlaylist` line:

```tsx
      <Stack.Screen name="ImportWords" component={ImportWords} />
```

- [ ] **Step 3: Verify types**

```bash
npx tsc --noEmit
```

Expected: no output.

- [ ] **Step 4: Manual smoke test in Expo Go (temporary entry point)**

Until Task 5 wires the buttons, navigate by hand: in `src/screens/Playlists/CreatePlaylist.tsx` temporarily change the `"AddWord"` string in the `Add words` button's `navigation.navigate("AddWord", {` to `"ImportWords"`, run `npx expo start --go --clear`, create a playlist, press `Add words`, and check:
- both tiles open the camera / gallery and thumbnails appear with a working ×;
- `Extract words` shows the spinner then the review rows (use a photo of any printed word list — a dictionary page or a textbook vocab box works);
- edit a row, delete a row, add a row, and `Save N words` returns to the playlist list with a success toast; opening the playlist shows the words with their translations.

Revert the temporary `"ImportWords"` change before committing (`git diff` must show no change in `CreatePlaylist.tsx`).

- [ ] **Step 5: Commit**

```bash
git add src/screens/Playlists/ImportWords.tsx src/Navigation/PlaylistsStack.tsx
git commit -m "feat: ImportWords screen (pick images, extract, review, save)"
```

---

### Task 5: Entry points — `CreatePlaylist` and `UpdateWordList`

**Files:**
- Modify: `src/screens/Playlists/CreatePlaylist.tsx:99-128`
- Modify: `src/screens/Playlists/UpdateWordList.tsx:95-111`

**Interfaces:**
- Consumes: route `"ImportWords"` with params `{ playlistId, playlistName, code, language1, language2 }` (Task 4).

Mockups: `docs/design/import-words-from-images/CreatePlaylist.dc.html`, `UpdateWordList.dc.html`.

- [ ] **Step 1: Replace the two-button row in `CreatePlaylist.tsx`**

Replace the whole `<View className="flex flex-row justify-around">…</View>` block (lines 99–128) with a vertical stack of three full-width buttons. Keep `disabled` identical to today:

```tsx
        <View className="flex flex-col space-y-4">
          <Button
            text="Add words from images"
            big
            onPress={async () => {
              const playListId = await handleCreatePlaylist();
              navigation.navigate("ImportWords", {
                playlistName,
                language1,
                language2,
                code: code,
                playlistId: playListId,
              });
            }}
            disabled={
              playlistName === "" || language1 === "" || language2 === ""
            }
          />
          <Button
            text="Add words manually"
            big
            onPress={async () => {
              const playListId = await handleCreatePlaylist();
              navigation.navigate("AddWord", {
                playlistName,
                language1,
                language2,
                code: code,
                playlistId: playListId,
              });
            }}
            disabled={
              playlistName === "" || language1 === "" || language2 === ""
            }
          />
          <Button
            text="Create Empty"
            big
            secondary
            onPress={() => {
              handleCreatePlaylist();
              navigation.navigate("PlaylistList");
            }}
            disabled={
              playlistName === "" || language1 === "" || language2 === ""
            }
          />
        </View>
```

Known quirk kept as-is: `code` is set with `setCode` inside `handleCreatePlaylist` and read in the same tick, so the header on the next screen may show an empty code — this is pre-existing behaviour of the `Add words` button and out of scope.

- [ ] **Step 2: Add the `Import from images` pill in `UpdateWordList.tsx`**

Directly after the existing `Add` `TouchableOpacity` (ends at line 110), inside the same `flex flex-row mb-10 items-center space-x-4` row, add:

```tsx
              <TouchableOpacity
                className="bg-primary py-1 px-2 rounded-full"
                onPress={() => {
                  navigation.navigate("ImportWords", {
                    playlistName,
                    language1,
                    language2,
                    code: playlistCode,
                    playlistId: playlistId,
                  });
                }}
              >
                <Text className="text-xs text-white">Import from images</Text>
              </TouchableOpacity>
```

- [ ] **Step 3: Verify types**

```bash
npx tsc --noEmit
```

Expected: no output.

- [ ] **Step 4: Manual check in Expo Go**

`npx expo start --go`, then:
- New playlist → the three stacked buttons render; `Add words from images` opens `ImportWords` with the playlist name in the header; `Add words manually` still opens `AddWord`; `Create Empty` still returns to the list.
- Open an existing playlist's word list → the `Import from images` pill sits next to `Add`; tapping it opens `ImportWords`; after saving, the word list shows the new words (the list refetches on focus).

- [ ] **Step 5: Commit**

```bash
git add src/screens/Playlists/CreatePlaylist.tsx src/screens/Playlists/UpdateWordList.tsx
git commit -m "feat: add 'from images' entry points to playlist creation and word list"
```

---

### Task 6: Docs and pull request

**Files:**
- Modify: `CLAUDE.md` (Commands / Architecture sections)
- Modify: `README.md` (Prerequisites)

- [ ] **Step 1: Document the new env var and module**

In `CLAUDE.md`, change the Environment line to list all three vars:

```
Environment: `.env` (git-ignored, see `.env.example`) must define `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `OPENROUTER_API_KEY` (image → vocabulary extraction).
```

Under **Architecture**, add after the data-model block:

```
**Image import** — `src/lib/vocabExtraction.ts` is the only file that talks to the AI provider (OpenRouter, model constant `MODEL`); `src/lib/words.ts` bulk-inserts `{word, translations[]}` entries; `ImportWords` screen drives pick → extract → review → save. Design: `docs/superpowers/specs/2026-09-15-image-vocab-import-design.md`.
```

In `README.md` under **Prerequisites**, add:

```
3. a `.env` file at the root (copy `.env.example`); `OPENROUTER_API_KEY` from https://openrouter.ai/keys is needed for "Add words from images"
```

- [ ] **Step 2: Commit and open the PR**

```bash
git add CLAUDE.md README.md
git commit -m "docs: image import setup and module map"
git push -u origin feat--import-words-from-images
gh pr create --title "feat: import words from images" --body "$(cat <<'EOF'
Adds "Add words from images": photograph or pick images of a vocabulary list, extract word/translation pairs with a vision model through OpenRouter, review/edit them, and save them to the playlist in bulk.

- New screen `ImportWords` (pick → extracting → review), reachable from playlist creation and from an existing playlist's word list
- `src/lib/vocabExtraction.ts`: one OpenRouter request per image, strict JSON schema, tolerant parsing; model is the `MODEL` constant
- `src/lib/words.ts`: three-request bulk insert with index-matched translation links
- New env var `OPENROUTER_API_KEY` (see `.env.example`)

Spec: docs/superpowers/specs/2026-09-15-image-vocab-import-design.md
Mockups: docs/design/import-words-from-images/

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

---

## Self-review against the spec

- **Entry points** (CreatePlaylist third button, UpdateWordList pill) → Task 5.
- **ImportWords three states, thumbnails with ×, disabled Extract, sequential extraction with progress, per-image failure toast, all-failed → back to Pick, zero entries → message, editable rows with `;` separator, `+ Add row`, `Add more images` keeps rows, `Save N words` counting valid rows, success toast + navigate** → Task 4.
- **Dependencies, plugin permissions, `OPENROUTER_API_KEY`, `.env.example`** → Task 1.
- **Extraction module: downscale to 1280/JPEG 0.8/base64, OpenRouter request with `json_schema`, prompt with language names, tolerant parse, normalisation, typed errors incl. `no_key`/`rate_limited`** → Task 2.
- **Bulk insert in three requests, index matching, best-effort cleanup** → Task 3.
- **Out of scope items** (server proxy, model in DB, duplicate detection, tests) — not planned, as specified.
- Type consistency: `ExtractedEntry`, `VocabExtractionError.kind`, `extractVocabFromImage(image, language1, language2)`, `insertWordEntries(playlistId, language1, language2, entries)` are spelled identically in Tasks 2, 3 and 4.
