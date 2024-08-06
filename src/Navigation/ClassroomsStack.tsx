import { createStackNavigator } from "@react-navigation/stack";
import ClassroomList from "../screens/Classrooms/ClassroomList";
import ClassroomList2 from "../screens/Classrooms/ClassroomList2";
import Header from "../components/Header";
const Stack = createStackNavigator();

function ClassroomsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Classrooms1" component={ClassroomList} />
      <Stack.Screen name="Classrooms2" component={ClassroomList2} />
    </Stack.Navigator>
  );
}
export default ClassroomsStack;
