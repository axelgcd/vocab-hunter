import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Playlists from "../screens/Playlists/Playlists";
import { createStackNavigator } from "@react-navigation/stack";
import MyTabs from "./TabNavigator";
import ClassroomList from "../screens/Classrooms/ClassroomList";
import ClassroomList2 from "../screens/Classrooms/ClassroomList2";
import Header from "../Header";
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function ClassroomsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTitleContainerStyle: {
          backgroundColor: "#047857",
          width: "100%",
        },
        headerShown: false,
      }}
    >
      <Stack.Screen name="Classrooms1" component={ClassroomList} />
      <Stack.Screen
        name="Classrooms2"
        component={ClassroomList2}
        options={({ route }: { route: { params?: { name?: string } } }) => ({
          headerTitle: () => (
            <Header
              title={route.params?.name || "Classroom"}
              secondTitle={null}
            />
          ),
        })}
      />
    </Stack.Navigator>
  );
}
export default ClassroomsStack;
