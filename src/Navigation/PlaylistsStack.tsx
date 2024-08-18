import AddWord from "../screens/Playlists/AddWord";
import CreatePlaylist from "../screens/Playlists/CreatePlaylist";
import Playlists from "../screens/Playlists/Playlists";
import { createStackNavigator } from "@react-navigation/stack";
import QuizzOptions from "../screens/Quizz/QuizzOptions";
import Quizz from "../screens/Quizz/Quizz";
import UpdatePlaylist from "../screens/Playlists/UpdatePlaylist";
import UpdateWordList from "../screens/Playlists/UpdateWordList";
const Stack = createStackNavigator();

function PlaylistsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PlaylistList" component={Playlists} />
      <Stack.Screen name="CreatePlaylist" component={CreatePlaylist} />
      <Stack.Screen name="AddWord" component={AddWord} />
      <Stack.Screen name="QuizzOptions" component={QuizzOptions} />
      <Stack.Screen name="Quizz" component={Quizz} />
      <Stack.Screen name="UpdatePlaylist" component={UpdatePlaylist} />
      <Stack.Screen name="UpdateWordList" component={UpdateWordList} />
    </Stack.Navigator>
  );
}
export default PlaylistsStack;
