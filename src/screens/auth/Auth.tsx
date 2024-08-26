import React, { useRef, useState } from "react";
import { Alert, View, AppState, TextInput, Text } from "react-native";
import { supabase } from "../../lib/supabase";
import Button from "../../components/Button";
import { Ionicons } from "@expo/vector-icons";

// Tells Supabase Auth to continuously refresh the session automatically if
// the app is in the foreground. When this is added, you will continue to receive
// `onAuthStateChange` events with the `TOKEN_REFRESHED` or `SIGNED_OUT` event
// if the user's session is terminated. This should only be registered once.
AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function signInWithEmail() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) Alert.alert(error.message);
    setLoading(false);
  }

  async function signUpWithEmail() {
    setLoading(true);
    const {
      data: { session },
      error,
    } = await supabase.auth.signUp({
      email: email,
      password: password,
    });

    if (error) Alert.alert(error.message);
    setLoading(false);
  }

  return (
    <View className="flex flex-col items-center justify-center h-full px-12">
      <View className="mb-16">
        <Text className="text-2xl font-semibold">Authentification</Text>
      </View>
      {/* <View className="w-full space-y-6 ">
        <TouchableOpacity className="border rounded-2xl px-4 py-2 min-w-full flex flex-row space-x-2 items-center justify-center relative">
          <Image
            className="w-6 h-6 absolute left-6"
            source={require("../../../assets/google-icon.png")}
          />
          <Text className="text-center text-base">Sign in with Google</Text>
        </TouchableOpacity>
        <TouchableOpacity className="border rounded-2xl px-4 py-2 min-w-full flex flex-row space-x-2 items-center justify-center relative">
          <Image
            className="w-6 h-10 absolute left-6"
            source={require("../../../assets/kakao-icon.png")}
          />
          <Text className="text-center text-base">Sign in with Kakao</Text>
        </TouchableOpacity>
        <TouchableOpacity className="border rounded-2xl px-4 py-2 min-w-full flex flex-row space-x-2 items-center justify-center relative">
          <Image
            className="w-6 h-6 absolute left-6"
            source={require("../../../assets/facebook-icon.png")}
          />
          <Text className="text-center text-base">Sign in with Facebook</Text>
        </TouchableOpacity>
      </View>
      <View className="my-8 border-b-borderPrimary w-full border-b"></View> */}
      <View className="w-full">
        <View className="border rounded-2xl px-4 py-2 min-w-full mb-6 flex flex-row space-x-2 items-center">
          <Ionicons name="mail-outline" color={"000"} size={24} />

          <TextInput
            onChangeText={(text) => setEmail(text)}
            value={email}
            placeholder="Email"
            autoCapitalize={"none"}
            className="w-full"
          />
        </View>
        <View className="border rounded-2xl px-4 py-2 min-w-full mb-6 flex flex-row space-x-2 items-center">
          <Ionicons name="lock-closed-outline" color={"000"} size={24} />

          <TextInput
            onChangeText={(text) => setPassword(text)}
            value={password}
            secureTextEntry={true}
            placeholder="Password"
            autoCapitalize={"none"}
            className="w-full"
          />
        </View>
        <View className="mb-4 ">
          <Button
            text="Sign in"
            onPress={() => signInWithEmail()}
            big
            disabled={email === "" || password === "" || loading}
          />
        </View>

        <Button
          text="Sign up"
          disabled={email === "" || password === "" || loading}
          onPress={() => signUpWithEmail()}
          big
        />
      </View>
    </View>
  );
}
