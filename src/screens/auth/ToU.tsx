import { Dimensions, View } from "react-native";
import WrapperContainer from "../../components/WrapperContainer";
import WebView from "react-native-webview";
import { CGUS_AND_PRIVACY_POLICY__TEXT_EN } from "../../refs/urls";

export default function ToU() {
  return (
    <WrapperContainer title="Terme of Use" goBack>
      <View className="mt-8">
        https://expo.dev/artifacts/eas/vZwgPvYQcSunSPTLXQPuC2.aabver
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
