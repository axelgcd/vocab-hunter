import { useIsFocused, useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";

import { useEffect, useState } from "react";
import SearchBar from "../../components/SearchBar";
import PlaylistCard from "../../components/PlaylistCard";
import { ScrollView, View } from "react-native";
import AddCard from "../../components/AddCard";
import { supabase } from "../../lib/supabase";

const Playlists = (props: any) => {
  const navigation: any = useNavigation();
  const isFocused = useIsFocused();
  const [wordCount, setWordCount] = useState(0);
  const [search, setSearch] = useState("");
  const [playlists, setPlaylists] = useState([]);

  const fetchPlaylists = async () => {
    const { data, error } = await supabase.from("playlist").select("*");
    if (error) {
      console.error("error", error);
    }
    if (data) {
      for (let i = 0; i < data.length; i++) {
        data[i].word_number = await getWordCount(data[i]);
      }
      setPlaylists(data);
    }
  };

  const getWordCount = async (playlist: any) => {
    const { data, error } = await supabase
      .from("word")
      .select("id")
      .eq("playlist_id", playlist.id)
      .eq("language", playlist.language1);
    if (error) {
      console.error("error", error);
    }
    return data.length;
  };

  useEffect(() => {
    if (isFocused) {
      fetchPlaylists();
    }
  }, [isFocused]);

  return (
    <WrapperContainer title={"My Playlists"}>
      <SearchBar search={search} setSearch={setSearch} />
      <ScrollView className="mt-2 pt-2 " showsVerticalScrollIndicator={false}>
        {playlists.map((playlist: any) => {
          return (
            <PlaylistCard
              key={playlist.id}
              name={playlist.name}
              wordNumber={playlist.word_number}
              playlistName={playlist.name}
              code={playlist.code}
              language1={playlist.language1}
              language2={playlist.language2}
              playlistId={playlist.id}
            />
          );
        })}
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
