import { View } from "react-native";

import Header from "./Header";
import { ReactNode } from "react";

interface MyComponentProps {
  children: ReactNode;
  title: string;
  secondTitle?: string;
  goBack?: boolean;
}

const WrapperContainer: React.FC<MyComponentProps> = ({
  children,
  title,
  secondTitle,
  goBack,
}) => {
  return (
    <View className="flex flex-col h-full w-full bg-white px-8">
      <Header title={title} secondTitle={secondTitle} goBack={goBack} />
      {children}
    </View>
  );
};
export default WrapperContainer;
