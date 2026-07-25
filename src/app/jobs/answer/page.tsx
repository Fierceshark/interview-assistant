"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getJobAnalysis, getStory } from "@/lib/storage";
import type { GeneratedAnswer } from "@/lib/types";
import BilingualBlock from "@/components/BilingualBlock";

const DURATION_LABELS: Record<string, string> = {
  "30s": "30 秒 · 电梯版",
  "1min": "1 分钟 · 标准版",
  "2min": "2 分钟 · 完整版",
};

function AnswerContent() {
  const params = useSearchParams();
  const storyId = params.get("storyId") ?? "";
  const analysisId = params.get("analysisId") ?? "";
  const question = params.get("question") ?? "";

  const [answer, setAnswer] = useState<GeneratedAnswer | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [storyTitle, setStoryTitle] = useState("");
  const [activeDuration, setActiveDuration] = useState<string>("1min");

  useEffect(() => {
    const story = getStory(storyId);
    if (!story || !question) {
      setError("缺少故事或问题信息,请从职位分析页重新进入。");
      setLoading(false);
      return;
    }
    setStoryTitle(story.title);

    const analysis = analysisId ? getJobAnalysis(analysisId) : undefined;
    const jobContext = analysis
      ? `公司:${analysis.companyName}\n公司文化:${analysis.company.culture}\n价值观:${analysis.company.values}\n面试中最看重:${analysis.company.whatTheyCareAbout}`
      : "";

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/generate-answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, story, jobContext }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error ?? "生成失败,请重试");
        } else {
          setAnswer(data as GeneratedAnswer);
        }
      } catch {
        if (!cancelled) setError("网络出错,请重试");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [storyId, analysisId, question]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/jobs" className="text-sm text-gray-400 hover:text-gray-600">
        ← 返回职位分析
      </Link>

      <div>
        <h1 className="text-2xl font-bold">{question}</h1>
        {storyTitle && <p className="mt-1 text-sm text-gray-500">基于故事《{storyTitle}》</p>}
      </div>

      {loading && (
        <p className="rounded-xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-400">
          正在为你生成三档时长的双语答案…(约 30-60 秒)
        </p>
      )}
      {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">{error}</p>}

      {answer && (
        <>
          <div className="flex gap-2">
            {answer.versions.map((v) => (
              <button
                key={v.duration}
                onClick={() => setActiveDuration(v.duration)}
                className={`rounded-full px-4 py-1.5 text-sm ${
                  activeDuration === v.duration
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {DURATION_LABELS[v.duration] ?? v.duration}
              </button>
            ))}
          </div>

          {answer.versions
            .filter((v) => v.duration === activeDuration)
            .map((v) => (
              <BilingualBlock
                key={v.duration}
                english={v.english}
                chinese={v.chinese}
                englishLabel="English 口语版"
                chineseLabel="中文对照"
              />
            ))}

          {answer.tips.length > 0 && (
            <section className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <h2 className="text-sm font-semibold text-amber-900">表达建议</h2>
              <ul className="mt-2 space-y-1.5">
                {answer.tips.map((tip, i) => (
                  <li key={i} className="text-sm text-amber-800">
                    · {tip}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}

export default function AnswerPage() {
  return (
    <Suspense fallback={null}>
      <AnswerContent />
    </Suspense>
  );
}
