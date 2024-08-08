import { Text, TouchableOpacity } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";

const Button = (props: {
  text: string;
  onPress: () => void;
  big?: boolean;
  secondary?: boolean;
}) => {
  return (
    <TouchableOpacity
      className={`rounded-full w-36 py-3 flex flex-row items-center justify-center ${props.secondary ? "bg-secondary" : "bg-primary"}`}
      onPress={props.onPress}
    >
      <Text className="text-white">{props.text}</Text>
    </TouchableOpacity>
  );
};
export default Button;
