"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getJobAnalyses, getStorySummaries, newId, saveJobAnalysis } from "@/lib/storage";
import type { JobAnalysis, SavedJobAnalysis } from "@/lib/types";

export default function JobsPage() {
  const [company, setCompany] = useState("");
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState<SavedJobAnalysis | null>(null);
  const [history, setHistory] = useState<SavedJobAnalysis[]>([]);
  const [storyCount, setStoryCount] = useState(0);

  useEffect(() => {
    setHistory(getJobAnalyses());
    setStoryCount(getStorySummaries().length);
  }, []);

  const analyze = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/analyze-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company, jobDescription: jd, stories: getStorySummaries() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "分析失败,请重试");
        return;
      }
      const saved: SavedJobAnalysis = {
        ...(data as JobAnalysis),
        id: newId(),
        createdAt: new Date().toISOString(),
        companyName: company || "未命名职位",
        jobDescription: jd,
      };
      saveJobAnalysis(saved);
      setAnalysis(saved);
      setHistory(getJobAnalyses());
    } catch {
      setError("网络出错,请重试");
    } finally {
      setLoading(false);
    }
  };

  const current = analysis;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">职位准备</h1>
        <p className="mt-1 text-sm text-gray-500">
          输入公司和职位描述,AI 会调研公司、预测面试问题,并从你的故事库({storyCount} 个故事)里推荐最匹配的故事。
        </p>
        {storyCount === 0 && (
          <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            你的故事库还是空的。建议先去{" "}
            <Link href="/interview" className="font-medium underline">
              经历收集
            </Link>{" "}
            保存几个故事,这样分析结果里才能给你推荐故事。
          </p>
        )}
      </div>

      {/* Form */}
      <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-6">
        <input
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="公司名称(如 Amazon、字节跳动)"
          className="w-full rounded-lg border border-gray-200 p-3 text-sm focus:border-blue-400 focus:outline-none"
        />
        <textarea
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          rows={6}
          placeholder="粘贴职位描述(Job Description)……"
          className="w-full rounded-lg border border-gray-200 p-3 text-sm leading-relaxed focus:border-blue-400 focus:outline-none"
        />
        <div className="flex items-center justify-end gap-3">
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            onClick={analyze}
            disabled={loading || (!company.trim() && !jd.trim())}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40"
          >
            {loading ? "分析中…(约 1-2 分钟)" : "开始分析"}
          </button>
        </div>
      </div>

      {/* Result */}
      {current && <AnalysisResult analysis={current} />}

      {/* History */}
      {!current && history.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">历史分析</h2>
          <div className="space-y-2">
            {history.map((h) => (
              <button
                key={h.id}
                onClick={() => setAnalysis(h)}
                className="block w-full rounded-xl border border-gray-200 bg-white p-4 text-left transition-shadow hover:shadow-md"
              >
                <span className="font-medium">{h.companyName}</span>
                <span className="ml-3 text-xs text-gray-400">
                  {new Date(h.createdAt).toLocaleDateString("zh-CN")}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function AnalysisResult({ analysis }: { analysis: SavedJobAnalysis }) {
  const companyFields: { key: keyof SavedJobAnalysis["company"]; label: string }[] = [
    { key: "overview", label: "公司概况" },
    { key: "products", label: "产品与业务" },
    { key: "culture", label: "公司文化" },
    { key: "values", label: "价值观" },
    { key: "whatTheyCareAbout", label: "面试中最看重什么" },
  ];

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 text-lg font-semibold">🏢 公司理解 · {analysis.companyName}</h2>
        <div className="space-y-3">
          {companyFields.map(({ key, label }) => (
            <div key={key} className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-xs font-semibold text-gray-400">{label}</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{analysis.company[key]}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">🔑 关键能力要求</h2>
        <div className="flex flex-wrap gap-2">
          {analysis.keySkills.map((skill) => (
            <span key={skill} className="rounded-full bg-emerald-50 px-3 py-1 text-sm text-emerald-700">
              {skill}
            </span>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">❓ 可能的面试问题</h2>
        <div className="space-y-3">
          {analysis.likelyQuestions.map((q, i) => (
            <div key={i} className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="font-medium">{q.questionEn}</p>
              <p className="mt-0.5 text-sm text-gray-500">{q.questionZh}</p>
              <p className="mt-2 text-xs text-gray-400">{q.why}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">💡 故事推荐</h2>
        <div className="space-y-3">
          {analysis.recommendations.map((rec, i) => (
            <div key={i} className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="font-medium">{rec.question}</p>
              {rec.storyId ? (
                <>
                  <p className="mt-2 text-sm">
                    推荐故事:
                    <Link href={`/stories/${rec.storyId}`} className="ml-1 text-blue-600 hover:underline">
                      {rec.storyTitle}
                    </Link>
                  </p>
                  <p className="mt-1 text-xs text-gray-500">{rec.reason}</p>
                  <Link
                    href={`/jobs/answer?analysisId=${analysis.id}&storyId=${rec.storyId}&question=${encodeURIComponent(rec.question)}`}
                    className="mt-3 inline-block rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    生成答案 →
                  </Link>
                </>
              ) : (
                <p className="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">{rec.reason}</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
