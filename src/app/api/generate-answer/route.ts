import { NextRequest, NextResponse } from "next/server";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { anthropic, MODEL, errorMessage } from "@/lib/anthropic";
import { GeneratedAnswerSchema, type Story } from "@/lib/types";

export const maxDuration = 120;

const SYSTEM = `你是一位专门帮助中国留学生准备英文面试的教练。用户会给你一个面试问题、一个他们准备好的故事,以及目标公司/职位的背景。你的任务是把这个故事改编成针对这家公司、这个问题的面试回答。

要求:
- 输出恰好三个版本:30s(约 75 词)、1min(约 150 词)、2min(约 300 词)。
- english 是口头讲述的版本:自然、口语化、第一人称,像真人在面试中说话。开头直接回应问题,结尾落在结果和收获上。
- 30s 版本只保留最核心的冲突和结果;2min 版本才展开细节。三个版本讲的是同一个故事,不要加入故事里没有的事实。
- 如果提供了公司背景,把故事的侧重点往这家公司看重的特质上靠(比如该公司强调 ownership,就突出主动性),但不要生硬地提公司名。
- chinese 是对应的中文版,帮助用户理解英文版的表达逻辑,不是逐字翻译。
- tips 用中文,给 2-4 条实用的表达建议:哪里该停顿、哪个数字要强调、面试官可能追问什么。`;

export async function POST(req: NextRequest) {
  let body: { question?: string; story?: Story; jobContext?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const question = body.question?.trim();
  const story = body.story;
  if (!question || !story) {
    return NextResponse.json({ error: "缺少问题或故事" }, { status: 400 });
  }

  try {
    const response = await anthropic.messages.parse({
      model: MODEL,
      max_tokens: 8000,
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: `面试问题:${question}

故事《${story.title}》:
- Situation: ${story.star.situation}
- Task: ${story.star.task}
- Action: ${story.star.action}
- Result: ${story.star.result}

用户口语版(供参考语气):
${story.englishVersion}
${body.jobContext ? `\n目标公司/职位背景:\n${body.jobContext}` : ""}`,
        },
      ],
      output_config: { format: zodOutputFormat(GeneratedAnswerSchema) },
    });

    if (!response.parsed_output) {
      return NextResponse.json({ error: "生成失败,请重试" }, { status: 502 });
    }
    return NextResponse.json(response.parsed_output);
  } catch (err) {
    console.error("generate-answer error:", err);
    const { message, status } = errorMessage(err);
    return NextResponse.json({ error: message }, { status });
  }
}
