import manifest from "#/data/photos-manifest.json";

import { Lightbox } from "#/components/Lightbox";
import { PhotoGrid } from "#/components/PhotoGrid";

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import type { PhotoManifest } from "#/types/photos";

const data = manifest as PhotoManifest;

export const Route = createFileRoute("/archive/$year/$month")({
  component: MonthGallery,
  validateSearch: (search: Record<string, unknown>) => ({
    photo: typeof search.photo === "number" ? search.photo : undefined,
  }),
});

function MonthGallery() {
  const { year, month } = Route.useParams();
  const { photo: initialPhoto } = Route.useSearch();

  const yearData = data.years.find((y) => y.year === Number(year));
  const monthData = yearData?.months.find((m) => m.month === month);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(
    initialPhoto ?? null,
  );

  if (!monthData) {
    return (
      <main className="page-wrap px-4 py-12">
        <section className="glass-card glass-edge rounded-2xl p-6 sm:p-8 text-center">
          <h1 className="display-title mb-3 text-3xl font-bold text-white">
            Not found
          </h1>
          <p className="text-white/70">
            No photos found for {month} {year}.
          </p>
          <Link
            to="/archive"
            className="mt-4 inline-block rounded-xl border border-verdigris/20 bg-verdigris/30 px-5 py-2.5 text-sm font-semibold text-white no-underline pop liquid-blur hover:-translate-y-0.5"
          >
            Back to Archive
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <section className="rise-in mb-8">
        <Link
          to="/archive"
          className="kicker mb-3 inline-block no-underline hover:text-bittersweet"
        >
          &larr; Archive
        </Link>
        <h1 className="display-title mb-2 text-4xl font-bold text-white sm:text-5xl">
          {monthData.label} {year}
        </h1>
        <p className="text-white/50">
          {monthData.count} photo{monthData.count !== 1 ? "s" : ""}
        </p>
      </section>

      <PhotoGrid
        photos={monthData.photos}
        onPhotoClick={(index) => setLightboxIndex(index)}
      />

      {lightboxIndex !== null && (
        <Lightbox
          photos={monthData.photos}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </main>
  );
}
