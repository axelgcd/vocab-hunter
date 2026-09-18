import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { FontAwesome5 } from "@expo/vector-icons";
import { AntDesign } from "@expo/vector-icons";
import ClassroomsStack from "./ClassroomsStack";
import PlaylistsStack from "./PlaylistsStack";
import New from "../screens/New/New";
const Tab = createBottomTabNavigator();

function MyTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#047857",
        tabBarInactiveTintColor: "#94A3B8",
        tabBarStyle: { height: 55 },
      }}
      initialRouteName="Playlists"
    >
      {/* <Tab.Screen
        name="Classrooms"
        component={ClassroomsStack}
        options={{
          tabBarLabel: "Classrooms",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="users" color={color} size={size} />
          ),
        }}
      /> */}
      <Tab.Screen
        name="Playlists"
        component={PlaylistsStack}
        options={{
          tabBarLabel: "Playlists",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="home" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="NewChoice"
        component={New}
        options={{
          tabBarLabel: "New",
          tabBarIcon: ({ color, size }) => (
            <AntDesign name="plus-circle" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
export default MyTabs;
