import { View } from "react-native";
import WrapperContainer from "../../components/WrapperContainer";
import WebView from "react-native-webview";

export default function ToU() {
  return (
    <WrapperContainer title="Terme of Use" goBack>
      <View className="mt-8">
        <WebView
          originWhitelist={["*"]}
          source={{
            html: 
          }}
          style={{ flex: 1, width: Dimensions.get("window").width }}
        />
      </View>
    </WrapperContainer>
  );
}
