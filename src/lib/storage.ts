import type { SavedJobAnalysis, Story, StorySummary } from "./types";

// localStorage-backed data layer. Keep this interface stable so it can be
// swapped for Supabase later without touching the pages.

const STORIES_KEY = "ia_stories";
const JOBS_KEY = "ia_job_analyses";

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "[]") as T[];
  } catch {
    return [];
  }
}

function write<T>(key: string, items: T[]) {
  window.localStorage.setItem(key, JSON.stringify(items));
}

export function getStories(): Story[] {
  return read<Story>(STORIES_KEY);
}

export function getStoriesBackup() {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    stories: getStories(),
  };
}

export function getStory(id: string): Story | undefined {
  return getStories().find((s) => s.id === id);
}

export function saveStory(story: Story) {
  write(STORIES_KEY, [story, ...getStories().filter((s) => s.id !== story.id)]);
}

export function deleteStory(id: string) {
  write(STORIES_KEY, getStories().filter((s) => s.id !== id));
}

export function getStorySummaries(): StorySummary[] {
  return getStories().map((s) => ({
    id: s.id,
    title: s.title,
    tags: s.tags,
    summary: `${s.star.situation} → ${s.star.result}`,
  }));
}

export function getJobAnalyses(): SavedJobAnalysis[] {
  return read<SavedJobAnalysis>(JOBS_KEY);
}

export function getJobAnalysis(id: string): SavedJobAnalysis | undefined {
  return getJobAnalyses().find((j) => j.id === id);
}

export function saveJobAnalysis(analysis: SavedJobAnalysis) {
  write(JOBS_KEY, [analysis, ...getJobAnalyses().filter((j) => j.id !== analysis.id)]);
}

export function deleteJobAnalysis(id: string) {
  write(JOBS_KEY, getJobAnalyses().filter((j) => j.id !== id));
}

export function newId(): string {
  return crypto.randomUUID();
}
