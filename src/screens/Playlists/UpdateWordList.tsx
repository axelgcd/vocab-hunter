import { useIsFocused, useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";
import { useEffect, useState } from "react";
import {
  Text,
  View,
  ScrollView,
  Pressable,
  TouchableOpacity,
} from "react-native";
import { supabase } from "../../lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import Checkbox from "expo-checkbox";
import { capitalizeFirstLetter } from "../../lib/helpers";

const UpdateWordList = (props: any) => {
  const navigation: any = useNavigation();
  const [playlistName, setPlaylistName] = useState(
    props.route.params.playlistName
  );
  const playlistCode = props.route.params.code;
  const playlistId = props.route.params.playlistId;
  const language1 = props.route.params.language1;
  const language2 = props.route.params.language2;
  const isOwner = props.route.params.isOwner;
  const [wordList, setWordList] = useState([]);
  const [selectedWords, setSelectedWords] = useState([]);
  const isFocused = useIsFocused();

  const fetchWordList = async () => {
    const { data, error } = await supabase
      .from("word")
      .select(
        "*, translation!translation_word1_fkey(word!translation_word2_fkey(*))"
      )
      .eq("playlist_id", playlistId)
      .eq("language", language1)
      .order("created_at", { ascending: true });
    if (error) {
      console.error("error", error);
    }
    if (data) {
      setWordList(data);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchWordList();
    }
  }, [isFocused]);

  const handleDeleteWords = async () => {
    const { data, error } = await supabase
      .from("word")
      .delete()
      .in("id", selectedWords);
    if (error) {
      console.error("error", error);
    } else {
      fetchWordList();
      setSelectedWords([]);
    }
  };

  const handleItemPress = (wordId: string) => {
    if (selectedWords.includes(wordId)) {
      setSelectedWords(selectedWords.filter((id) => id !== wordId));
    } else {
      setSelectedWords([...selectedWords, wordId]);
    }
  };

  return (
    <WrapperContainer title={playlistName} secondTitle={playlistCode} goBack>
      <ScrollView
        className="flex flex-col h-full"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex flex-col justify-between min-h-screen pb-36">
          <View>
            <View className="flex flex-row justify-end mb-4 mt-4">
              {isOwner && (
                <Pressable
                  onPress={() => {
                    handleDeleteWords();
                  }}
                  disabled={selectedWords.length === 0}
                  className={selectedWords.length === 0 ? "opacity-50" : ""}
                >
                  <Ionicons name="trash-outline" color={"#B91C1C"} size={25} />
                </Pressable>
              )}
            </View>
            <View className="flex flex-row mb-10 items-center space-x-4">
              <Text>Word number: {wordList.length} </Text>
              <TouchableOpacity
                className="bg-primary py-1 px-2 rounded-full"
                onPress={() => {
                  navigation.navigate("AddWord", {
                    playlistName,
                    language1,
                    language2,
                    code: playlistCode,
                    playlistId: playlistId,
                  });
                }}
              >
                <Text className="text-xs text-white">Add</Text>
              </TouchableOpacity>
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
            </View>
            {wordList.map((word: any, index) => {
              return (
                <Pressable
                  key={index}
                  className="flex flex-row justify-between border-b border-b-borderPrimary pt-2 pl-2 mb-2 w-full"
                  onPress={() => {
                    handleItemPress(word.id);
                  }}
                >
                  <View
                    key={index}
                    className="flex flex-col items-start space-y-2 w-2/3 mb-2"
                  >
                    <Text>{capitalizeFirstLetter(word.word)}</Text>
                    <View className="flex flex-row w-full flex-wrap">
                      {word.translation.map(
                        (translation: any, count: number) => {
                          return (
                            <Text key={translation.word.word}>
                              {capitalizeFirstLetter(translation.word.word)}
                              {count < word.translation.length - 1 ? ", " : ""}
                            </Text>
                          );
                        }
                      )}
                    </View>
                  </View>
                  {isOwner && (
                    <View className="flex flex-row items-center">
                      <Pressable
                        onPress={() => {
                          navigation.navigate("AddWord", {
                            playlistName,
                            language1,
                            language2,
                            code: playlistCode,
                            playlistId: playlistId,
                            wordId: word.id,
                          });
                        }}
                      >
                        <Ionicons name="pencil" color={"#047857"} size={25} />
                      </Pressable>

                      <Checkbox
                        value={selectedWords.includes(word.id)}
                        color="#047857"
                        onValueChange={() => handleItemPress(word.id)}
                        style={{ margin: 8 }}
                      />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </WrapperContainer>
  );
};

export default UpdateWordList;
