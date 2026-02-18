import { useEffect, useRef, useState } from "react";

export function useRecorder() {

  const [isRecording, setIsRecording] = useState(false);
  const [time, setTime] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);



  const start = () => {

    if (isRecording) return;

    setIsRecording(true);

    intervalRef.current = setInterval(() => {
      setTime(prev => prev + 100);
    }, 100);
  };

  const pause = () => {

    setIsRecording(false);

    if (intervalRef.current)
      clearInterval(intervalRef.current);
  };

  const reset = () => {

    pause();
    setTime(0);
  };

  useEffect(() => {

    return () => {
      if (intervalRef.current)
        clearInterval(intervalRef.current);
    };

  }, []);

  return {
    isRecording,
    time,
    start,
    pause,
    reset,
  };
}
