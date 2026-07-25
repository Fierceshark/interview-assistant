import { NextRequest, NextResponse } from "next/server";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { anthropic, MODEL, errorMessage } from "@/lib/anthropic";
import { GeneratedStorySchema } from "@/lib/types";
import { INTERVIEW_QUESTIONS } from "@/lib/questions";

export const maxDuration = 120;

const SYSTEM = `你是一位专门帮助中国留学生准备英文面试的教练。用户会用中文、英文或中英混合讲述自己的一段经历,你的任务是把它加工成一个可复用的面试故事。

要求:
- STAR 各部分用英文写,具体、有数字和细节感,但只基于用户提供的信息,不要编造事实。信息不足时写得简洁即可,不要虚构数字。
- englishVersion 是面试时口头讲述的版本:自然、口语化、第一人称,像真人说话,不要书面语和大词堆砌。避免中式英语(如 "I helped my teammate fix the problem" 这类平淡表达,改为更能体现主动性和影响力的说法)。
- chineseVersion 用中文完整讲清这个故事和它体现的能力,帮助用户先在母语里理清逻辑。
- languageTips 从用户的原始回答里挑 2-5 处可以改进的表达(如果原文是中文,就挑中文里直译成英文会很生硬的说法),给出更地道的英文说法,解释用中文。
- canAnswerQuestions 从下面的常见问题列表中选出这个故事能回答的问题(用英文原文),也可以补充列表之外的常见问题:
${INTERVIEW_QUESTIONS.map((q) => `  - ${q.en}`).join("\n")}`;

export async function POST(req: NextRequest) {
  let body: { question?: string; rawAnswer?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const question = body.question?.trim();
  const rawAnswer = body.rawAnswer?.trim();
  if (!question || !rawAnswer) {
    return NextResponse.json({ error: "问题和回答都不能为空" }, { status: 400 });
  }
  if (rawAnswer.length < 20) {
    return NextResponse.json({ error: "回答太短了,请多讲一些细节(发生了什么、你做了什么、结果如何)" }, { status: 400 });
  }

  try {
    const response = await anthropic.messages.parse({
      model: MODEL,
      max_tokens: 8000,
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: `面试问题:${question}\n\n用户的原始回答:\n${rawAnswer}`,
        },
      ],
      output_config: { format: zodOutputFormat(GeneratedStorySchema) },
    });

    if (!response.parsed_output) {
      return NextResponse.json({ error: "生成失败,请重试" }, { status: 502 });
    }
    return NextResponse.json(response.parsed_output);
  } catch (err) {
    console.error("generate-story error:", err);
    const { message, status } = errorMessage(err);
    return NextResponse.json({ error: message }, { status });
  }
}
