import { useNavigation } from "@react-navigation/native";
import { Button, Text, View } from "react-native";

const ClassroomList = ({ route }: any) => {
  const navigation: any = useNavigation();
  console.log("navigation", route.params);
  return (
    <View className="flex flex-row justify-center items-center">
      <Text className="text-red-600 ">
        Open up classroom.js to start working on your app!
      </Text>
      <Button
        title="playlist"
        onPress={() => navigation.navigate("Playlists")}
      />
    </View>
  );
};

export default ClassroomList;
