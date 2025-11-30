import React from "react";
import { Button } from "react-native";

interface RecorderButtonProps {
  isRecording: boolean;
  onStart: () => void;
  onStop: () => void;
}

const RecorderButton: React.FC<RecorderButtonProps> = ({ isRecording, onStart, onStop }) => {
  return (
    <Button
      title={isRecording ? "Stop Recording" : "Start Recording"}
      onPress={isRecording ? onStop : onStart}
    />
  );
};

export default RecorderButton;
