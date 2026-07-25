"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getStories } from "@/lib/storage";
import type { Story } from "@/lib/types";
import StoryCard from "@/components/StoryCard";

export default function HomePage() {
  const [stories, setStories] = useState<Story[]>([]);

  useEffect(() => {
    setStories(getStories());
  }, []);

  return (
    <div className="space-y-10">
      <section className="text-center py-8">
        <h1 className="text-3xl font-bold">把你的经历,变成打动面试官的故事</h1>
        <p className="mt-3 text-gray-500">
          用中文讲出你的经历,AI 帮你整理成 STAR 结构的双语面试故事,再针对任何职位一键适配。
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Link
          href="/interview"
          className="rounded-2xl border border-gray-200 bg-white p-8 transition-shadow hover:shadow-lg"
        >
          <div className="text-3xl">📝</div>
          <h2 className="mt-3 text-xl font-semibold">经历收集</h2>
          <p className="mt-2 text-sm text-gray-500">
            回答 10 道高频行为面试题,支持中文、英文、语音输入。AI 把你的回答加工成 STAR 故事 + 地道英文表达。
          </p>
          <span className="mt-4 inline-block text-sm font-medium text-blue-600">开始回答 →</span>
        </Link>
        <Link
          href="/jobs"
          className="rounded-2xl border border-gray-200 bg-white p-8 transition-shadow hover:shadow-lg"
        >
          <div className="text-3xl">🎯</div>
          <h2 className="mt-3 text-xl font-semibold">职位准备</h2>
          <p className="mt-2 text-sm text-gray-500">
            粘贴职位描述,AI 调研公司文化、预测面试问题,从你的故事库里推荐最匹配的故事,并生成 30 秒 / 1 分钟 / 2 分钟三档双语答案。
          </p>
          <span className="mt-4 inline-block text-sm font-medium text-blue-600">分析职位 →</span>
        </Link>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">我的故事库 ({stories.length})</h2>
          {stories.length > 0 && (
            <Link href="/stories" className="text-sm text-blue-600 hover:underline">
              查看全部 →
            </Link>
          )}
        </div>
        {stories.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-400">
            还没有故事。从「经历收集」开始,建立你的第一个面试故事吧。
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {stories.slice(0, 3).map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
