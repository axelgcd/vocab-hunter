import { useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";
import { useEffect, useRef, useState } from "react";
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
  const [code, setCode] = useState("");
  const getLanguageOptions = () => {
    return ISO6391.getAllCodes().map((code) => ({
      label: ISO6391.getName(code),
      value: code,
    }));
  };
  const options = getLanguageOptions();
  const [user, setUser] = useState<any>(null);

  const fetchUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUser(user);
  };

  const handleCreatePlaylist = async () => {
    if (playlistName === "" || language1 === "" || language2 === "") {
      return;
    }
    const code = await getNanoIdOfSix();
    setCode(code);

    const { error, data } = await supabase
      .from("playlist")
      .insert({
        name: playlistName,
        language1,
        language2,
        code,
        user_id: user.id,
      })
      .select("*");
    if (error) {
      console.error("error", error);
    }
    if (data) {
      return data[0].id;
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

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

        <View className="flex flex-col space-y-4">
          <Button
            text="Add words from images"
            big
            onPress={async () => {
              const playListId = await handleCreatePlaylist();
              navigation.navigate("ImportWords", {
                playlistName,
                language1,
                language2,
                code: code,
                playlistId: playListId,
              });
            }}
            disabled={
              playlistName === "" || language1 === "" || language2 === ""
            }
          />
          <Button
            text="Add words manually"
            big
            onPress={async () => {
              const playListId = await handleCreatePlaylist();
              navigation.navigate("AddWord", {
                playlistName,
                language1,
                language2,
                code: code,
                playlistId: playListId,
              });
            }}
            disabled={
              playlistName === "" || language1 === "" || language2 === ""
            }
          />
          <Button
            text="Create Empty"
            big
            secondary
            onPress={() => {
              handleCreatePlaylist();
              navigation.navigate("PlaylistList");
            }}
            disabled={
              playlistName === "" || language1 === "" || language2 === ""
            }
          />
        </View>
      </View>
    </WrapperContainer>
  );
};

export default CreatePlaylist;
