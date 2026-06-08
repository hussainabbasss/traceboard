const SPEAKING_THRESHOLD = 18;

interface SpeakingDetector {
  stop: () => void;
}

function createSpeakingDetector(
  stream: MediaStream,
  onSpeakingChange: (isSpeaking: boolean) => void
): SpeakingDetector {
  const audioContext = new AudioContext();
  const source = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 512;
  analyser.smoothingTimeConstant = 0.4;
  source.connect(analyser);

  const frequencyData = new Uint8Array(analyser.frequencyBinCount);
  let lastSpeaking = false;
  let animationFrameId = 0;

  const tick = () => {
    analyser.getByteFrequencyData(frequencyData);
    const average =
      frequencyData.reduce((sum, value) => sum + value, 0) /
      frequencyData.length;
    const isSpeaking = average > SPEAKING_THRESHOLD;

    if (isSpeaking !== lastSpeaking) {
      lastSpeaking = isSpeaking;
      onSpeakingChange(isSpeaking);
    }

    animationFrameId = requestAnimationFrame(tick);
  };

  animationFrameId = requestAnimationFrame(tick);

  return {
    stop() {
      cancelAnimationFrame(animationFrameId);
      source.disconnect();
      analyser.disconnect();
      void audioContext.close();
    },
  };
}

export { createSpeakingDetector };
