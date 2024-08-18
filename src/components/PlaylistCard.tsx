import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const PlaylistCard = (props: {
  name: string;
  wordNumber: number;
  code: string;
  language1: string;
  language2: string;
  playlistId: string;
  playlistName: string;
}) => {
  const navigation: any = useNavigation();
  return (
    <View className="flex flex-row justify-between items-center border rounded-2xl border-borderPrimary px-4 mb-4 h-24">
      <View className="flex flex-col items-center">
        <Text className="font-semibold mb-2 text-center">{props.name}</Text>
        <View className="flex flex-row space-x-4">
          <Text className="text-sm">
            {props.wordNumber} {props.wordNumber > 1 ? "words" : "word"}
          </Text>
          <Text className="text-sm">{props.code}</Text>
        </View>
      </View>
      <View className="flex flex-row space-x-3">
        <TouchableOpacity
          onPress={() => {
            navigation.navigate("UpdatePlaylist", {
              name: props.name,
              code: props.code,
              language1: props.language1,
              language2: props.language2,
              playlistId: props.playlistId,
              playlistName: props.playlistName,
            });
          }}
        >
          <Ionicons name="pencil" color={"#047857"} size={28} />
        </TouchableOpacity>
        <TouchableOpacity>
          <Ionicons name="share-social" color={"#047857"} size={28} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            navigation.navigate("QuizzOptions", {
              name: props.name,
              code: props.code,
              language1: props.language1,
              language2: props.language2,
              playlistId: props.playlistId,
              playlistName: props.playlistName,
            });
          }}
          disabled={props.wordNumber === 0}
          className={props.wordNumber === 0 ? "opacity-50" : ""}
        >
          <Ionicons name="play" color={"#047857"} size={28} />
        </TouchableOpacity>
      </View>
    </View>
  );
};
export default PlaylistCard;
