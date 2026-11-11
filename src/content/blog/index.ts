import type { BlogPost } from "~/types";
import { givingPosts } from "./posts-giving";
import { programPosts } from "./posts-programs";

/** All blog posts, newest first. Add new posts to either file (or a new file) and they appear automatically. */
export const posts: BlogPost[] = [...givingPosts, ...programPosts].sort((a, b) =>
  b.date.localeCompare(a.date),
);

export function getPost(slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}

export const blogCategories = Array.from(new Set(posts.map((p) => p.category)));
