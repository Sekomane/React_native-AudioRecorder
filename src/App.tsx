import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system";

import RecorderButton from "./components/RecorderButton";
import RecordingList, { Recording } from "./components/RecordingList";

export default function App() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [recordingsList, setRecordingsList] = useState<Recording[]>([]);
  const [isRecording, setIsRecording] = useState(false);

  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission required", "Please grant microphone access");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY
      );

      setRecording(recording);
      setIsRecording(true);
    } catch (err) {
      console.error("Failed to start recording", err);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);
      setIsRecording(false);

      if (!uri) return;

      const fileName = uri.split("/").pop();
      const newPath = FileSystem.documentDirectory + fileName;
      await FileSystem.moveAsync({ from: uri, to: newPath });

      const newRecording: Recording = { uri: newPath, date: new Date().toLocaleString() };
      setRecordingsList([...recordingsList, newRecording]);
    } catch (err) {
      console.error("Failed to stop recording", err);
    }
  };

  const deleteRecording = async (uri: string) => {
    try {
      await FileSystem.deleteAsync(uri);
      setRecordingsList(recordingsList.filter((r) => r.uri !== uri));
    } catch (err) {
      console.error("Failed to delete recording", err);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Audio Recorder</Text>
      <RecorderButton isRecording={isRecording} onStart={startRecording} onStop={stopRecording} />
      <Text style={styles.subtitle}>Your Recordings:</Text>
      <RecordingList recordings={recordingsList} onDelete={deleteRecording} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 40 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  subtitle: { fontSize: 18, marginTop: 20, marginBottom: 10 },
});
