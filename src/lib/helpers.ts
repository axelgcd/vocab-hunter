import { supabase } from "./supabase";
import "react-native-get-random-values";
const { customAlphabet } = require("nanoid");

export const getNanoIdOfSix = async () => {
  let tries = 0;
  let nanoid = customAlphabet("0A1B2C3D4E5F6G7H8I9J", 10)(6);
  console.log("nanoid", nanoid);
  let isIdUnique = false;
  console;
  while (!isIdUnique && tries < 5) {
    const { data, error } = await supabase
      .from("playlists")
      .select("code")
      .eq("code", nanoid);
    console.log("data", data, error);
    if (error) {
      console.error("error", error);
      return null;
    } else {
      if (data.length === 0) {
        isIdUnique = true;
      } else {
        tries++;
        nanoid = customAlphabet("0A1B2C3D4E5F6G7H8I9J", 10)(6);
      }
    }
  }
  if (tries === 5) {
    nanoid = null;
  }
  return nanoid;
};
