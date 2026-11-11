import type { Route } from "./+types/not-found";
import { NotFoundView } from "~/components/layout/not-found-view";
import { seo } from "~/lib/seo";

export function meta({ location }: Route.MetaArgs) {
  return seo({
    title: "Page not found",
    description: "The page you are looking for does not exist.",
    path: location.pathname,
    noindex: true,
  });
}

export default function NotFound() {
  return <NotFoundView />;
}
