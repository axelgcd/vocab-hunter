import { useNavigation } from "@react-navigation/native";
import { Button, Text, View } from "react-native";
import Header from "../../components/Header";
import WrapperContainer from "../../components/WrapperContainer";

const ClassroomList = () => {
  const navigation: any = useNavigation();
  return (
    <>
      <WrapperContainer title="My Classrooms">
        <View className="flex flex-row justify-center items-center">
          <Text className="text-red-600 ">
            Open up classroom.js to start working on your app!
          </Text>
          <Button
            title="playlist"
            onPress={() => navigation.navigate("Playlists")}
          />
        </View>
      </WrapperContainer>
    </>
  );
};

export default ClassroomList;
