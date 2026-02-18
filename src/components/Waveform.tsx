import React from "react";
import { StyleSheet, View } from "react-native";

interface Props {
  amplitude: number;
  isRecording: boolean;
}

export default function Waveform({ amplitude, isRecording }: Props) {
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.bar,
          {
            height: 20 + amplitude * 100,
            opacity: isRecording ? 1 : 0.3,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginVertical: 20,
  },
  bar: {
    width: 20,
    backgroundColor: "#FF3B30",
    borderRadius: 10,
  },
});
