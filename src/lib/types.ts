import { z } from "zod";

// ---------- Story ----------

export const StarSchema = z.object({
  situation: z.string().describe("The situation/context, in English"),
  task: z.string().describe("The task or goal, in English"),
  action: z.string().describe("The actions taken, in English"),
  result: z.string().describe("The outcome and impact, in English"),
});

export const LanguageTipSchema = z.object({
  original: z.string().describe("A phrase from the user's raw answer that could be improved (or a literal translation of their Chinese phrasing)"),
  improved: z.string().describe("A more natural, professional English version"),
  explanation: z.string().describe("为什么这样说更好,用中文解释"),
});

export const GeneratedStorySchema = z.object({
  title: z.string().describe("A short memorable title for this story, in English"),
  star: StarSchema,
  chineseVersion: z.string().describe("完整的中文叙述版本,清楚地讲述这个故事以及背后的思考"),
  englishVersion: z.string().describe("A natural, spoken-style English interview answer based on this story. Sound like a real person talking, not an essay."),
  languageTips: z.array(LanguageTipSchema).describe("2-5 language improvement tips extracted from the user's raw answer"),
  tags: z.array(z.string()).describe("2-4 competency tags, e.g. Ownership, Leadership, Technical Problem Solving, Collaboration, Communication, Resilience"),
  canAnswerQuestions: z.array(z.string()).describe("Which common behavioral interview questions (in English) this story can answer"),
});

export type GeneratedStory = z.infer<typeof GeneratedStorySchema>;

export interface Story extends GeneratedStory {
  id: string;
  createdAt: string;
  sourceQuestion: string;
  rawAnswer: string;
}

// A trimmed-down view of a story sent to the job-analysis prompt
export interface StorySummary {
  id: string;
  title: string;
  tags: string[];
  summary: string; // situation + result, short
}

// ---------- Job Analysis ----------

export const JobAnalysisSchema = z.object({
  company: z.object({
    overview: z.string().describe("公司概况,用中文"),
    products: z.string().describe("主要产品和业务,用中文"),
    culture: z.string().describe("公司文化,用中文"),
    values: z.string().describe("公司价值观(如有官方 leadership principles 请列出英文原文并配中文解释)"),
    whatTheyCareAbout: z.string().describe("这家公司在面试中最看重什么,用中文"),
  }),
  likelyQuestions: z.array(
    z.object({
      questionEn: z.string().describe("The likely interview question, in English"),
      questionZh: z.string().describe("问题的中文翻译"),
      why: z.string().describe("为什么这家公司可能问这个问题,用中文"),
    })
  ).describe("6-10 most likely behavioral interview questions for this role"),
  keySkills: z.array(z.string()).describe("The key skills and qualities this role requires"),
  recommendations: z.array(
    z.object({
      question: z.string().describe("The interview question (English)"),
      storyId: z.string().describe("The id of the recommended story from the user's library, or empty string if none fits"),
      storyTitle: z.string().describe("The title of the recommended story, or empty string"),
      reason: z.string().describe("为什么推荐这个故事来回答这个问题,用中文。如果没有合适的故事,建议用户补充什么样的经历"),
    })
  ).describe("For each of the most important likely questions, recommend the best-matching story from the user's library"),
});

export type JobAnalysis = z.infer<typeof JobAnalysisSchema>;

export interface SavedJobAnalysis extends JobAnalysis {
  id: string;
  createdAt: string;
  companyName: string;
  jobDescription: string;
}

// ---------- Generated Answer ----------

export const GeneratedAnswerSchema = z.object({
  versions: z.array(
    z.object({
      duration: z.enum(["30s", "1min", "2min"]),
      english: z.string().describe("The spoken English answer, natural and conversational"),
      chinese: z.string().describe("对应的中文版本,帮助用户理解表达逻辑"),
    })
  ).describe("Exactly three versions: 30s (~75 words), 1min (~150 words), 2min (~300 words)"),
  tips: z.array(z.string()).describe("2-4 条针对这个回答的表达建议,用中文(如重音、停顿、可能的追问)"),
});

export type GeneratedAnswer = z.infer<typeof GeneratedAnswerSchema>;
