import Anthropic from "@anthropic-ai/sdk";

// Server-side only. Resolves credentials from ANTHROPIC_API_KEY (or an
// `ant auth login` profile) — never expose this to the client.
export const anthropic = new Anthropic();

export const MODEL = "claude-opus-4-8";

export function errorMessage(err: unknown): { message: string; status: number } {
  if (err instanceof Error && err.message.includes("authentication method")) {
    return { message: "尚未配置 Anthropic API key,请在 .env.local 中设置 ANTHROPIC_API_KEY 后重启服务", status: 500 };
  }
  if (err instanceof Anthropic.AuthenticationError) {
    return { message: "Anthropic API key 无效或未配置,请检查 .env.local 中的 ANTHROPIC_API_KEY", status: 500 };
  }
  if (err instanceof Anthropic.RateLimitError) {
    return { message: "请求太频繁,请稍后再试", status: 429 };
  }
  if (err instanceof Anthropic.APIError) {
    return { message: `AI 服务出错(${err.status}),请稍后再试`, status: 502 };
  }
  return { message: "服务器出错,请稍后再试", status: 500 };
}
