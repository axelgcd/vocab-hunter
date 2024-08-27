import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import "react-native-gesture-handler";
import React, { useEffect, useState } from "react";
import MyTabs from "./src/Navigation/TabNavigator";
import { ToastProvider } from "react-native-toast-notifications";
import { supabase } from "./src/lib/supabase";
import { Session } from "@supabase/supabase-js";
import Auth from "./src/screens/Auth/Auth";

export default function App() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView className="min-h-screen h-full">
        <ToastProvider>
          <NavigationContainer>
            {session && session.user ? <MyTabs /> : <Auth />}
          </NavigationContainer>
        </ToastProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
