import { Audio } from "expo-av";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Timer from "../components/Timer";
import Waveform from "../components/Waveform";

interface RecordingItem {
  id: string;
  uri: string;
  duration: number;
}

export default function RecorderScreen() {
  const recordingRef = useRef<Audio.Recording | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const [elapsedTime, setElapsedTime] = useState(0);
  const [amplitude, setAmplitude] = useState(0);
  const [recordings, setRecordings] = useState<RecordingItem[]>([]);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  // ================= TIMER =================
  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 100);
      }, 100);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording, isPaused]);

  // ================= FORMAT TIME =================
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  // ================= START RECORDING =================
  const startRecording = async () => {
    if (isRecording || isBusy) return;

    try {
      setIsBusy(true);

      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const recording = new Audio.Recording();

      await recording.prepareToRecordAsync({
        ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
        isMeteringEnabled: true,
      });

      await recording.startAsync();

      recordingRef.current = recording;
      setIsRecording(true);
      setIsPaused(false);
      setElapsedTime(0);

      recording.setOnRecordingStatusUpdate((status) => {
        if (status.metering !== undefined) {
          const normalized = (status.metering + 160) / 160;
          setAmplitude(normalized);
        }
      });
    } catch (error) {
      console.log("Start error:", error);
    } finally {
      setIsBusy(false);
    }
  };

  // ================= PAUSE RECORDING =================
  const pauseRecording = async () => {
    if (!isRecording || isPaused || isBusy) return;

    try {
      setIsBusy(true);
      await recordingRef.current?.pauseAsync();
      setIsPaused(true);
    } catch (error) {
      console.log("Pause error:", error);
    } finally {
      setIsBusy(false);
    }
  };

  // ================= RESUME =================
  const resumeRecording = async () => {
    if (!isRecording || !isPaused || isBusy) return;

    try {
      setIsBusy(true);
      await recordingRef.current?.startAsync();
      setIsPaused(false);
    } catch (error) {
      console.log("Resume error:", error);
    } finally {
      setIsBusy(false);
    }
  };

  // ================= STOP & SAVE =================
  const stopRecording = async () => {
    if (!isRecording || isBusy) return;

    try {
      setIsBusy(true);

      const recording = recordingRef.current;
      if (!recording) return;

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      if (!uri) return;

      const newRecording: RecordingItem = {
        id: Date.now().toString(),
        uri,
        duration: elapsedTime,
      };

      setRecordings((prev) => [newRecording, ...prev]);

      recordingRef.current = null;
      setIsRecording(false);
      setIsPaused(false);
      setElapsedTime(0);
      setAmplitude(0);
    } catch (error) {
      console.log("Stop error:", error);
    } finally {
      setIsBusy(false);
    }
  };

  // ================= PLAY =================
  const playRecording = async (uri: string) => {
    if (isBusy) return;

    try {
      setIsBusy(true);

      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true },
        (status) => {
          if (!status.isLoaded) return;

          setPosition(status.positionMillis || 0);
          setDuration(status.durationMillis || 0);

          if (status.didJustFinish) {
            setPosition(0);
            setIsPlaying(false);
          }
        }
      );

      soundRef.current = sound;
      setIsPlaying(true);
    } catch (error) {
      console.log("Play error:", error);
    } finally {
      setIsBusy(false);
    }
  };

  const pausePlayback = async () => {
    if (!isPlaying || isBusy) return;

    try {
      setIsBusy(true);
      await soundRef.current?.pauseAsync();
      setIsPlaying(false);
    } catch (error) {
      console.log("Pause playback error:", error);
    } finally {
      setIsBusy(false);
    }
  };

  const stopPlayback = async () => {
    if (!soundRef.current || isBusy) return;

    try {
      setIsBusy(true);
      await soundRef.current.stopAsync();
      await soundRef.current.setPositionAsync(0);
      setIsPlaying(false);
    } catch (error) {
      console.log("Stop playback error:", error);
    } finally {
      setIsBusy(false);
    }
  };

  // ================= CLEANUP =================
  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Voice Recorder</Text>

      <Waveform amplitude={amplitude} isRecording={isRecording} />
      <Timer elapsedTime={elapsedTime} />

      {/* RECORD CONTROLS */}
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.btn, (isRecording || isBusy) && styles.disabled]}
          disabled={isRecording || isBusy}
          onPress={startRecording}
        >
          <Text style={styles.txt}>Record</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, (!isRecording || isPaused || isBusy) && styles.disabled]}
          disabled={!isRecording || isPaused || isBusy}
          onPress={pauseRecording}
        >
          <Text style={styles.txt}>Pause</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, (!isPaused || isBusy) && styles.disabled]}
          disabled={!isPaused || isBusy}
          onPress={resumeRecording}
        >
          <Text style={styles.txt}>Resume</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, (!isRecording || isBusy) && styles.disabled]}
          disabled={!isRecording || isBusy}
          onPress={stopRecording}
        >
          <Text style={styles.txt}>Stop</Text>
        </TouchableOpacity>
      </View>

      {/* RECORDINGS LIST */}
      <FlatList
        data={recordings}
        keyExtractor={(item) => item.id}
        style={{ marginTop: 20, width: "95%" }}
        renderItem={({ item }) => (
          <View style={styles.recordItem}>
            <Text style={styles.recordText}>
              Recording ({formatTime(item.duration)})
            </Text>

            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.smallBtn, isBusy && styles.disabled]}
                disabled={isBusy}
                onPress={() => playRecording(item.uri)}
              >
                <Text style={styles.smallTxt}>Play</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.smallBtn, (!isPlaying || isBusy) && styles.disabled]}
                disabled={!isPlaying || isBusy}
                onPress={pausePlayback}
              >
                <Text style={styles.smallTxt}>Pause</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.smallBtn, isBusy && styles.disabled]}
                disabled={isBusy}
                onPress={stopPlayback}
              >
                <Text style={styles.smallTxt}>Stop</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.progressContainer}>
              <View
                style={[
                  styles.progressBar,
                  {
                    width:
                      duration > 0
                        ? `${(position / duration) * 100}%`
                        : "0%",
                  },
                ]}
              />
            </View>

            <Text style={styles.timeText}>
              {formatTime(position)} / {formatTime(duration)}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090A0D",
    paddingTop: 60,
    alignItems: "center",
  },
  title: {
    color: "#FFF",
    fontSize: 28,
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 15,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  btn: {
    backgroundColor: "#FF3B30",
    padding: 10,
    borderRadius: 10,
  },
  txt: {
    color: "#FFF",
    fontSize: 14,
  },
  recordItem: {
    backgroundColor: "#222",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  recordText: {
    color: "#FFF",
    marginBottom: 10,
  },
  smallBtn: {
    backgroundColor: "#FF3B30",
    padding: 8,
    borderRadius: 8,
  },
  smallTxt: {
    color: "#FFF",
    fontSize: 12,
  },
  progressContainer: {
    height: 6,
    width: "100%",
    backgroundColor: "#444",
    borderRadius: 3,
    marginTop: 10,
  },
  progressBar: {
    height: 6,
    backgroundColor: "#FF3B30",
    borderRadius: 3,
  },
  timeText: {
    color: "#FFF",
    fontSize: 12,
    marginTop: 5,
  },
  disabled: {
    opacity: 0.4,
  },
});
