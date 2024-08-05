import { Text, View, SafeAreaView } from "react-native";

const Header = (props: { title: string; secondTitle: string | null }) => {
  return (
    <View className="relative flex flex-row w-full justify-center items-center border">
      <Text className="text-xl">{props.title}</Text>
      {props.secondTitle && (
        <Text className="text-lg">{props.secondTitle}</Text>
      )}
      <View className="absolute top-0 right-4 rounded-full border w-8 h-8 flex flex-row justify-center items-center">
        <Text className="text-lg">A</Text>
      </View>
    </View>
  );
};
export default Header;
