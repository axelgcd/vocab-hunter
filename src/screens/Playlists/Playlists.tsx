import { useIsFocused, useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";

import { useEffect, useRef, useState } from "react";
import SearchBar from "../../components/SearchBar";
import PlaylistCard from "../../components/PlaylistCard";
import { ScrollView, View } from "react-native";
import AddCard from "../../components/AddCard";
import { supabase } from "../../lib/supabase";

const Playlists = (props: any) => {
  const navigation: any = useNavigation();
  const isFocused = useIsFocused();
  const playListFollowedRef = useRef<any>([]);
  const [wordCount, setWordCount] = useState(0);
  const [search, setSearch] = useState("");
  const [playlists, setPlaylists] = useState([]);
  const [user, setUser] = useState<any>(null);
  const fetchUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUser(user);
  };

  const fetchFollowedPlaylists = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("user_playlist_follow_join")
      .select("playlist(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("error", error);
    }
    if (data && data.length > 0) {
      const playlists = data.map((item: any) => item.playlist);
      const filteredPlaylists = playlists.filter(
        (playlist: any) =>
          playlist.name.includes(search) || playlist.code.includes(search)
      );
      if (filteredPlaylists.length === 0) return [];
      for (let i = 0; i < data.length; i++) {
        filteredPlaylists[i].word_number = await getWordCount(
          filteredPlaylists[i]
        );
        playListFollowedRef.current.push(filteredPlaylists[i].id);
      }
      return filteredPlaylists;
    } else {
      return [];
    }
  };

  const handleUnfollow = async (playlistId: string) => {
    const { error } = await supabase
      .from("user_playlist_follow_join")
      .delete()
      .eq("playlist_id", playlistId)
      .eq("user_id", user.id);
    if (error) {
      console.error("error", error);
    }
    fetchPlaylists();
  };

  const fetchPlaylists = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("playlist")
      .select("*")
      .eq("user_id", user.id)
      .like("name", `%${search}%`)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("error", error);
    }
    let createdPlaylists = [];
    if (data && data.length > 0) {
      for (let i = 0; i < data.length; i++) {
        data[i].word_number = await getWordCount(data[i]);
      }
      createdPlaylists = data;
    }
    const followedPlaylists = await fetchFollowedPlaylists();
    const allPlaylists = [...createdPlaylists, ...followedPlaylists];
    setPlaylists(allPlaylists.sort((a, b) => b.created_at - a.created_at));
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
    if (!data) return 0;
    return data?.length;
  };

  const handleCardNavigation = (playlist: any) => {
    navigation.navigate("UpdateWordList", {
      playlistName: playlist.name,
      code: playlist.code,
      playlistId: playlist.id,
      language1: playlist.language1,
      language2: playlist.language2,
      isOwner: !playListFollowedRef.current.includes(playlist.id),
    });
  };

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    console.log("search", search);
    if (isFocused) {
      fetchPlaylists();
    }
  }, [isFocused, user, search]);

  return (
    <WrapperContainer title={"My Playlists"}>
      <SearchBar search={search} setSearch={setSearch} />
      <ScrollView className="mt-2 pt-2 " showsVerticalScrollIndicator={false}>
        {playlists.map((playlist: any) => {
          const followed = playListFollowedRef.current.includes(playlist.id);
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
              followed={followed}
              handleUnfollow={() => handleUnfollow(playlist.id)}
              handleNavigate={() => handleCardNavigation(playlist)}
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
