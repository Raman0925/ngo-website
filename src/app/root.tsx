import "@fontsource-variable/fraunces";
import "@fontsource-variable/plus-jakarta-sans";
import "~/styles/globals.css";

import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import { Analytics } from "~/components/layout/analytics";
import { CookieBanner, FloatingActions, SkipLink } from "~/components/layout/floating";
import { Footer } from "~/components/layout/footer";
import { Header } from "~/components/layout/header";
import { ForgetPrivateDataOnSignOut } from "~/features/auth/forget-on-sign-out";
import { AuthProvider } from "~/features/auth/use-auth";
import { NotFoundView } from "~/components/layout/not-found-view";
import { site } from "~/content/site";
import { IS_PRODUCTION, IS_STAGING } from "~/lib/env";
import { QueryProvider } from "~/lib/query/query-provider";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "icon", href: "/favicon/favicon-32.png", type: "image/png", sizes: "32x32" },
  { rel: "apple-touch-icon", href: "/favicon/apple-touch-icon.png" },
  { rel: "manifest", href: "/manifest.webmanifest" },
  { rel: "preconnect", href: "https://images.unsplash.com" },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0f5257" />
        <meta name="author" content={site.name} />
        <meta name="geo.region" content="IN-HR" />
        <meta name="geo.placename" content={site.contact.address.state} />
        {/* Only the live site should appear in search results. */}
        {!IS_PRODUCTION && <meta name="robots" content="noindex, nofollow" />}
        <Meta />
        <Links />
      </head>
      <body>
        <SkipLink />
        {IS_STAGING && (
          <p className="bg-gold text-ink px-4 py-1.5 text-center text-sm font-semibold">
            Staging site for review. The live site is{" "}
            <a href={site.url} className="underline underline-offset-2">
              {site.url.replace(/^https:\/\//, "")}
            </a>
            .
          </p>
        )}
        <QueryProvider>
          <AuthProvider>
            <ForgetPrivateDataOnSignOut />
            <Header />
            <main id="main" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <Footer />
          </AuthProvider>
        </QueryProvider>
        <FloatingActions />
        <CookieBanner />
        <Analytics />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function HydrateFallback() {
  return <div className="min-h-[60vh]" aria-busy="true" />;
}

/** Runtime error boundary — friendly page instead of a blank screen. */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundView />;
  const message = error instanceof Error && import.meta.env.DEV ? error.message : undefined;
  return (
    <section className="container-page section text-center">
      <p className="text-accent text-sm font-bold tracking-[0.14em] uppercase">
        Something went wrong
      </p>
      <h1 className="mt-3 text-(length:--text-h1) font-semibold">
        We're sorry — this page hit a snag
      </h1>
      <p className="text-ink-soft mx-auto mt-4 max-w-xl">
        Please refresh the page or go back to the homepage. If the problem continues, message us on
        WhatsApp at {site.contact.phone}.
      </p>
      {message && (
        <pre className="bg-muted mx-auto mt-6 max-w-2xl overflow-auto rounded-xl p-4 text-left text-sm">
          {message}
        </pre>
      )}
      <a
        href="/"
        className="bg-brand mt-8 inline-flex rounded-full px-6 py-3 font-semibold text-white"
      >
        Go to homepage
      </a>
    </section>
  );
}
