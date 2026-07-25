import { NextRequest, NextResponse } from "next/server";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { anthropic, MODEL, errorMessage } from "@/lib/anthropic";
import { JobAnalysisSchema, type StorySummary } from "@/lib/types";

export const maxDuration = 300;

const ANALYZE_SYSTEM = `你是一位专门帮助中国留学生准备英文面试的教练。根据公司调研信息、职位描述和用户已有的故事库,输出一份面试准备分析。

要求:
- company 各字段用中文写,信息要具体、对面试有用,不要泛泛而谈。如果公司有官方的价值观/leadership principles,在 values 里列出英文原文并配中文解释。
- likelyQuestions 结合这家公司的文化和这个职位的要求来预测,不要只列通用问题。每个问题解释为什么这家公司可能问它。
- recommendations 针对最重要的问题,从用户的故事库里挑最匹配的故事(用故事的 id 和 title)。如果没有合适的故事,storyId 和 storyTitle 留空字符串,在 reason 里建议用户补充什么样的经历。
- 只推荐故事库里真实存在的故事,不要编造 id。`;

export async function POST(req: NextRequest) {
  let body: { company?: string; jobDescription?: string; stories?: StorySummary[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const company = body.company?.trim() ?? "";
  const jobDescription = body.jobDescription?.trim() ?? "";
  const stories = body.stories ?? [];

  if (!company && !jobDescription) {
    return NextResponse.json({ error: "请至少填写公司名称或职位描述" }, { status: 400 });
  }

  try {
    // Step 1: research the company with web search (skip if no company name)
    let research = "";
    if (company) {
      const searchResponse = await anthropic.messages.create({
        model: MODEL,
        max_tokens: 8000,
        system:
          "You are a research assistant. Research the given company for a job candidate preparing for an interview. Cover: company overview, main products, culture, official values or leadership principles, recent news, and what they are known to look for in interviews. Be factual and cite what you find.",
        messages: [
          {
            role: "user",
            content: `Research this company for interview preparation: ${company}${
              jobDescription ? `\n\nThe role being applied for:\n${jobDescription.slice(0, 2000)}` : ""
            }`,
          },
        ],
        tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 5 }],
      });
      research = searchResponse.content
        .filter((b) => b.type === "text")
        .map((b) => b.text)
        .join("\n");
    }

    // Step 2: structured analysis
    const storiesText =
      stories.length > 0
        ? stories
            .map((s) => `- id: ${s.id}\n  title: ${s.title}\n  tags: ${s.tags.join(", ")}\n  summary: ${s.summary}`)
            .join("\n")
        : "(用户的故事库是空的)";

    const response = await anthropic.messages.parse({
      model: MODEL,
      max_tokens: 12000,
      system: ANALYZE_SYSTEM,
      messages: [
        {
          role: "user",
          content: `公司:${company || "(未提供,请从职位描述推断)"}

${research ? `公司调研信息:\n${research}\n` : ""}
职位描述:
${jobDescription || "(未提供)"}

用户的故事库:
${storiesText}`,
        },
      ],
      output_config: { format: zodOutputFormat(JobAnalysisSchema) },
    });

    if (!response.parsed_output) {
      return NextResponse.json({ error: "分析失败,请重试" }, { status: 502 });
    }
    return NextResponse.json(response.parsed_output);
  } catch (err) {
    console.error("analyze-job error:", err);
    const { message, status } = errorMessage(err);
    return NextResponse.json({ error: message }, { status });
  }
}
