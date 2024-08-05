import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Playlists from "../screens/Playlists/Playlists";
import { createStackNavigator } from "@react-navigation/stack";
const Stack = createStackNavigator();

function PlaylistsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Playlists1" component={Playlists} />
    </Stack.Navigator>
  );
}
export default PlaylistsStack;
