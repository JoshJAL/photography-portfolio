import { TiltCard } from "#/components/TiltCard";

import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  component: About,
});

function About() {
  return (
    <main className="page-wrap px-4 py-12">
      <TiltCard className="rounded-2xl" tiltMax={5} scale={1.01}>
        <section className="glass-card glass-edge rounded-2xl p-6 sm:p-8">
          <p className="kicker mb-2">About</p>
          <h1 className="display-title mb-3 text-4xl font-bold text-white sm:text-5xl">
            The eye behind the lens.
          </h1>
          <p className="m-0 max-w-3xl text-base leading-8 text-white/70">
            This portfolio is a living archive of photographic work, organized
            chronologically to trace the evolution of a visual practice. Each
            monthly collection is curated to capture a specific mood, place, or
            moment in time.
          </p>
        </section>
      </TiltCard>
    </main>
  );
}
