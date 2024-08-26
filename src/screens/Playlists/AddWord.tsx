import { useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";
import { useEffect, useState } from "react";
import { TextInput, Text, View, ScrollView, Pressable } from "react-native";
import ISO6391 from "iso-639-1";
import Button from "../../components/Button";
import { supabase } from "../../lib/supabase";
import { useToast } from "react-native-toast-notifications";
import { capitalizeFirstLetter } from "../../lib/helpers";

const AddWord = (props: any) => {
  const navigation: any = useNavigation();
  const playListName = props.route.params.playlistName;
  const language1 = props.route.params.language1;
  const language2 = props.route.params.language2;
  const playListCode = props.route.params.code;
  const playlistId = props.route.params.playlistId;
  const wordToUpdateId = props.route.params.wordId;
  const [translationsIds, setTranslationsIds] = useState([]);
  const [word1, setWord1] = useState("");
  const [translations, setTranslations] = useState([""]);
  const toast = useToast();

  const createTrads = async (words: any) => {
    const word1 = words[0];
    const translations = words.slice(1);
    for (let i = 0; i < translations.length; i++) {
      const { error, data } = await supabase
        .from("translation")
        .insert([{ word1: word1.id, word2: translations[i].id }]);
      if (error) {
        console.error("error", error);
        toast.show("Something went wrong", {
          placement: "top",
          type: "danger",
          style: { opacity: 100 },
        });
      }
    }
  };

  useEffect(() => {
    if (wordToUpdateId) {
      const fetchWord = async () => {
        const { data, error } = await supabase
          .from("word")
          .select(
            "*, translation!translation_word1_fkey(word!translation_word2_fkey(*))"
          )
          .eq("id", wordToUpdateId);
        if (error) {
          console.error("error", error);
        }
        if (data) {
          setWord1(data[0].word);
          setTranslations(
            data[0].translation.map((t: any) => {
              return capitalizeFirstLetter(t.word.word);
            })
          );
          setTranslationsIds(data[0].translation.map((t: any) => t.word.id));
        }
      };
      fetchWord();
    }
  }, []);

  const handleUpdateWord = async () => {
    const words = [{ word: word1.trim(), id: wordToUpdateId }] as any[];
    translations.forEach((translation, index: number) => {
      words.push({
        word: translation.trim().toLowerCase(),
        id: translationsIds[index],
      });
    });
    let totalError = null;
    words.forEach(async (word) => {
      if (word.id !== undefined) {
        const { error, data } = await supabase
          .from("word")
          .update({ word: word.word })
          .eq("id", word.id);
        if (error) {
          totalError = error;
        }
      } else {
        const { error, data } = await supabase
          .from("word")
          .insert([
            { word: word.word, playlist_id: playlistId, language: language2 },
          ])
          .select("*");
        if (error) {
          totalError = error;
        }
        if (data) {
          createTrads([words[0], ...data]);
        }
      }
    });
    if (totalError) {
      console.error("error", totalError);
      toast.show("Something went wrong", {
        placement: "top",
        type: "danger",
        style: { opacity: 100 },
      });
      totalError = true;
    } else {
      toast.show("Word updated successfully", {
        placement: "top",
        type: "success",
        style: { opacity: 100 },
      });
    }
  };

  const handleSaveWords = async () => {
    const words = [
      {
        word: word1.trim().toLocaleLowerCase(),
        playlist_id: playlistId,
        language: language1,
      },
    ] as any[];
    translations.forEach((translation) => {
      words.push({
        word: translation.trim().toLowerCase(),
        playlist_id: playlistId,
        language: language2,
      });
    });
    const { error, data } = await supabase
      .from("word")
      .insert(words)
      .select("*");
    if (error) {
      console.error("error", error);
    }
    if (data) {
      createTrads(data);
      toast.show("Word saved successfully", {
        placement: "top",
        type: "success",
        style: { opacity: 100 },
      });
    }
  };

  const resetInputs = () => {
    setWord1("");
    setTranslations([""]);
  };

  return (
    <WrapperContainer title={playListName} secondTitle={playListCode} goBack>
      <ScrollView
        className="flex flex-col h-full"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex flex-col justify-evenly min-h-screen">
          <View>
            <Text>Word in {ISO6391.getName(language1)} </Text>
            <TextInput
              className="border border-borderPrimary rounded-lg py-1 px-2 mb-8"
              value={word1}
              onChange={(e) => setWord1(e.nativeEvent.text)}
            />
            {translations.map((translation, index) => (
              <View key={index}>
                <Text>Translation in {ISO6391.getName(language2)}</Text>
                <TextInput
                  className="border border-borderPrimary rounded-lg py-1 px-2 mb-8"
                  value={translation}
                  onChange={(e) => {
                    let newTranslations = [...translations];
                    newTranslations[index] = e.nativeEvent.text;
                    setTranslations(newTranslations);
                  }}
                />
              </View>
            ))}

            <Pressable
              onPress={() => {
                setTranslations([...translations, ""]);
              }}
              className="mb-8"
            >
              <Text className="font-medium">+ Add another translation</Text>
            </Pressable>
          </View>

          {wordToUpdateId ? (
            <View className="flex flex-row justify-around mb-8">
              <Button
                text="Update"
                big
                onPress={() => {
                  handleUpdateWord();
                  navigation.goBack();
                }}
                disabled={word1 === "" || translations[0] === ""}
              />
            </View>
          ) : (
            <View className="flex flex-row justify-around mb-8">
              <Button
                text="Add and finish"
                secondary
                onPress={() => {
                  handleSaveWords();
                  navigation.navigate("PlaylistList");
                }}
                disabled={word1 === "" || translations[0] === ""}
              />
              <Button
                text="Add other words"
                onPress={() => {
                  handleSaveWords();
                  resetInputs();
                }}
                disabled={word1 === "" || translations[0] === ""}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </WrapperContainer>
  );
};

export default AddWord;
