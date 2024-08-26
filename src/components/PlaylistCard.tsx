import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  BackHandler,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Clipboard from "expo-clipboard";
import { useToast } from "react-native-toast-notifications";

const PlaylistCard = (props: {
  name: string;
  wordNumber: number;
  code: string;
  language1: string;
  language2: string;
  playlistId: string;
  playlistName: string;
  followed: boolean;
  handleUnfollow?: () => void;
  handleNavigate: () => void;
}) => {
  const toast = useToast();
  const navigation: any = useNavigation();
  return (
    <View className="flex flex-row justify-between items-center border rounded-2xl border-borderPrimary px-4 mb-4 h-24">
      <Pressable
        className="flex flex-col items-center"
        onPress={props.handleNavigate}
      >
        <Text className="font-semibold mb-2 text-center">{props.name}</Text>
        <View className="flex flex-row space-x-4">
          <Text className="text-sm">
            {props.wordNumber} {props.wordNumber > 1 ? "words" : "word"}
          </Text>
          <Text className="text-sm">{props.code}</Text>
        </View>
      </Pressable>
      <View className="flex flex-row space-x-3">
        {props.followed ? (
          <TouchableOpacity onPress={props.handleUnfollow}>
            <Ionicons name="trash" color={"#047857"} size={28} />
          </TouchableOpacity>
        ) : (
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
        )}

        <TouchableOpacity
          onPress={() => {
            Clipboard.setStringAsync(props.code);
            toast.show("Code copied to clipboard", {
              type: "success",
              placement: "top",
            });
          }}
        >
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
