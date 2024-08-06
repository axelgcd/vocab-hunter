import Playlists from "../screens/Playlists/Playlists";
import { createStackNavigator } from "@react-navigation/stack";
const Stack = createStackNavigator();

function PlaylistsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Playlists1" component={Playlists} />
    </Stack.Navigator>
  );
}
export default PlaylistsStack;
