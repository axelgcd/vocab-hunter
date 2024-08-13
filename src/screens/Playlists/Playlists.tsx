import { useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";

import { useEffect, useState } from "react";
import SearchBar from "../../components/SearchBar";
import PlaylistCard from "../../components/PlaylistCard";
import { ScrollView } from "react-native";
import AddCard from "../../components/AddCard";
import { supabase } from "../../lib/supabase";

const Playlists = (props: any) => {
  const navigation: any = useNavigation();
  const [search, setSearch] = useState("");
  const [playlists, setPlaylists] = useState([]);

  const fetchPlaylists = async () => {
    const { data, error } = await supabase.from("playlist").select("*");
    if (error) {
      console.error("error", error);
    }
    if (data) {
      setPlaylists(data);
    }
  };

  useEffect(() => {
    fetchPlaylists();
  }, []);

  return (
    <WrapperContainer title={"My Playlists"}>
      <SearchBar search={search} setSearch={setSearch} />
      <ScrollView className="mt-2 pt-2 " showsVerticalScrollIndicator={false}>
        <PlaylistCard
          name={"TTKM conversation 1"}
          wordNumber={15}
          code="12ABCD"
        />
        <AddCard
          text={"Create new playlist"}
          redirectTo={() => {
            navigation.navigate("CreatePlaylist");
          }}
        />
      </ScrollView>
    </WrapperContainer>
  );
};

export default Playlists;
