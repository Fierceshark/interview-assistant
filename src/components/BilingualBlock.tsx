"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
    >
      {copied ? "已复制 ✓" : "复制"}
    </button>
  );
}

export default function BilingualBlock({
  english,
  chinese,
  englishLabel = "English",
  chineseLabel = "中文",
}: {
  english: string;
  chinese: string;
  englishLabel?: string;
  chineseLabel?: string;
}) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">{englishLabel}</span>
          <CopyButton text={english} />
        </div>
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{english}</p>
      </div>
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{chineseLabel}</span>
          <CopyButton text={chinese} />
        </div>
        <p className="text-sm leading-relaxed whitespace-pre-wrap text-gray-700">{chinese}</p>
      </div>
    </div>
  );
}
