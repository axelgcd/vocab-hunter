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
  const { error: linkError } = await supabase
    .from("translation")
    .insert(links);
  if (linkError) {
    await supabase.from("word").delete().in("id", insertedIds);
    throw linkError;
  }
};
