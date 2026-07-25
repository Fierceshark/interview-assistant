import Link from "next/link";
import type { Story } from "@/lib/types";

export default function StoryCard({ story }: { story: Story }) {
  return (
    <Link
      href={`/stories/${story.id}`}
      className="block rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md"
    >
      <h3 className="font-semibold text-gray-900">{story.title}</h3>
      <p className="mt-1 text-sm text-gray-500 line-clamp-2">{story.star.situation}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {story.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
            {tag}
          </span>
        ))}
      </div>
      <p className="mt-3 text-xs text-gray-400">
        可回答 {story.canAnswerQuestions.length} 类问题 · {new Date(story.createdAt).toLocaleDateString("zh-CN")}
      </p>
    </Link>
  );
}
