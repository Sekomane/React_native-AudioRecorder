import React from "react";
import { FlatList, Text } from "react-native";
import RecordingItem, { Recording } from "./RecordingItem";

interface RecordingListProps {
  recordings: Recording[];
  onDelete: (uri: string) => void;
}

const RecordingList: React.FC<RecordingListProps> = ({ recordings, onDelete }) => {
  if (recordings.length === 0) {
    return <Text>No recordings yet.</Text>;
  }

  return (
    <FlatList
      data={recordings}
      keyExtractor={(item) => item.uri}
      renderItem={({ item }) => <RecordingItem recording={item} onDelete={onDelete} />}
    />
  );
};

export default RecordingList;
