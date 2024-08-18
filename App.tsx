import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import "react-native-gesture-handler";
import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import MyTabs from "./src/Navigation/TabNavigator";
import { ToastProvider } from "react-native-toast-notifications";

const Stack = createStackNavigator();
export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView className="min-h-screen h-full">
        <ToastProvider>
          <NavigationContainer>
            <MyTabs />
          </NavigationContainer>
        </ToastProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
