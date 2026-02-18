import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export interface Props {
  isRecording: boolean;
  onStart: () => void;
  onStop: () => void;
}

export default function RecordControls({
  isRecording,
  onStart,
  onStop,
}: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={isRecording ? onStop : onStart}
      >
        <Text style={styles.text}>
          {isRecording ? "Stop" : "Record"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  button: {
    backgroundColor: "#FF3B30",
    paddingHorizontal: 40,
    paddingVertical: 20,
    borderRadius: 40,
  },
  text: {
    color: "#FFF",
    fontSize: 20,
  },
});
