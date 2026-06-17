"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type BrowserWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

const NOTES = [220, 261.63, 329.63, 392, 440, 523.25, 659.25];

function playSoftNote(context: AudioContext, destination: GainNode, frequency: number) {
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const filter = context.createBiquadFilter();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.detune.setValueAtTime(Math.random() * 8 - 4, now);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1200, now);
  filter.Q.setValueAtTime(0.4, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

  oscillator.connect(filter);
  filter.connect(gain);
  gain.connect(destination);

  oscillator.start(now);
  oscillator.stop(now + 2.25);
}

export function SoundToggle() {
  const [enabled, setEnabled] = useState(false);
  const audioContext = useRef<AudioContext | null>(null);
  const masterGain = useRef<GainNode | null>(null);
  const intervalId = useRef<number | null>(null);
  const noteIndex = useRef(0);

  const stopAudio = useCallback(async () => {
    if (intervalId.current !== null) {
      window.clearInterval(intervalId.current);
      intervalId.current = null;
    }

    if (audioContext.current) {
      await audioContext.current.close();
      audioContext.current = null;
      masterGain.current = null;
    }
  }, []);

  const startAudio = useCallback(() => {
    const AudioCtor =
      window.AudioContext ?? (window as BrowserWindow).webkitAudioContext;

    if (!AudioCtor) {
      return;
    }

    const context = new AudioCtor();
    const gain = context.createGain();
    gain.gain.value = 0.045;
    gain.connect(context.destination);

    audioContext.current = context;
    masterGain.current = gain;

    playSoftNote(context, gain, NOTES[2]);
    playSoftNote(context, gain, NOTES[4] / 2);

    intervalId.current = window.setInterval(() => {
      if (!audioContext.current || !masterGain.current) {
        return;
      }

      const note = NOTES[noteIndex.current % NOTES.length];
      const harmony = NOTES[(noteIndex.current + 2) % NOTES.length] / 2;

      playSoftNote(audioContext.current, masterGain.current, note);
      window.setTimeout(() => {
        if (audioContext.current && masterGain.current) {
          playSoftNote(audioContext.current, masterGain.current, harmony);
        }
      }, 420);

      noteIndex.current += 1;
    }, 1850);
  }, []);

  useEffect(() => {
    return () => {
      void stopAudio();
    };
  }, [stopAudio]);

  const toggle = async () => {
    if (enabled) {
      setEnabled(false);
      await stopAudio();
      return;
    }

    setEnabled(true);
    startAudio();
  };

  return (
    <button
      className="sound-toggle"
      type="button"
      onClick={toggle}
      aria-label={enabled ? "Turn soundtrack off" : "Turn soundtrack on"}
      title={enabled ? "Sound off" : "Sound on"}
    >
      {enabled ? <Volume2 aria-hidden size={18} /> : <VolumeX aria-hidden size={18} />}
      <span>{enabled ? "Sound on" : "Sound off"}</span>
    </button>
  );
}
