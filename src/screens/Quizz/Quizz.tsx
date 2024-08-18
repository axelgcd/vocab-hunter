import { useNavigation } from "@react-navigation/native";
import WrapperContainer from "../../components/WrapperContainer";
import { useEffect, useRef, useState } from "react";
import {
  TextInput,
  Text,
  KeyboardAvoidingView,
  Platform,
  View,
} from "react-native";
import Button from "../../components/Button";
import { supabase } from "../../lib/supabase";
import { capitalizeFirstLetter } from "../../lib/helpers";

interface Translation {
  id: string;
  word: string;
  created_at: string;
  playlist_id: string;
}

interface Word {
  id: string;
  word: string;
  created_at: string;
  playlist_id: string;
  translation: [{ word: Translation }];
}

const Quizz = (props: any) => {
  const navigation: any = useNavigation();
  const playListName = props.route.params.playlistName;
  const playListCode = props.route.params.code;
  const playlistId = props.route.params.playlistId;
  const language1 = props.route.params.language1;
  const languageToFind = props.route.params.languageToFind;
  const quizzDuration = props.route.params.quizzDuration;
  const [answer, setAnswer] = useState("");
  const [quizzStep, setQuizzStep] = useState(0);
  const [showingAnswer, setShowingAnswer] = useState(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false);
  const [quizzMaxStep, setQuizzMaxStep] = useState(0);
  const goodAnswers = useRef(0);
  const [goodAnswersPercentage, setGoodAnswersPercentage] = useState(0);
  const [wordToDisplay, setWordToDisplay] = useState("");
  const [wordToFind, setWordToFind] = useState("");
  const [totalStep, setTotalStep] = useState(0);
  const [playlistWords, setPlaylistWords] = useState([{}] as Word[]);

  const translationsToString = (translations: [{ word: Translation }]) => {
    const words = translations?.map((translation) => translation.word.word);
    return words === undefined ? "" : words.join(", ");
  };

  const getGoodAnswersPercentage = (goodAnswers: number, step: number) => {
    const res = Math.round((goodAnswers / step) * 100);
    if (res === Infinity) {
      return 0;
    }
    return res;
  };

  const gettranslation = async (wordId: string) => {
    const { data, error } = await supabase
      .from("translation")
      .select("translation_word2_fkey(word)")
      .eq("word1", wordId);
    if (error) {
      console.error("error", error);
    }
    if (data) {
      const mappedData = data.map(
        (translation: any) => translation.translation_word2_fkey.word
      );
      return mappedData;
    }
  };

  const buildPlaylist = async () => {
    const { data, error } = await supabase
      .from("word")
      .select(
        "*, translation!translation_word1_fkey(word!translation_word2_fkey(*))"
      )
      .eq("playlist_id", playlistId)
      .eq("language", language1);
    if (error) {
      console.error("error", error);
    }
    if (data) {
      setPlaylistWords(data);
    }
  };

  const handleSubmit = () => {
    const formattedAnswer = answer.trim().toLowerCase();

    if (wordToFind.includes(formattedAnswer)) {
      setIsAnswerCorrect(true);
      goodAnswers.current += 1;
    } else {
      setIsAnswerCorrect(false);
    }
    const percentage = getGoodAnswersPercentage(
      goodAnswers.current,
      totalStep + 1
    );
    setGoodAnswersPercentage(percentage);
    setShowingAnswer(true);
  };

  const handleNext = () => {
    if (quizzStep + 1 === quizzMaxStep) {
      navigation.navigate("PlaylistList");
    } else {
      setQuizzStep((quizzStep + 1) % playlistWords.length);
      setTotalStep(totalStep + 1);
      setAnswer("");
      setShowingAnswer(false);
      setIsAnswerCorrect(false);
    }
  };

  useEffect(() => {
    buildPlaylist();
  }, []);

  useEffect(() => {
    if (quizzDuration === "full") {
      setQuizzMaxStep(playlistWords.length);
    } else if (quizzDuration === "half") {
      setQuizzMaxStep(Math.round(playlistWords.length / 2));
    }
    if (playlistWords[quizzStep].word === undefined) return;
    if (languageToFind === language1) {
      setWordToDisplay(playlistWords[quizzStep].word);
      setWordToFind(translationsToString(playlistWords[quizzStep].translation));
    } else if (languageToFind === "both") {
      const options = [
        translationsToString(playlistWords[quizzStep].translation),
        playlistWords[quizzStep].word,
      ];
      const shuffledWords = options.sort(() => Math.random() - 0.5);
      setWordToDisplay(shuffledWords[0]);
      setWordToFind(shuffledWords[1]);
    } else {
      setWordToDisplay(
        translationsToString(playlistWords[quizzStep].translation)
      );
      setWordToFind(playlistWords[quizzStep].word);
    }
  }, [totalStep, playlistWords]);

  return (
    <WrapperContainer title={playListName} secondTitle={playListCode} goBack>
      <KeyboardAvoidingView
        className="flex flex-col justify-center items-center"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View className="flex flex-row space-x-8">
          {quizzDuration === "full" && (
            <Text className=" text-base font-semibold text-primary mb-10">
              Question: {quizzStep + 1}/{quizzMaxStep}
            </Text>
          )}
          {quizzDuration === "half" && (
            <Text className="text-base font-semibold text-primary mb-10">
              Question: {quizzStep + 1}/{quizzMaxStep}
            </Text>
          )}
          {quizzDuration === "infinite" && (
            <Text className="text-base font-semibold text-primary mb-10">
              Question: {quizzStep + 1}
            </Text>
          )}
          <Text className="text-base font-semibold text-primary mb-10">
            Correct: {goodAnswersPercentage}%
          </Text>
        </View>

        <Text className="text-xl font font-semibold text-primary">
          {capitalizeFirstLetter(wordToDisplay)}
        </Text>
        <TextInput
          className="my-8 border-b border-b-borderPrimary w-full text-center justify-center text-lg"
          autoFocus
          autoCorrect={false}
          value={answer}
          onChange={(e) => setAnswer(e.nativeEvent.text)}
          editable={!showingAnswer}
        ></TextInput>

        {showingAnswer && (
          <Text
            className={`${isAnswerCorrect ? "text-primary" : "text-red"} mb-4 text-base`}
          >
            {isAnswerCorrect
              ? "True: " + capitalizeFirstLetter(wordToFind)
              : "False: " + capitalizeFirstLetter(wordToFind)}
          </Text>
        )}

        <Button
          text={
            showingAnswer
              ? quizzMaxStep === quizzStep + 1 && quizzDuration !== "infinite"
                ? "Finish"
                : "Next"
              : "Submit"
          }
          big
          onPress={() => {
            if (showingAnswer) {
              handleNext();
            } else {
              handleSubmit();
            }
          }}
          disabled={answer === ""}
        />
      </KeyboardAvoidingView>
    </WrapperContainer>
  );
};

export default Quizz;
