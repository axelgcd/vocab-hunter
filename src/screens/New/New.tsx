import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { View, Text, Pressable, Linking, TouchableOpacity } from "react-native";
import { Session } from "@supabase/supabase-js";
import WrapperContainer from "../../components/WrapperContainer";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Feather } from "@expo/vector-icons";
import * as Application from "expo-application";
import { useNavigation } from "@react-navigation/native";

export default function New() {
  const [session, setSession] = useState<Session | null>(null);
  const navigation: any = useNavigation();
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });
  }, []);

  return (
    <WrapperContainer title="New" goBack>
      <View className=" flex flex-col justify-center space-y-6 h-full">
        <TouchableOpacity
          className="bg-primary rounded-2xl h-1/3 flex flex-row justify-center items-center"
          onPress={() => {
            navigation.navigate("CreatePlaylist" as never);
          }}
        >
          <Text className="text-white text-xl ">Create Playlist</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="bg-primary rounded-2xl h-1/3 flex flex-row justify-center items-center"
          onPress={() => {
            navigation.navigate("FindPlaylist" as never);
          }}
        >
          <Text className="text-white text-xl ">Find Playlist</Text>
        </TouchableOpacity>
      </View>
    </WrapperContainer>
  );
}
