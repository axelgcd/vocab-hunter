import { useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";
import { useState } from "react";
import { TextInput, Text, View, ScrollView, Pressable } from "react-native";
import ISO6391 from "iso-639-1";
import Button from "../../components/Button";
import { supabase } from "../../lib/supabase";
import RNPickerSelect from "react-native-picker-select";
import { Ionicons } from "@expo/vector-icons";
import { useToast } from "react-native-toast-notifications";

const UpdatePlaylist = (props: any) => {
  const navigation: any = useNavigation();
  const [playlistName, setPlaylistName] = useState(
    props.route.params.playlistName,
  );
  const [language1, setLanguage1] = useState(props.route.params.language1);
  const [language2, setLanguage2] = useState(props.route.params.language2);
  const playListCode = props.route.params.code;
  const playlistId = props.route.params.playlistId;

  const getLanguageOptions = () => {
    return ISO6391.getAllCodes().map((code) => ({
      label: ISO6391.getName(code),
      value: code,
    }));
  };
  const toast = useToast();

  const options = getLanguageOptions();

  const updatePlaylist = async () => {
    const { error, data } = await supabase
      .from("playlist")
      .update({ name: playlistName, language1, language2 })
      .eq("id", playlistId);
    if (error) {
      console.error("error", error);
    } else {
      toast.show("Playlist updated successfully", {
        placement: "top",
        type: "success",
        style: { opacity: 100 },
      });
    }
  };

  const deletePlaylist = async () => {
    const { error, data } = await supabase
      .from("playlist")
      .delete()
      .eq("id", playlistId);
    if (error) {
      console.error("error", error);
    }
    navigation.navigate("PlaylistList");
  };

  return (
    <WrapperContainer title={playlistName} secondTitle={playListCode} goBack>
      <ScrollView
        className="flex flex-col h-full"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex flex-col justify-between min-h-screen pb-36">
          <View>
            <View className="flex flex-row justify-end mb-10 mt-4">
              <Pressable onPress={() => deletePlaylist()}>
                <Ionicons name="trash-outline" color={"#B91C1C"} size={25} />
              </Pressable>
            </View>

            <Text>Playlist name</Text>
            <TextInput
              className="border border-borderPrimary rounded-lg py-3.5 px-2 mb-8"
              value={playlistName}
              onChange={(e) => setPlaylistName(e.nativeEvent.text)}
            />
            <Text>Language 1</Text>
            <View className="border border-borderPrimary rounded-lg py-1 px-2 mb-8">
              <RNPickerSelect
                value={language1}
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
                value={language2}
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

          <View className="flex flex-row justify-around mb-8">
            <Button
              text="Update word list"
              secondary
              onPress={() => {
                navigation.navigate("UpdateWordList", {
                  playlistName,
                  code: playListCode,
                  playlistId,
                  language1,
                  language2,
                  isOwner: true,
                });
              }}
            />
            <Button
              text="Save"
              onPress={() => {
                updatePlaylist();
              }}
            />
          </View>
        </View>
      </ScrollView>
    </WrapperContainer>
  );
};

export default UpdatePlaylist;
