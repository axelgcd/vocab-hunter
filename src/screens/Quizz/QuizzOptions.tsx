import { useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";
import { useState } from "react";
import { TextInput, Text, View, ScrollView, Pressable } from "react-native";
import ISO6391 from "iso-639-1";
import Button from "../../components/Button";
import { supabase } from "../../lib/supabase";
import RNPickerSelect from "react-native-picker-select";

const QuizzOptions = (props: any) => {
  const navigation: any = useNavigation();
  const playlistName = props.route.params.playlistName;
  const language1 = props.route.params.language1;
  const language2 = props.route.params.language2;
  const playListCode = props.route.params.code;
  const playlistId = props.route.params.playlistId;
  const [languageToFind, setLanguageToFind] = useState("");
  const [quizzDuration, setQuizzDuration] = useState(0);
  const [isShuffled, setIsShuffled] = useState(false);

  const languagesOptions = [
    { label: ISO6391.getName(language1), value: language1 },
    { label: ISO6391.getName(language2), value: language2 },
    { label: "Both", value: "both" },
  ];

  const quizzDurationOptions = [
    { label: "Half Playlist", value: "half" },
    { label: "Full Playlist", value: "full" },
    { label: "Infinite", value: "Infinite" },
  ];

  return (
    <WrapperContainer title={playlistName} secondTitle={playListCode} goBack>
      <ScrollView
        className="flex flex-col h-full"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex flex-col justify-evenly min-h-screen">
          <View>
            <Text>Shown words in</Text>
            <View className="border border-borderPrimary rounded-lg py-1 px-2 mb-8">
              <RNPickerSelect
                onValueChange={(value) => setLanguageToFind(value)}
                items={languagesOptions}
                useNativeAndroidPickerStyle={false}
                style={{
                  inputAndroid: { color: "black" },
                  inputIOS: { color: "black" },
                }}
              />
            </View>

            <Text>Quizz duration</Text>
            <View className="border border-borderPrimary rounded-lg py-1 px-2 mb-8">
              <RNPickerSelect
                onValueChange={(value) => setQuizzDuration(value)}
                items={quizzDurationOptions}
                useNativeAndroidPickerStyle={false}
                style={{
                  inputAndroid: { color: "black" },
                  inputIOS: { color: "black" },
                }}
              />
            </View>
            <Text>Shuffle playlist ?</Text>
            <View className="flex flex-row justify-start items-center gap-4 mt-0.5">
              <Pressable
                onPress={() => setIsShuffled(true)}
                className={`${
                  isShuffled ? "bg-primary" : "bg-borderPrimary"
                } rounded-lg p-2`}
              >
                <Text className="text-white">Yes</Text>
              </Pressable>

              <Pressable
                onPress={() => setIsShuffled(false)}
                className={`${
                  isShuffled ? "bg-borderPrimary" : "bg-primary"
                } rounded-lg p-2`}
              >
                <Text className="text-white">No</Text>
              </Pressable>
            </View>
          </View>

          <Button
            text="Start"
            big
            onPress={() => {
              navigation.navigate("Quizz", {
                code: playListCode,
                language1: language1,
                languageToFind: languageToFind,
                quizzDuration: quizzDuration,
                playlistId: playlistId,
                playlistName: playlistName,
                isShuffled: isShuffled,
              });
            }}
            disabled={languageToFind === "" || quizzDuration === 0}
          />
        </View>
      </ScrollView>
    </WrapperContainer>
  );
};

export default QuizzOptions;
