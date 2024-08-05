import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import "react-native-gesture-handler";
import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import MyTabs from "./src/Navigation/TabNavigator";
import Header from "./src/Header";
import Navigation from "./src/Navigation/PlaylistsStack";

const Stack = createStackNavigator();
export default function App() {
  return (
    <SafeAreaProvider className="flex">
      <SafeAreaView className="flex flex-row w-full h-full">
        <NavigationContainer>
          <MyTabs />
        </NavigationContainer>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
