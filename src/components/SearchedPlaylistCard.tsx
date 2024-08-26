import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const SearchedPlaylistCard = (props: {
  name: string;
  wordNumber: number;
  code: string;
  language1: string;
  language2: string;
  playlistId: string;
  onCopy: () => void;
  onFollow: () => void;
}) => {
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
      <View className="flex flex-row space-x-4">
        <TouchableOpacity
          onPress={() => {
            props.onCopy();
          }}
        >
          <Text className="text-primary font-semibold">Copy</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            props.onFollow();
          }}
        >
          <Text className="text-primary font-medium">Follow</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
export default SearchedPlaylistCard;
