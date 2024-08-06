import { useNavigation } from "@react-navigation/native";
import { Button, Text, View } from "react-native";
import Header from "../../components/Header";
import WrapperContainer from "../../components/WrapperContainer";

const Playlists = (props: any) => {
  const navigation: any = useNavigation();

  return (
    <WrapperContainer title={"My Playlists"}>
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
    </WrapperContainer>
  );
};

export default Playlists;
