import * as ImageManipulator from "expo-image-manipulator";
import ISO6391 from "iso-639-1";
import { OPENROUTER_API_KEY } from "@env";

// Model is a code constant on purpose: it is feature-specific, and a future
// step is to read it from the DB so it can change without a release.
const MODEL = "nex-agi/nex-n2.5-pro:free";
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
    const translations = (
      Array.isArray(raw?.translations) ? raw.translations : []
    )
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
          json_schema: {
            name: "vocab_entries",
            strict: true,
            schema: RESPONSE_SCHEMA,
          },
        },
        messages: [
          { role: "system", content: buildSystemPrompt(language1, language2) },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Extract the vocabulary pairs from this image.",
              },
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
    throw new VocabExtractionError(
      "network",
      "No connection. Check your network and try again"
    );
  }

  if (response.status === 429) {
    throw new VocabExtractionError(
      "rate_limited",
      "Too many requests. Wait a minute and try again"
    );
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
