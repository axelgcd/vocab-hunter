import { supabase } from "./supabase";
import "react-native-get-random-values";
const { customAlphabet } = require("nanoid");

export const getNanoIdOfSix = async () => {
  let tries = 0;
  let nanoid = customAlphabet("0A1B2C3D4E5F6G7H8I9J", 10)(6);
  let isIdUnique = false;
  while (!isIdUnique && tries < 5) {
    const { data, error } = await supabase
      .from("playlist")
      .select("code")
      .eq("code", nanoid);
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

export const capitalizeFirstLetter = (string: string) => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};
