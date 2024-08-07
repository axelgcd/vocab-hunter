import { View, TextInput, Text, TouchableOpacity } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";

const AddCard = (props: { text: string; redirectTo: () => void }) => {
  return (
    <TouchableOpacity
      className="flex flex-row justify-center space-x-4 items-center rounded-2xl bg-primary px-4 h-24 mb-4"
      onPress={props.redirectTo}
    >
      <Text className="text-white font-medium">{props.text}</Text>
      <FontAwesome6 name="circle-plus" color={"#fff"} size={28} />
    </TouchableOpacity>
  );
};
export default AddCard;
