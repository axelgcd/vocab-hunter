import { createStackNavigator } from "@react-navigation/stack";
import Account from "../screens/Auth/Account";
import ToU from "../screens/Auth/ToU";
const Stack = createStackNavigator();

function AccountStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Account" component={Account} />
      <Stack.Screen name="ToU" component={ToU} />
    </Stack.Navigator>
  );
}
export default AccountStack;
