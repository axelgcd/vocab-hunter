import { View, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import React from "react";

const SearchBar = (props: { search: string; setSearch: (e: any) => void }) => {
  return (
    <View className="flex flex-row justify-start items-center">
      <View className="border rounded-full w-42 px-2 flex flex-row justify-between items-center mt-10">
        <TextInput
          value={props.search}
          className="w-28"
          placeholder="Code or name"
          onChange={(e) => {
            props.setSearch(e.nativeEvent.text);
          }}
        />
        <Ionicons name="search" color={"#000"} size={18} />
      </View>
    </View>
  );
};
export default SearchBar;
