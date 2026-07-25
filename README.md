# 面试助手 · Interview Assistant

为中国留学生打造的双语面试准备工具:把零散的个人经历整理成可复用的中英双语面试故事库,再针对任何职位一键适配。

## 核心功能

**📝 经历收集** — 引导你回答 10 道高频行为面试题(支持中文/英文/语音输入),AI 自动生成:

- STAR 结构故事(Situation / Task / Action / Result)
- 中文叙述版 + 自然口语化的英文面试版
- 语言润色建议(避免中式英语,附中文解释)
- 能力标签 + 这个故事能回答哪些问题

**🎯 职位准备** — 粘贴公司名和职位描述,AI 会:

- 联网调研公司(文化、价值观、面试看重什么)
- 预测这家公司最可能问的行为面试题
- 从你的故事库里推荐最匹配的故事
- 生成 30 秒 / 1 分钟 / 2 分钟三档双语答案 + 表达建议

## 技术栈

- Next.js (App Router) + React + TypeScript + Tailwind CSS
- Claude API(`@anthropic-ai/sdk`,结构化输出 + web search)
- 语音输入:浏览器 Web Speech API(推荐 Chrome)
- 存储:localStorage(MVP 阶段;数据层已接口化,可平滑迁移到 Supabase)

## 本地运行

需要 Node.js ≥ 20。

```bash
npm install
```

在 `.env.local` 中配置 API key:

```
ANTHROPIC_API_KEY=sk-ant-...
```

启动:

```bash
npm run dev
```

打开 http://localhost:3000。

## 项目结构

```
src/
  app/
    interview/        # 经历收集流程
    stories/          # 故事库 + 详情
    jobs/             # 职位分析 + 答案生成
    api/
      generate-story/   # 原始回答 → STAR 双语故事
      analyze-job/      # JD → 公司调研 + 问题预测 + 故事推荐
      generate-answer/  # 故事 + 职位 → 三档双语答案
  lib/                # 类型 (zod schemas)、题库、存储层、Claude client
  components/         # VoiceInput / StoryCard / StoryDetail / BilingualBlock
```

## Roadmap

- Supabase 接入(登录 + 云端故事库)
- Whisper 语音识别(中英混说效果更好)
- AI 模拟面试与实时语音练习
- 简历一键抽取故事
- 面试复盘记录
