import { Heart, Home, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import { ROUTES } from "~/lib/routes";

export function NotFoundView() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(`${ROUTES.blog}?q=${encodeURIComponent(q)}`);
  };
  return (
    <section className="container-page section text-center">
      <svg viewBox="0 0 200 120" className="mx-auto w-56" aria-hidden>
        <path
          d="M10 95c30-10 60 10 90 0s60-10 90 0"
          stroke="var(--color-brand)"
          strokeOpacity=".3"
          strokeWidth="4"
          fill="none"
        />
        <path d="M60 80h80l-15 15H75z" fill="var(--color-brand)" />
        <path
          d="M100 30v50M100 32l30 40h-30z"
          fill="var(--color-gold)"
          stroke="var(--color-brand)"
          strokeWidth="3"
        />
      </svg>
      <p className="text-accent mt-6 text-sm font-bold tracking-[0.14em] uppercase">Error 404</p>
      <h1 className="mt-3 text-(length:--text-h1) font-semibold">
        This page seems to have drifted away
      </h1>
      <p className="text-ink-soft mx-auto mt-4 max-w-xl">
        The page you're looking for doesn't exist or has moved. Try searching, or head somewhere
        useful below.
      </p>
      <form onSubmit={onSearch} role="search" className="mx-auto mt-8 flex max-w-md gap-2">
        <label htmlFor="nf-search" className="sr-only">
          Search articles
        </label>
        <input
          id="nf-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search articles…"
          className="border-line focus:ring-brand/30 h-12 flex-1 rounded-full border bg-white px-5 focus:ring-2 focus:outline-none"
        />
        <Button type="submit" variant="brand" size="icon" aria-label="Search">
          <Search aria-hidden />
        </Button>
      </form>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild variant="secondary">
          <Link to={ROUTES.home}>
            <Home aria-hidden /> Homepage
          </Link>
        </Button>
        <Button asChild>
          <Link to={ROUTES.donate}>
            <Heart aria-hidden className="fill-current" /> Donate
          </Link>
        </Button>
      </div>
    </section>
  );
}
