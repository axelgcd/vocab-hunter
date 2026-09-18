import { type ExpoConfig, type ConfigContext } from "expo/config";
import version from "./app.versions.json";

// https://docs.expo.dev/workflow/configuration/#dynamic-configuration

// https://docs.expo.dev/workflow/configuration/#configuration-resolution-rules:
// Running `npx expo config` will display the final configuration that will be used in Expo CLI after resolution has occurred.
// or the sscript `yarn expo-config` in package.json

export default ({ config }: ConfigContext): ExpoConfig => {
  return {
    ...config,
    name: "VocabHunter",
    slug: "vocab-hunter",
    owner: "axel_gcd",
    version: version.buildName,
    // orientation: "portrait",
    icon: "./assets/icon.png",
    scheme: "vocabhunter",
    userInterfaceStyle: "automatic",
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.axel_gcd.vocabhunter",
      config: {
        usesNonExemptEncryption: false,
      },
      buildNumber: String(version.buildNumber),
    },
    android: {
      package: "com.axel_gcd.vocabhunter",
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#047857",
      },
      versionCode: version.buildNumber,
      softwareKeyboardLayoutMode: "pan",
    },
    plugins: [
      [
        "expo-splash-screen",
        {
          image: "./assets/splash.png",
          resizeMode: "contain",
          backgroundColor: "#047857",
        },
      ],
      [
        "expo-image-picker",
        {
          photosPermission:
            "VocabHunter needs access to your photos to import words from pictures of a vocabulary list.",
          cameraPermission:
            "VocabHunter needs the camera to photograph a vocabulary list.",
        },
      ],
    ],

    extra: {
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
      eas: {
        projectId:
          process.env.EAS_PROJECT_ID ?? "1da7f9e0-6724-44f2-9b4c-08cc2de176ab",
      },
    },
  };
};
