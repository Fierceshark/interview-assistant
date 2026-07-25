export interface InterviewQuestion {
  id: string;
  en: string;
  zh: string;
  hint: string; // 中文提示,帮助用户回忆相关经历
}

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: "self-intro",
    en: "Tell me about yourself.",
    zh: "请做一下自我介绍。",
    hint: "你的背景、专业、最有代表性的一两段经历,以及你为什么对这个方向感兴趣。",
  },
  {
    id: "proud-project",
    en: "Tell me about a project you are proud of.",
    zh: "讲一个你引以为豪的项目。",
    hint: "课程项目、实习项目、个人项目都可以。重点是你做了什么、结果如何。",
  },
  {
    id: "challenge",
    en: "Tell me about a challenge you faced.",
    zh: "讲一个你遇到过的挑战。",
    hint: "技术难题、时间压力、资源不足……你是怎么一步步解决的?",
  },
  {
    id: "failure",
    en: "Tell me about a failure or mistake.",
    zh: "讲一次失败或犯错的经历。",
    hint: "不用怕说失败,重点是你学到了什么、之后怎么改进的。",
  },
  {
    id: "conflict",
    en: "Tell me about a conflict with a teammate.",
    zh: "讲一次和队友产生分歧或冲突的经历。",
    hint: "意见不合、分工争议都算。你是怎么沟通和推进的?",
  },
  {
    id: "leadership",
    en: "Tell me about a time you demonstrated leadership.",
    zh: "讲一次你展现领导力的经历。",
    hint: "不一定要有头衔——主动组织、推动决策、带动他人都是领导力。",
  },
  {
    id: "pressure",
    en: "Tell me about a time you worked under pressure.",
    zh: "讲一次你在压力下工作的经历。",
    hint: "Deadline 很紧、多个任务并行、突发状况……你是怎么应对的?",
  },
  {
    id: "difficult-decision",
    en: "Tell me about a difficult decision you made.",
    zh: "讲一次你做过的艰难决定。",
    hint: "取舍、放弃、选择方向……你是怎么权衡的,结果如何?",
  },
  {
    id: "learn-quickly",
    en: "Tell me about a time you learned something quickly.",
    zh: "讲一次你快速学习新东西的经历。",
    hint: "新技术、新领域、新工具……你用了什么方法快速上手?",
  },
  {
    id: "influence",
    en: "Tell me about a time you influenced others.",
    zh: "讲一次你影响或说服他人的经历。",
    hint: "说服队友采纳你的方案、推动一个改变……你是怎么做到的?",
  },
];
