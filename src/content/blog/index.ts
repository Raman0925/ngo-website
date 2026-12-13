import type { BlogPost } from "~/types";
import { givingPosts } from "./posts-giving";
import { programPosts } from "./posts-programs";

export const posts: BlogPost[] = [...givingPosts, ...programPosts].sort((a, b) =>
  b.date.localeCompare(a.date),
);

export function getPost(slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}

export const blogCategories = Array.from(new Set(posts.map((p) => p.category)));
