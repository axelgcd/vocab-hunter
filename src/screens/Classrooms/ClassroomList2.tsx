import { useNavigation } from "@react-navigation/native";
import { Button, Text, View } from "react-native";
import Header from "../../components/Header";
import WrapperContainer from "../../components/WrapperContainer";

const ClassroomList2 = ({
  route,
}: {
  route: { params?: { name?: string } };
}) => {
  const navigation: any = useNavigation();
  const name = route.params.name || "Classroom";
  return (
    <WrapperContainer title={name} goBack>
      <View className="flex flex-row justify-center items-center">
        <Text className="text-red-600 ">
          Open up classroom2.js to start working on your app!
        </Text>
        <Button
          title="playlist"
          onPress={() => navigation.navigate("Playlists")}
        />
      </View>
    </WrapperContainer>
  );
};

export default ClassroomList2;
