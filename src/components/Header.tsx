import { Link } from "@tanstack/react-router";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 px-4 py-3">
      <nav className="page-wrap flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-verdigris/20 bg-verdigris/30 p-3 pop glass-edge liquid-blur sm:py-3">
        <h2 className="m-0 shrink-0 text-base font-semibold tracking-tight">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-white no-underline"
          >
            Joshua Levine
          </Link>
        </h2>

        <div className="ml-auto flex w-full flex-wrap items-center gap-x-4 gap-y-1 pb-1 text-sm font-semibold sm:ml-0 sm:w-auto sm:flex-nowrap sm:pb-0">
          <Link
            to="/"
            className="nav-link"
            activeProps={{ className: "nav-link is-active" }}
          >
            Home
          </Link>
          <Link
            to="/archive"
            className="nav-link"
            activeProps={{ className: "nav-link is-active" }}
          >
            Archive
          </Link>
          <Link
            to="/about"
            className="nav-link"
            activeProps={{ className: "nav-link is-active" }}
          >
            About
          </Link>
          <Link
            to="/contact"
            className="nav-link"
            activeProps={{ className: "nav-link is-active" }}
          >
            Contact
          </Link>
        </div>
      </nav>
    </header>
  );
}
