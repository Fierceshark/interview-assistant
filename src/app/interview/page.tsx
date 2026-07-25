"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { INTERVIEW_QUESTIONS } from "@/lib/questions";
import { getStories, newId, saveStory } from "@/lib/storage";
import type { GeneratedStory, Story } from "@/lib/types";
import StoryDetail from "@/components/StoryDetail";
import VoiceInput from "@/components/VoiceInput";

export default function InterviewPage() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generated, setGenerated] = useState<GeneratedStory | null>(null);
  const [saved, setSaved] = useState(false);
  const [answeredQuestionIds, setAnsweredQuestionIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const answered = new Set(getStories().map((s) => s.sourceQuestion));
    setAnsweredQuestionIds(new Set(INTERVIEW_QUESTIONS.filter((q) => answered.has(q.en)).map((q) => q.id)));
  }, []);

  const question = INTERVIEW_QUESTIONS[index];
  const isLast = index === INTERVIEW_QUESTIONS.length - 1;

  const goNext = () => {
    setAnswer("");
    setGenerated(null);
    setSaved(false);
    setError("");
    if (!isLast) setIndex(index + 1);
  };

  const generate = async () => {
    setLoading(true);
    setError("");
    setGenerated(null);
    setSaved(false);
    try {
      const res = await fetch("/api/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.en, rawAnswer: answer }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "生成失败,请重试");
        return;
      }
      setGenerated(data as GeneratedStory);
    } catch {
      setError("网络出错,请重试");
    } finally {
      setLoading(false);
    }
  };

  const save = () => {
    if (!generated) return;
    const story: Story = {
      ...generated,
      id: newId(),
      createdAt: new Date().toISOString(),
      sourceQuestion: question.en,
      rawAnswer: answer,
    };
    saveStory(story);
    setSaved(true);
    setAnsweredQuestionIds(new Set([...answeredQuestionIds, question.id]));
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Progress */}
      <div className="flex items-center gap-1.5">
        {INTERVIEW_QUESTIONS.map((q, i) => (
          <button
            key={q.id}
            onClick={() => {
              setIndex(i);
              setAnswer("");
              setGenerated(null);
              setSaved(false);
              setError("");
            }}
            title={q.zh}
            className={`h-2 flex-1 rounded-full transition-colors ${
              answeredQuestionIds.has(q.id)
                ? "bg-emerald-400"
                : i === index
                  ? "bg-blue-500"
                  : "bg-gray-200 hover:bg-gray-300"
            }`}
          />
        ))}
      </div>

      {/* Question */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <p className="text-xs text-gray-400">
          第 {index + 1} / {INTERVIEW_QUESTIONS.length} 题
          {answeredQuestionIds.has(question.id) && <span className="ml-2 text-emerald-600">已有故事 ✓</span>}
        </p>
        <h1 className="mt-2 text-xl font-semibold">{question.en}</h1>
        <p className="mt-1 text-gray-500">{question.zh}</p>
        <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">💡 {question.hint}</p>
      </div>

      {/* Answer input */}
      <div className="space-y-3">
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={7}
          placeholder="用中文、英文或中英混合,自由地讲讲你的经历……不用在意结构和语法,AI 会帮你整理。"
          className="w-full rounded-xl border border-gray-200 bg-white p-4 text-sm leading-relaxed focus:border-blue-400 focus:outline-none"
        />
        <div className="flex items-center justify-between">
          <VoiceInput onTranscript={(text) => setAnswer((prev) => (prev ? prev + " " + text : text))} />
          <div className="flex gap-3">
            <button
              onClick={goNext}
              className="rounded-lg px-4 py-2 text-sm text-gray-500 hover:bg-gray-100"
            >
              {isLast ? "回到第一题" : "跳过这题"}
            </button>
            <button
              onClick={generate}
              disabled={loading || answer.trim().length === 0}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40"
            >
              {loading ? "生成中…(约 30 秒)" : generated ? "重新生成" : "生成故事"}
            </button>
          </div>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>

      {/* Generated result */}
      {generated && (
        <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">{generated.title}</h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {generated.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            {saved ? (
              <div className="flex shrink-0 items-center gap-3">
                <span className="text-sm text-emerald-600">已保存 ✓</span>
                <button
                  onClick={goNext}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  {isLast ? "完成" : "下一题 →"}
                </button>
              </div>
            ) : (
              <button
                onClick={save}
                className="shrink-0 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                保存到故事库
              </button>
            )}
          </div>
          <StoryDetail story={generated} />
        </div>
      )}

      {answeredQuestionIds.size > 0 && (
        <p className="text-center text-sm text-gray-400">
          已收集 {answeredQuestionIds.size} 个故事 ·{" "}
          <Link href="/stories" className="text-blue-600 hover:underline">
            查看故事库
          </Link>
        </p>
      )}
    </div>
  );
}
