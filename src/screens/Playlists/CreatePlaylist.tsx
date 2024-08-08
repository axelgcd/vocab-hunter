import { useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";
import { useState } from "react";
import { TextInput, Text, View } from "react-native";
import ISO6391 from "iso-639-1";
import RNPickerSelect from "react-native-picker-select";
import Button from "../../components/Button";
import { supabase } from "../../lib/supabase";
import { getNanoIdOfSix } from "../../lib/helpers";

const CreatePlaylist = (props: any) => {
  const navigation: any = useNavigation();
  const [playlistName, setPlaylistName] = useState("");
  const [language1, setLanguage1] = useState("");
  const [language2, setLanguage2] = useState("");

  const getLanguageOptions = () => {
    return ISO6391.getAllCodes().map((code) => ({
      label: ISO6391.getName(code),
      value: code,
    }));
  };
  const options = getLanguageOptions();

  const handleCreatePlaylist = async () => {
    console.log("create playlist");
    const code = await getNanoIdOfSix();
    console.log("code", code);
    const { error, data } = await supabase
      .from("playlists")
      .insert({ name: playlistName, language1, language2, code });
    if (error) {
      console.error("error", error);
    }
    console.log("data", data);
  };

  return (
    <WrapperContainer title={"New Playlist"} goBack>
      <View className="flex flex-col justify-evenly h-full">
        <View>
          <Text>Playlist name</Text>
          <TextInput
            className="border border-borderPrimary rounded-lg py-1 px-2 mb-8"
            value={playlistName}
            onChange={(e) => setPlaylistName(e.nativeEvent.text)}
          />
          <Text>Language 1</Text>
          <View className="border border-borderPrimary rounded-lg py-1 px-2 mb-8">
            <RNPickerSelect
              onValueChange={(value) => setLanguage1(value)}
              items={options}
              useNativeAndroidPickerStyle={false}
              style={{
                inputAndroid: { color: "black" },
                inputIOS: { color: "black" },
              }}
            />
          </View>

          <Text>Language 2</Text>
          <View className="border border-borderPrimary rounded-lg py-1 px-2 mb-8">
            <RNPickerSelect
              onValueChange={(value) => setLanguage2(value)}
              items={options}
              useNativeAndroidPickerStyle={false}
              style={{
                inputAndroid: { color: "black" },
                inputIOS: { color: "black" },
              }}
            />
          </View>
        </View>

        <View className="flex flex-row justify-around">
          <Button
            text="Create Empty"
            secondary
            onPress={() => {
              handleCreatePlaylist();
            }}
          />
          <Button
            text="Add words"
            onPress={() => {
              console.log("add words");
            }}
          />
        </View>
      </View>
    </WrapperContainer>
  );
};

export default CreatePlaylist;
