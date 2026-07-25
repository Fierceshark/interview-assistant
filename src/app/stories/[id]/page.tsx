"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { deleteStory, getStory } from "@/lib/storage";
import type { Story } from "@/lib/types";
import StoryDetail from "@/components/StoryDetail";

export default function StoryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [story, setStory] = useState<Story | null | undefined>(undefined);

  useEffect(() => {
    setStory(getStory(id) ?? null);
  }, [id]);

  if (story === undefined) return null;

  if (story === null) {
    return (
      <p className="py-12 text-center text-gray-400">
        没找到这个故事。
        <Link href="/stories" className="ml-2 text-blue-600 hover:underline">
          返回故事库
        </Link>
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/stories" className="text-sm text-gray-400 hover:text-gray-600">
        ← 返回故事库
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{story.title}</h1>
          <p className="mt-1 text-sm text-gray-400">
            来自问题「{story.sourceQuestion}」 · {new Date(story.createdAt).toLocaleDateString("zh-CN")}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {story.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={() => {
            if (confirm("确定删除这个故事吗?")) {
              deleteStory(story.id);
              router.push("/stories");
            }
          }}
          className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-red-500 hover:bg-red-50"
        >
          删除
        </button>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <StoryDetail story={story} />
      </div>

      <details className="rounded-xl border border-gray-200 bg-white p-4">
        <summary className="cursor-pointer text-sm text-gray-500">查看我的原始回答</summary>
        <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">{story.rawAnswer}</p>
      </details>
    </div>
  );
}
