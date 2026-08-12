"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getStories, getStoriesBackup } from "@/lib/storage";
import type { Story } from "@/lib/types";
import StoryCard from "@/components/StoryCard";

export default function StoriesPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    setStories(getStories());
  }, []);

  const allTags = useMemo(
    () => Array.from(new Set(stories.flatMap((s) => s.tags))).sort(),
    [stories]
  );

  const filtered = activeTag ? stories.filter((s) => s.tags.includes(activeTag)) : stories;

  const exportBackup = () => {
    const backup = getStoriesBackup();
    const file = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const downloadUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);

    link.href = downloadUrl;
    link.download = `interview-stories-${date}.json`;
    link.click();
    URL.revokeObjectURL(downloadUrl);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">我的故事库</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportBackup}
            disabled={stories.length === 0}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            导出备份
          </button>
          <Link
            href="/interview"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            + 添加故事
          </Link>
        </div>
      </div>

      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTag(null)}
            className={`rounded-full px-3 py-1 text-sm ${
              activeTag === null ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            全部 ({stories.length})
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag === activeTag ? null : tag)}
              className={`rounded-full px-3 py-1 text-sm ${
                activeTag === tag ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 p-12 text-center text-sm text-gray-400">
          {stories.length === 0 ? (
            <>
              还没有故事。去{" "}
              <Link href="/interview" className="text-blue-600 hover:underline">
                经历收集
              </Link>{" "}
              回答几个问题吧。
            </>
          ) : (
            "这个标签下没有故事。"
          )}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      )}
    </div>
  );
}
