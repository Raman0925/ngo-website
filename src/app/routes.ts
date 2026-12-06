import { type RouteConfig, index, route } from "@react-router/dev/routes";
import { projects } from "../content/projects";

/** Central route config. Each page lives in src/app/routes/<name>.tsx */
export default [
  index("routes/home.tsx"),
  route("about", "routes/about.tsx"),
  route("about/team", "routes/team.tsx"),
  route("transparency", "routes/transparency.tsx"),
  route("programs", "routes/programs.tsx"),
  route("programs/:slug", "routes/program-detail.tsx"),
  route("impact", "routes/impact.tsx"),
  route("stories", "routes/stories.tsx"),
  route("stories/:slug", "routes/story-detail.tsx"),
  route("campaigns", "routes/campaigns.tsx"),
  route("campaigns/:slug", "routes/campaign-detail.tsx"),
  // Only when this site has projects (staging-only ones are left out of the live site).
  ...(projects.length > 0 ? [route("projects/:slug", "routes/project-detail.tsx")] : []),
  route("get-involved", "routes/get-involved.tsx"),
  route("donate", "routes/donate.tsx"),
  route("donate/thank-you", "routes/donate-thank-you.tsx"),
  route("volunteer", "routes/volunteer.tsx"),
  route("partner", "routes/partner.tsx"),
  route("fundraise", "routes/fundraise.tsx"),
  route("careers", "routes/careers.tsx"),
  route("blog", "routes/blog.tsx"),
  route("blog/:slug", "routes/blog-post.tsx"),
  route("events", "routes/events.tsx"),
  route("account", "routes/account.tsx"),
  route("admin", "routes/admin.tsx"),
  route("gallery", "routes/gallery.tsx"),
  route("media", "routes/media.tsx"),
  route("faq", "routes/faq.tsx"),
  route("contact", "routes/contact.tsx"),
  route("thank-you", "routes/thank-you.tsx"),
  route(":legal", "routes/legal.tsx", { id: "legal" }),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
