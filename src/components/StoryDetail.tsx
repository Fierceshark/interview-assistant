import type { GeneratedStory } from "@/lib/types";
import BilingualBlock from "./BilingualBlock";

const STAR_LABELS: { key: keyof GeneratedStory["star"]; en: string; zh: string }[] = [
  { key: "situation", en: "Situation", zh: "背景" },
  { key: "task", en: "Task", zh: "任务" },
  { key: "action", en: "Action", zh: "行动" },
  { key: "result", en: "Result", zh: "结果" },
];

export default function StoryDetail({ story }: { story: GeneratedStory }) {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 text-lg font-semibold">STAR 结构</h2>
        <div className="space-y-3">
          {STAR_LABELS.map(({ key, en, zh }) => (
            <div key={key} className="rounded-lg border border-gray-200 bg-white p-4">
              <span className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                {en} <span className="text-gray-400 normal-case">· {zh}</span>
              </span>
              <p className="mt-1 text-sm leading-relaxed">{story.star[key]}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">面试讲述版本</h2>
        <BilingualBlock
          english={story.englishVersion}
          chinese={story.chineseVersion}
          englishLabel="English 口语版"
          chineseLabel="中文叙述"
        />
      </section>

      {story.languageTips.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">语言润色</h2>
          <div className="space-y-3">
            {story.languageTips.map((tip, i) => (
              <div key={i} className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">
                <p className="text-gray-500 line-through">{tip.original}</p>
                <p className="mt-1 font-medium text-gray-900">{tip.improved}</p>
                <p className="mt-2 text-xs text-amber-800">{tip.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold">这个故事可以回答</h2>
        <ul className="space-y-1.5">
          {story.canAnswerQuestions.map((q) => (
            <li key={q} className="flex items-start gap-2 text-sm text-gray-700">
              <span className="mt-0.5 text-emerald-500">✓</span>
              {q}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
