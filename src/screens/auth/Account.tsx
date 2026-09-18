import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { View, Text, Pressable, Linking, Alert } from "react-native";
import { Session } from "@supabase/supabase-js";
import WrapperContainer from "../../components/WrapperContainer";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Feather } from "@expo/vector-icons";
import { AntDesign } from "@expo/vector-icons";

import { useNavigation } from "@react-navigation/native";
import { buildName } from "../../../app.versions.json";
export default function Account() {
  const [session, setSession] = useState<Session | null>(null);
  const navigation: any = useNavigation();
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });
  }, []);

  const deleteUserAccount = async () => {
    const response = await fetch(
      "https://bpjhtugqdjlkolsxlkuo.supabase.co/functions/v1/delete_user_account",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`, // if required
        },
        body: JSON.stringify({ user_id: session?.user.id }),
      }
    );

    const result = await response.text();
    if (response.ok) {
      console.log("User account deleted successfully.");
    } else {
      console.error("Error:", result);
    }
  };

  return (
    <WrapperContainer title="Account" goBack>
      <View className="mt-8">
        <Text className="text-xl font-semibold">My Infos</Text>
        <View className="my-4 px-2">
          <View className="flex flex-row items-center border-b border-b-borderPrimary py-2">
            <Text>Email: {session?.user.email}</Text>
          </View>
        </View>
        <Text className="text-xl font-semibold mt-2 mb-4">Others</Text>

        <Pressable
          className="flex flex-row justify-between items-center border-b border-b-borderPrimary py-2 px-2"
          onPress={() => Linking.openURL("mailto:vocabhunter.dev@gmail.com")}
        >
          <View className="flex flex-row space-x-4">
            <MaterialCommunityIcons
              name="comment-plus-outline"
              color={"000"}
              size={22}
            />
            <Text>Leave a comment</Text>
          </View>
          <MaterialCommunityIcons
            name="chevron-right"
            color={"000"}
            size={22}
          />
        </Pressable>

        <Pressable
          className="flex flex-row justify-between items-center border-b border-b-borderPrimary px-2 py-2 mt-4"
          onPress={() => Linking.openURL("mailto:vocabhunter.dev@gmail.com")}
        >
          <View className="flex flex-row space-x-4">
            <Feather name="alert-triangle" color={"000"} size={22} />
            <Text>Notify a bug</Text>
          </View>
          <Feather name="chevron-right" color={"000"} size={22} />
        </Pressable>

        <Pressable
          className="flex flex-row justify-between items-center border-b border-b-borderPrimary px-2 py-2 mt-4"
          onPress={() => navigation.navigate("ToU")}
        >
          <View className="flex flex-row space-x-4">
            <MaterialCommunityIcons
              name="information-outline"
              color={"000"}
              size={22}
            />
            <Text>Term of use</Text>
          </View>
          <Feather name="chevron-right" color={"000"} size={22} />
        </Pressable>

        <Pressable
          className="flex flex-row justify-between items-center border-b border-b-borderPrimary px-2 py-2 mt-4"
          onPress={() => supabase.auth.signOut()}
        >
          <View className="flex flex-row space-x-4">
            <MaterialCommunityIcons name="logout" color={"000"} size={22} />
            <Text>Disconect</Text>
          </View>
          <Feather name="chevron-right" color={"000"} size={22} />
        </Pressable>
        <Pressable
          className="flex flex-row justify-between items-center border-b border-b-borderPrimary px-2 py-2 mt-4"
          onPress={async () => {
            Alert.alert("This action is irreversible", "Are you sure?", [
              {
                text: "Cancel",
                style: "cancel",
              },
              {
                text: "OK",
                onPress: async () => {
                  await deleteUserAccount();
                  supabase.auth.signOut();
                },
              },
            ]);
          }}
        >
          <View className="flex flex-row space-x-4">
            <AntDesign name="user-delete" color={"000"} size={22} />
            <Text>Delete account</Text>
          </View>
          <Feather name="chevron-right" color={"000"} size={22} />
        </Pressable>

        <Text className="text-center mt-8 text-secondary">
          Version {buildName}
        </Text>
      </View>
    </WrapperContainer>
  );
}
