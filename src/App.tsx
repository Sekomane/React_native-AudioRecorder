import { Audio } from "expo-av";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function App() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // ================= RECORD =================

  const startRecording = async () => {
    await Audio.requestPermissionsAsync();
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    const { recording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY
    );

    setRecording(recording);
    setIsRecording(true);
    setIsPaused(false);
  };

  const pauseRecording = async () => {
    if (!recording) return;
    await recording.pauseAsync();
    setIsPaused(true);
  };

  const resumeRecording = async () => {
    if (!recording) return;
    await recording.startAsync();
    setIsPaused(false);
  };

  const stopRecording = async () => {
    if (!recording) return;

    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();

    setAudioUri(uri);
    setRecording(null);
    setIsRecording(false);
    setIsPaused(false);
  };

  // ================= PLAYBACK =================

  const playSound = async () => {
    if (!audioUri) return;

    const { sound } = await Audio.Sound.createAsync({ uri: audioUri });
    setSound(sound);
    setIsPlaying(true);

    await sound.playAsync();
  };

  const pauseSound = async () => {
    if (!sound) return;
    await sound.pauseAsync();
    setIsPlaying(false);
  };

  const stopSound = async () => {
    if (!sound) return;
    await sound.stopAsync();
    await sound.unloadAsync();
    setSound(null);
    setIsPlaying(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Audio Recorder</Text>

      {/* ================= RECORDING CONTROLS ================= */}
      {!audioUri && (
        <>
          {!isRecording && (
            <TouchableOpacity style={styles.button} onPress={startRecording}>
              <Text style={styles.text}>Record</Text>
            </TouchableOpacity>
          )}

          {isRecording && !isPaused && (
            <>
              <TouchableOpacity style={styles.button} onPress={pauseRecording}>
                <Text style={styles.text}>Pause</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.button} onPress={stopRecording}>
                <Text style={styles.text}>Stop</Text>
              </TouchableOpacity>
            </>
          )}

          {isRecording && isPaused && (
            <>
              <TouchableOpacity style={styles.button} onPress={resumeRecording}>
                <Text style={styles.text}>Resume</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.button} onPress={stopRecording}>
                <Text style={styles.text}>Stop</Text>
              </TouchableOpacity>
            </>
          )}
        </>
      )}

      {/* ================= PLAYBACK CONTROLS ================= */}
      {audioUri && (
        <>
          {!isPlaying && (
            <TouchableOpacity style={styles.button} onPress={playSound}>
              <Text style={styles.text}>Play</Text>
            </TouchableOpacity>
          )}

          {isPlaying && (
            <>
              <TouchableOpacity style={styles.button} onPress={pauseSound}>
                <Text style={styles.text}>Pause</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.button} onPress={stopSound}>
                <Text style={styles.text}>Stop</Text>
              </TouchableOpacity>
            </>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: 24,
    marginBottom: 40,
  },
  button: {
    backgroundColor: "#FF3B30",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    width: 200,
    alignItems: "center",
  },
  text: {
    color: "#fff",
    fontSize: 18,
  },
});
