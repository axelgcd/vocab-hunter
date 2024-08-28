import { Dimensions, View } from "react-native";
import WrapperContainer from "../../components/WrapperContainer";
import WebView from "react-native-webview";
import { CGUS_AND_PRIVACY_POLICY__TEXT_EN } from "../../refs/urls";

export default function ToU() {
  return (
    <WrapperContainer title="Term of Use" goBack>
      <View className="mt-4 flex flex-shrink h-full w-full">
        <WebView
          originWhitelist={["*"]}
          source={{
            html: CGUS_AND_PRIVACY_POLICY__TEXT_EN,
          }}
          style={{ flex: 1, width: Dimensions.get("window").width }}
        />
      </View>
    </WrapperContainer>
  );
}
