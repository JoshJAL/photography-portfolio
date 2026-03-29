import manifest from "#/data/photos-manifest.json";

import { MonthRow } from "#/components/MonthRow";
import { YearTabs } from "#/components/YearTabs";

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import type { PhotoManifest } from "#/types/photos";

const data = manifest as PhotoManifest;

export const Route = createFileRoute("/archive/")({ component: ArchivePage });

function ArchivePage() {
  const yearNumbers = data.years.map((y) => y.year);
  const [activeYear, setActiveYear] = useState(yearNumbers[0] ?? 0);
  const yearData = data.years.find((y) => y.year === activeYear);

  const isLatestYear = activeYear === yearNumbers[0];

  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <section className="rise-in mb-8">
        <p className="kicker mb-3">Archive</p>
        <h1 className="display-title mb-6 text-4xl font-bold text-white sm:text-5xl">
          Browse the collection
        </h1>
        <YearTabs
          years={yearNumbers}
          activeYear={activeYear}
          onSelect={setActiveYear}
        />
      </section>

      {yearData && (
        <section className="flex flex-col gap-3">
          {yearData.months.map((entry, index) => (
            <MonthRow
              key={entry.month}
              year={activeYear}
              entry={entry}
              isLatest={isLatestYear && index === 0}
            />
          ))}
        </section>
      )}

      {!yearData && (
        <p className="text-white/50">No photos found for this year.</p>
      )}
    </main>
  );
}
