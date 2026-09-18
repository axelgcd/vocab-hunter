import { Text, TouchableOpacity, StyleProp, ViewStyle } from "react-native";

const Button = (props: {
  text: string;
  onPress: () => void;
  big?: boolean;
  secondary?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) => {
  return (
    <TouchableOpacity
      className={`rounded-full w-36 py-3 flex flex-row items-center justify-center ${props.secondary ? "bg-secondary" : "bg-primary"} ${props.big ? "w-full" : ""} ${props.disabled ? "opacity-50" : ""}`}
      style={props.style}
      onPress={props.onPress}
      disabled={props.disabled}
    >
      <Text className="text-white">{props.text}</Text>
    </TouchableOpacity>
  );
};
export default Button;
