import Fuse from "fuse.js";
import { posts } from "~/content/blog";
import type { BlogPost } from "~/types";

/** Build-time search index over all posts (bundled with the blog route). */
const fuse = new Fuse(posts, {
  keys: [
    { name: "title", weight: 0.5 },
    { name: "description", weight: 0.25 },
    { name: "tags", weight: 0.15 },
    { name: "body", weight: 0.1 },
  ],
  threshold: 0.35,
  ignoreLocation: true,
});

export function searchPosts(query: string): BlogPost[] {
  const q = query.trim();
  if (!q) return posts;
  return fuse.search(q).map((r) => r.item);
}

export function filterPosts(list: BlogPost[], category: string, tag: string): BlogPost[] {
  return list.filter((p) => (!category || p.category === category) && (!tag || p.tags.includes(tag)));
}

export function relatedPosts(post: BlogPost, limit = 3): BlogPost[] {
  return posts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      p,
      score: (p.category === post.category ? 2 : 0) + p.tags.filter((t) => post.tags.includes(t)).length,
    }))
    .sort((a, b) => b.score - a.score || b.p.date.localeCompare(a.p.date))
    .slice(0, limit)
    .map((x) => x.p);
}

export const allTags = Array.from(new Set(posts.flatMap((p) => p.tags))).sort();
