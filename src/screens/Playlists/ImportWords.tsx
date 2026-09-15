import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Feather, Ionicons } from "@expo/vector-icons";
import ISO6391 from "iso-639-1";
import { useToast } from "react-native-toast-notifications";
import WrapperContainer from "../../components/WrapperContainer";
import Button from "../../components/Button";
import {
  extractVocabFromImage,
  VocabExtractionError,
} from "../../lib/vocabExtraction";
import { insertWordEntries } from "../../lib/words";

type Step = "pick" | "extracting" | "review";

interface PickedImage {
  uri: string;
  width?: number;
}

// One editable row: translations are kept as the raw text the user types,
// several translations separated by ";", and split only on save.
interface Row {
  word: string;
  translations: string;
}

const SEPARATOR = ";";

const splitTranslations = (text: string) =>
  text
    .split(SEPARATOR)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t !== "");

const rowIsValid = (row: Row) =>
  row.word.trim() !== "" && splitTranslations(row.translations).length > 0;

const ImportWords = (props: any) => {
  const navigation: any = useNavigation();
  const toast = useToast();
  const playlistName = props.route.params.playlistName;
  const playlistCode = props.route.params.code;
  const playlistId = props.route.params.playlistId;
  const language1 = props.route.params.language1;
  const language2 = props.route.params.language2;

  const [step, setStep] = useState<Step>("pick");
  const [images, setImages] = useState<PickedImage[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [saving, setSaving] = useState(false);

  const showError = (message: string) =>
    toast.show(message, {
      placement: "top",
      type: "danger",
      style: { opacity: 100 },
    });

  const addAssets = (assets: ImagePicker.ImagePickerAsset[]) =>
    setImages((prev) => [
      ...prev,
      ...assets.map((a) => ({ uri: a.uri, width: a.width })),
    ]);

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showError("Camera access is needed to import words");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) addAssets(result.assets);
  };

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showError("Photo access is needed to import words");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) addAssets(result.assets);
  };

  const removeImage = (index: number) =>
    setImages((prev) => prev.filter((_, i) => i !== index));

  const extract = async () => {
    setStep("extracting");
    const newRows: Row[] = [];
    let failures = 0;
    for (let i = 0; i < images.length; i++) {
      setProgress({ current: i + 1, total: images.length });
      try {
        const entries = await extractVocabFromImage(
          images[i],
          language1,
          language2
        );
        entries.forEach((e) =>
          newRows.push({
            word: e.word,
            translations: e.translations.join(`${SEPARATOR} `),
          })
        );
      } catch (error) {
        failures++;
        const message =
          error instanceof VocabExtractionError
            ? error.message
            : "The image couldn't be read";
        console.error("extraction error", error);
        showError(`Image ${i + 1}: ${message}`);
        if (error instanceof VocabExtractionError && error.kind === "no_key")
          break;
      }
    }
    if (failures === images.length) {
      setStep("pick");
      return;
    }
    if (newRows.length === 0 && rows.length === 0) {
      showError("No words found in these images");
      setStep("pick");
      return;
    }
    setRows((prev) => [...prev, ...newRows]);
    setImages([]);
    setStep("review");
  };

  const updateRow = (index: number, patch: Partial<Row>) =>
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row))
    );

  const removeRow = (index: number) =>
    setRows((prev) => prev.filter((_, i) => i !== index));

  const validCount = rows.filter(rowIsValid).length;

  const save = async () => {
    setSaving(true);
    const entries = rows.filter(rowIsValid).map((row) => ({
      word: row.word.trim().toLowerCase(),
      translations: splitTranslations(row.translations),
    }));
    try {
      await insertWordEntries(playlistId, language1, language2, entries);
      toast.show(`${entries.length} words saved`, {
        placement: "top",
        type: "success",
        style: { opacity: 100 },
      });
      navigation.navigate("PlaylistList");
    } catch (error) {
      console.error("error", error);
      showError("Something went wrong, nothing was saved");
    } finally {
      setSaving(false);
    }
  };

  const renderPick = () => (
    <View className="flex flex-col h-full pt-4 pb-8">
      <Text className="mb-6">
        Photograph each page of your list, or pick photos you already took.
      </Text>
      <View className="flex flex-col space-y-4">
        <TouchableOpacity
          className="flex flex-row justify-center items-center space-x-4 rounded-2xl bg-primary px-4 h-24"
          onPress={takePhoto}
        >
          <Feather name="camera" color="#FFFFFF" size={28} />
          <Text className="text-white font-medium">Take photo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex flex-row justify-center items-center space-x-4 rounded-2xl bg-primary px-4 h-24"
          onPress={pickFromGallery}
        >
          <Feather name="image" color="#FFFFFF" size={28} />
          <Text className="text-white font-medium">Choose from gallery</Text>
        </TouchableOpacity>
      </View>
      {images.length > 0 && (
        <View className="mt-8">
          <Text className="mb-3">
            {images.length} {images.length === 1 ? "image" : "images"}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex flex-row space-x-3">
              {images.map((image, index) => (
                <View key={image.uri + index} className="relative">
                  <Image
                    source={{ uri: image.uri }}
                    className="rounded-lg"
                    style={{ width: 88, height: 88 }}
                  />
                  <Pressable
                    className="absolute top-1 right-1 w-5 h-5 rounded-full items-center justify-center"
                    style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
                    onPress={() => removeImage(index)}
                  >
                    <Ionicons name="close" color="#FFFFFF" size={12} />
                  </Pressable>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      )}
      <View className="flex-1" />
      <Button
        text="Extract words"
        big
        onPress={extract}
        disabled={images.length === 0}
      />
    </View>
  );

  const renderExtracting = () => (
    <View className="flex flex-col h-full items-center justify-center space-y-4">
      <ActivityIndicator size="large" color="#047857" />
      <Text>
        Reading image {progress.current} of {progress.total}…
      </Text>
    </View>
  );

  const renderReview = () => (
    <View className="flex flex-col h-full pt-4">
      <View className="flex flex-row space-x-2 pr-8 mb-2">
        <Text className="flex-1">Word in {ISO6391.getName(language1)}</Text>
        <Text className="flex-1">
          Translations in {ISO6391.getName(language2)}, separated by{" "}
          {SEPARATOR}
        </Text>
      </View>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {rows.map((row, index) => (
          <View
            key={index}
            className="flex flex-row items-center space-x-2 mb-3"
          >
            <TextInput
              className="flex-1 border border-borderPrimary rounded-lg py-1 px-2"
              value={row.word}
              onChange={(e) => updateRow(index, { word: e.nativeEvent.text })}
            />
            <TextInput
              className="flex-1 border border-borderPrimary rounded-lg py-1 px-2"
              value={row.translations}
              onChange={(e) =>
                updateRow(index, { translations: e.nativeEvent.text })
              }
            />
            <Pressable
              className="w-6 items-center"
              onPress={() => removeRow(index)}
            >
              <Ionicons name="trash-outline" color="#B91C1C" size={22} />
            </Pressable>
          </View>
        ))}
        <Pressable
          className="mb-4"
          onPress={() =>
            setRows((prev) => [...prev, { word: "", translations: "" }])
          }
        >
          <Text className="font-medium">+ Add row</Text>
        </Pressable>
      </ScrollView>
      <View className="flex flex-row justify-around pt-6 pb-8">
        <Button
          text="Add more images"
          secondary
          onPress={() => setStep("pick")}
        />
        <Button
          text={`Save ${validCount} ${validCount === 1 ? "word" : "words"}`}
          onPress={save}
          disabled={validCount === 0 || saving}
        />
      </View>
    </View>
  );

  return (
    <WrapperContainer title={playlistName} secondTitle={playlistCode} goBack>
      {step === "pick" && renderPick()}
      {step === "extracting" && renderExtracting()}
      {step === "review" && renderReview()}
    </WrapperContainer>
  );
};

export default ImportWords;
