import { useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";
import { useEffect, useRef, useState } from "react";
import { TextInput, Text, View } from "react-native";
import { supabase } from "../../lib/supabase";
import SearchedPlaylistCard from "../../components/SearchedPlaylistCard";
import { useToast } from "react-native-toast-notifications";
import { getNanoIdOfSix } from "../../lib/helpers";

const FindPlaylist = (props: any) => {
  const [playlistCode, setPlaylistCode] = useState("");
  const [foundPlaylist, setFoundPlaylist] = useState<any>(null);
  const playlistCodeRef = useRef<string>("");
  const [user, setUser] = useState<any>(null);
  const toast = useToast();

  const fetchUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUser(user);
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleChange = async (text: string) => {
    setPlaylistCode(text);
    playlistCodeRef.current = text;
    if (playlistCodeRef.current.length !== 6) {
      return;
    }
    const { data, error } = await supabase
      .from("playlist")
      .select("*")
      .eq("code", playlistCodeRef.current);
    if (error) {
      console.error("error", error);
    }
    if (data && data.length > 0) {
      data[0].word_number = await getWordCount(data[0]);
      setFoundPlaylist(data[0]);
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

  const insertNewWords = async (playlistId: string, word: any) => {
    const { error, data } = await supabase.from("word").insert({
      playlist_id: playlistId,
      word: word.word,
      language: word.language,
    });
    if (error) {
      console.error("error", error);
    }
  };

  const handleCopyWords = async (playlistId: string) => {
    const { data, error } = await supabase
      .from("word")
      .select("*")
      .eq("playlist_id", foundPlaylist.id);
    if (error) {
      console.error("error", error);
    }
    if (data && data.length > 0) {
      for (let i = 0; i < data.length; i++) {
        const word = data[i] as any;
        insertNewWords(playlistId, word);
      }
    }
  };

  const handleCopy = async () => {
    const code = await getNanoIdOfSix();

    const { error, data } = await supabase
      .from("playlist")
      .insert({
        name: foundPlaylist.name,
        language1: foundPlaylist.language1,
        language2: foundPlaylist.language2,
        code: code,
        user_id: user.id,
      })
      .select("*");
    if (error) {
      console.error("error", error);
      toast.show("Something went wrong", {
        placement: "top",
        type: "danger",
        style: { opacity: 100 },
      });
    } else if (data) {
      handleCopyWords(data[0].id);
      toast.show("Playlist added successfully", {
        placement: "top",
        type: "success",
        style: { opacity: 100 },
      });
    }
  };

  const handleFollow = async () => {
    const { error, data } = await supabase
      .from("user_playlist_follow_join")
      .insert({
        playlist_id: foundPlaylist.id,
        user_id: user.id,
      })
      .select("*");
    if (error) {
      console.error("error", error);
      toast.show("Something went wrong", {
        placement: "top",
        type: "danger",
        style: { opacity: 100 },
      });
    } else if (data) {
      toast.show("Playlist followed successfully", {
        placement: "top",
        type: "success",
        style: { opacity: 100 },
      });
    }
  };

  return (
    <WrapperContainer title={"Find Playlist"} goBack>
      <View className="flex h-full pt-20">
        <View>
          <Text>Playlist code {"(6 character)"}</Text>
          <TextInput
            className="border border-borderPrimary rounded-lg py-1 px-2 mb-8"
            value={playlistCode}
            onChange={(e) => handleChange(e.nativeEvent.text)}
            maxLength={6}
            autoCapitalize="characters"
          />
          {foundPlaylist && (
            <>
              <SearchedPlaylistCard
                name={foundPlaylist.name}
                wordNumber={foundPlaylist.word_number}
                code={foundPlaylist.code}
                language1={foundPlaylist.language1}
                language2={foundPlaylist.language2}
                playlistId={foundPlaylist.id}
                onCopy={() => handleCopy()}
                onFollow={() => handleFollow()}
              />

              <Text className="text-center text-secondary px-4">
                Copy will create a new playlist that you can modify while follow
                will make you subscribe to the playlist and you will be able to
                see the author changes.
              </Text>
            </>
          )}
        </View>
      </View>
    </WrapperContainer>
  );
};

export default FindPlaylist;
