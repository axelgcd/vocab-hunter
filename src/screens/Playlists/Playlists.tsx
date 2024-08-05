import { useNavigation } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { Button, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const Playlists = (props: any) => {
  const navigation: any = useNavigation();

  return (
    <View className="flex flex-row justify-center items-center">
      <Text className="text-red-600 ">
        Open up playlist.js to start working on your app!
      </Text>
      <Button
        title="classrooms"
        onPress={() =>
          navigation.navigate("Classrooms", {
            screen: "Classrooms2",
            params: { name: "Classroom2 test" },
          })
        }
      />
    </View>
  );
};

export default Playlists;
