import { Text, View, SafeAreaView, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const Header = (props: {
  title: string;
  secondTitle?: string;
  goBack?: boolean;
}) => {
  const navigation = useNavigation();
  const goBack = props.goBack || false;
  return (
    <View className="relative flex flex-row w-full justify-between items-center bg-white py-4 px-4">
      <View className="w-8">
        {goBack && (
          <Pressable
            onPress={() => {
              navigation.goBack();
            }}
          >
            <Ionicons name="chevron-back" color={"000"} size={30} />
          </Pressable>
        )}
      </View>
      <Text className="text-xl">{props.title}</Text>
      {props.secondTitle && (
        <Text className="text-lg">{props.secondTitle}</Text>
      )}
      <View className="w-8">
        <View className="rounded-full border w-8 h-8 flex flex-row justify-center items-center">
          <Text className="text-lg">A</Text>
        </View>
      </View>
    </View>
  );
};
export default Header;
