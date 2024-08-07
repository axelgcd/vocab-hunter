import { View, TextInput, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const PlaylistCard = (props: {
  name: string;
  wordNumber: number;
  code: string;
}) => {
  return (
    <View className="flex flex-row justify-between items-center border rounded-2xl border-borderPrimary px-4 mb-4 h-24">
      <View className="flex flex-col items-center">
        <Text className="font-semibold mb-2">{props.name}</Text>
        <View className="flex flex-row space-x-4 ">
          <Text className="text-sm">{props.wordNumber} words</Text>
          <Text className="text-sm">{props.code}</Text>
        </View>
      </View>
      <View className="flex flex-row space-x-3">
        <Ionicons name="pencil" color={"#047857"} size={28} />
        <Ionicons name="share-social" color={"#047857"} size={28} />
        <Ionicons name="play" color={"#047857"} size={28} />
      </View>
    </View>
  );
};
export default PlaylistCard;
