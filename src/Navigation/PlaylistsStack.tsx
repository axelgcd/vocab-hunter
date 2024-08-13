import AddWord from "../screens/Playlists/AddWord";
import CreatePlaylist from "../screens/Playlists/CreatePlaylist";
import Playlists from "../screens/Playlists/Playlists";
import { createStackNavigator } from "@react-navigation/stack";
const Stack = createStackNavigator();

function PlaylistsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PlaylistList" component={Playlists} />
      <Stack.Screen name="CreatePlaylist" component={CreatePlaylist} />
      <Stack.Screen name="AddWord" component={AddWord} />
    </Stack.Navigator>
  );
}
export default PlaylistsStack;
