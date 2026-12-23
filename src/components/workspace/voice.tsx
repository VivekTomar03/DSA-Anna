"use client";

import { Mic, Square, Volume2 } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
};

const recognitionClass = () => {
  const scope = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
};

const never = () => () => {};
// Browser support is unknown during server rendering, so both buttons appear after hydration.
const useBrowser = (test: () => boolean) => useSyncExternalStore(never, test, () => false);

export function SpeakButton({ text }: { text: string }) {
  const supported = useBrowser(() => "speechSynthesis" in window);
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (!supported) return null;

  function toggle() {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (speaking) return setSpeaking(false);
    const utterance = new SpeechSynthesisUtterance(text.replace(/`/g, ""));
    utterance.lang = "en-IN";
    utterance.rate = 0.95;
    utterance.onend = utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utterance);
  }

  return (
    <button type="button" className="btn btn-quiet btn-sm" onClick={toggle} aria-pressed={speaking}>
      {speaking ? <Square size={13} aria-hidden /> : <Volume2 size={14} aria-hidden />}
      {speaking ? "Stop" : "Listen"}
    </button>
  );
}

export function MicButton({ onText }: { onText: (text: string) => void }) {
  const supported = useBrowser(() => Boolean(recognitionClass()));
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);
  useEffect(() => () => recognition.current?.stop(), []);
  if (!supported) return null;

  function toggle() {
    if (listening) return recognition.current?.stop();
    const Class = recognitionClass()!;
    const next = new Class();
    next.lang = "en-IN";
    next.continuous = true;
    next.interimResults = false;
    next.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) onText(event.results[i][0].transcript.trim());
      }
    };
    next.onend = next.onerror = () => setListening(false);
    recognition.current = next;
    setListening(true);
    next.start();
  }

  return (
    <button type="button" className="btn btn-sm" onClick={toggle} aria-pressed={listening}>
      {listening ? <Square size={13} aria-hidden /> : <Mic size={14} aria-hidden />}
      {listening ? "Stop listening" : "Speak"}
    </button>
  );
}
