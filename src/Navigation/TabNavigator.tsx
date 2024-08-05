import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { FontAwesome5 } from "@expo/vector-icons";
import { AntDesign } from "@expo/vector-icons";
import ClassroomsStack from "./ClassroomsStack";
import PlaylistsStack from "./PlaylistsStack";
const Tab = createBottomTabNavigator();

function MyTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name="Classrooms"
        component={ClassroomsStack}
        options={{
          tabBarLabel: "Classrooms",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="users" color={color} size={size} />
          ),
          tabBarActiveTintColor: "#047857",
          tabBarInactiveTintColor: "#94A3B8",
          tabBarStyle: { height: 55 },
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Playlists"
        component={PlaylistsStack}
        options={{
          tabBarLabel: "Playlists",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="home" color={color} size={size} />
          ),
          tabBarActiveTintColor: "#047857",
          tabBarInactiveTintColor: "#94A3B8",
          tabBarStyle: { height: 55 },
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="NewChoice"
        component={ClassroomsStack}
        options={{
          tabBarLabel: "Create",
          tabBarIcon: ({ color, size }) => (
            <AntDesign name="pluscircle" color={color} size={size} />
          ),
          tabBarActiveTintColor: "#047857",
          tabBarInactiveTintColor: "#94A3B8",
          tabBarStyle: { height: 55 },
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}
export default MyTabs;
