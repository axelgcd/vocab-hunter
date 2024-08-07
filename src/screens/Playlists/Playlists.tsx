import { useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";

import { useState } from "react";
import SearchBar from "../../components/SearchBar";
import PlaylistCard from "../../components/PlaylistCard";
import { ScrollView } from "react-native";
import AddCard from "../../components/AddCard";

const Playlists = (props: any) => {
  const navigation: any = useNavigation();
  const [search, setSearch] = useState("");
  return (
    <WrapperContainer title={"My Playlists"}>
      <SearchBar search={search} setSearch={setSearch} />
      <ScrollView className="mt-2 pt-2 " showsVerticalScrollIndicator={false}>
        <PlaylistCard
          name={"TTKM conversation 1"}
          wordNumber={15}
          code="12ABCD"
        />
        <PlaylistCard
          name={"TTKM conversation 1"}
          wordNumber={15}
          code="12ABCD"
        />
        <PlaylistCard
          name={"TTKM conversation 1"}
          wordNumber={15}
          code="12ABCD"
        />
        <PlaylistCard
          name={"TTKM conversation 1"}
          wordNumber={15}
          code="12ABCD"
        />
        <PlaylistCard
          name={"TTKM conversation 1"}
          wordNumber={15}
          code="12ABCD"
        />
        <PlaylistCard
          name={"TTKM conversation 1"}
          wordNumber={15}
          code="12ABCD"
        />
        <AddCard
          text={"Create new playlist"}
          redirectTo={() => {
            console.log("Redirecting to create new playlist");
          }}
        />
      </ScrollView>
    </WrapperContainer>
  );
};

export default Playlists;
