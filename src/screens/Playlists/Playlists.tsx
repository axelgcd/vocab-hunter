import { useNavigation } from "@react-navigation/native";
import { TextInput, View } from "react-native";
import WrapperContainer from "../../components/WrapperContainer";
import { Ionicons } from "@expo/vector-icons";

import { useState } from "react";

const Playlists = (props: any) => {
  const navigation: any = useNavigation();
  const [search, setSearch] = useState("");
  return (
    <WrapperContainer title={"My Playlists"}>
      <View className="flex flex-row justify-start items-center">
        <View className="border rounded-full w-36 px-2 flex flex-row justify-between items-center mt-10">
          <TextInput
            value={search}
            className="w-28"
            placeholder="Search"
            onChange={(e) => {
              setSearch(e.nativeEvent.text);
            }}
          />
          <Ionicons name="search" color={"#000"} size={18} />
        </View>
      </View>
    </WrapperContainer>
  );
};

export default Playlists;
