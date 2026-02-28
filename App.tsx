import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import "react-native-gesture-handler";
import React, { useEffect, useState } from "react";
import MyTabs from "./src/Navigation/TabNavigator";
import { ToastProvider } from "react-native-toast-notifications";
import { supabase } from "./src/lib/supabase";
import { Session } from "@supabase/supabase-js";
import Auth from "./src/screens/Auth/Auth";
import { ActivityIndicator } from "react-native";

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setLoading(false);
    };

    loadSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView className="min-h-screen h-full">
        <ToastProvider>
          {loading ? (
            <ActivityIndicator size="large" />
          ) : (
            <NavigationContainer>
              {session && session.user ? <MyTabs /> : <Auth />}
            </NavigationContainer>
          )}
        </ToastProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
