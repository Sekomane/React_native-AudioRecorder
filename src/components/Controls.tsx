import React from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { COLORS } from "../theme/color";

interface Props {

  isRecording: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;

}

export default function Controls({

  isRecording,
  onStart,
  onPause,

}: Props) {

  return (

    <View style={styles.container}>

      <TouchableOpacity
        style={styles.button}
        onPress={isRecording ? onPause : onStart}
      >

        <Text style={styles.text}>
          {isRecording ? "Pause" : "Record"}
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
    backgroundColor: COLORS.primary,
    width: 200,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
  },

  text: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "bold",
  },

});
