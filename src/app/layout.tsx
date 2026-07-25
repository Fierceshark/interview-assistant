import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "面试助手 · Interview Assistant",
  description: "为中国留学生打造的双语面试准备工具:把你的经历整理成可复用的面试故事,再针对任何职位一键适配。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        <header className="border-b border-gray-200 bg-white">
          <nav className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4">
            <Link href="/" className="font-bold">
              面试助手
            </Link>
            <div className="flex gap-4 text-sm text-gray-600">
              <Link href="/interview" className="hover:text-gray-900">
                经历收集
              </Link>
              <Link href="/stories" className="hover:text-gray-900">
                我的故事库
              </Link>
              <Link href="/jobs" className="hover:text-gray-900">
                职位准备
              </Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
