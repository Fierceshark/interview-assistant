"use client";

import { useEffect, useRef, useState } from "react";

// Minimal typings for the Web Speech API (not in lib.dom for all TS configs)
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as SpeechRecognitionCtor | null;
}

export default function VoiceInput({ onTranscript }: { onTranscript: (text: string) => void }) {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState<"zh-CN" | "en-US">("zh-CN");
  const [error, setError] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setSupported(getSpeechRecognition() !== null);
    return () => recognitionRef.current?.stop();
  }, []);

  if (!supported) {
    return <p className="text-xs text-gray-400">当前浏览器不支持语音输入,推荐使用 Chrome。</p>;
  }

  const stop = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
  };

  const start = () => {
    const Ctor = getSpeechRecognition();
    if (!Ctor) return;
    setError("");
    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) onTranscript(result[0].transcript);
      }
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = (event) => {
      if (event.error === "not-allowed") setError("请允许浏览器使用麦克风");
      else if (event.error !== "aborted") setError("语音识别出错,请重试");
      setListening(false);
    };
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={listening ? stop : start}
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors ${
          listening
            ? "bg-red-100 text-red-700 hover:bg-red-200"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        <span className={listening ? "animate-pulse" : ""}>{listening ? "● 停止录音" : "🎤 语音输入"}</span>
      </button>
      <div className="flex rounded-full bg-gray-100 p-0.5 text-xs">
        {(["zh-CN", "en-US"] as const).map((l) => (
          <button
            key={l}
            type="button"
            disabled={listening}
            onClick={() => setLang(l)}
            className={`rounded-full px-2.5 py-1 transition-colors ${
              lang === l ? "bg-white shadow-sm text-gray-900" : "text-gray-500"
            } disabled:opacity-50`}
          >
            {l === "zh-CN" ? "中文" : "English"}
          </button>
        ))}
      </div>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
