import { useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";
import { useState } from "react";
import { TextInput, Text, View, ScrollView, Pressable } from "react-native";
import ISO6391 from "iso-639-1";
import Button from "../../components/Button";
import { supabase } from "../../lib/supabase";

const AddWord = (props: any) => {
  const navigation: any = useNavigation();
  const playListName = props.route.params?.playlistName;
  const language1 = props.route.params?.language1;
  const language2 = props.route.params?.language2;
  const playListCode = props.route.params?.code;
  const playlistId = props.route.params?.playlistId;
  const [word1, setWord1] = useState("");
  const [translations, setTranslations] = useState([""]);

  const createTrads = async (words: any) => {
    const word1 = words[0];
    const translations = words.slice(1);
    for (let i = 0; i < translations.length; i++) {
      const { error, data } = await supabase
        .from("translation")
        .insert([{ word1: word1.id, word2: translations[i].id }]);
      if (error) {
        console.error("error", error);
      }
    }
  };

  const handleSaveWords = async () => {
    const words = [
      { word: word1.trim(), playlist_id: playlistId, language: language1 },
    ] as any[];
    translations.forEach((translation) => {
      words.push({
        word: translation.trim(),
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

          <View className="flex flex-row justify-around mb-8">
            <Button
              text="Add and finish"
              secondary
              onPress={() => {
                handleSaveWords();
                navigation.navigate("PlaylistList");
              }}
            />
            <Button
              text="Add other words"
              onPress={() => {
                handleSaveWords();
                resetInputs();
              }}
            />
          </View>
        </View>
      </ScrollView>
    </WrapperContainer>
  );
};

export default AddWord;
