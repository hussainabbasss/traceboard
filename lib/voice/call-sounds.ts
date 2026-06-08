interface ToneStep {
  frequency: number;
  startTime: number;
  duration: number;
  volume?: number;
}

async function playCallSound(steps: ToneStep[]) {
  if (typeof window === "undefined") {
    return;
  }

  const audioContext = new AudioContext();

  try {
    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    const masterGain = audioContext.createGain();
    masterGain.connect(audioContext.destination);

    const endTime =
      Math.max(...steps.map((step) => step.startTime + step.duration)) + 0.05;

    for (const step of steps) {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(
        step.frequency,
        audioContext.currentTime + step.startTime
      );

      const peakVolume = step.volume ?? 0.22;
      const startAt = audioContext.currentTime + step.startTime;
      const endAt = startAt + step.duration;

      gainNode.gain.setValueAtTime(0.0001, startAt);
      gainNode.gain.exponentialRampToValueAtTime(peakVolume, startAt + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, endAt);

      oscillator.connect(gainNode);
      gainNode.connect(masterGain);

      oscillator.start(startAt);
      oscillator.stop(endAt);
    }

    window.setTimeout(() => {
      void audioContext.close();
    }, endTime * 1000);
  } catch (error) {
    console.error("[voice:sound]", error);
    void audioContext.close();
  }
}

function playJoinCallSound() {
  void playCallSound([
    { frequency: 880, startTime: 0, duration: 0.18, volume: 0.24 },
    { frequency: 1174.66, startTime: 0.06, duration: 0.42, volume: 0.2 },
  ]);
}

function playLeaveCallSound() {
  void playCallSound([
    { frequency: 523.25, startTime: 0, duration: 0.14, volume: 0.2 },
    { frequency: 392, startTime: 0.1, duration: 0.3, volume: 0.16 },
  ]);
}

export { playJoinCallSound, playLeaveCallSound };
