import React from "react";
import { StyleSheet, Text } from "react-native";

export interface Props {
  elapsedTime: number;
}

export default function Timer({ elapsedTime }: Props) {

  const minutes = Math.floor(elapsedTime / 60000);
  const seconds = Math.floor((elapsedTime % 60000) / 1000);
  const ms = Math.floor((elapsedTime % 1000) / 10);

  const formatted =
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}.` +
    `${String(ms).padStart(2, "0")}`;

  return (
    <Text style={styles.text}>{formatted}</Text>
  );

}

const styles = StyleSheet.create({

  text: {
    color: "#FFF",
    fontSize: 48,
    textAlign: "center",
    marginVertical: 20,
  },

});
