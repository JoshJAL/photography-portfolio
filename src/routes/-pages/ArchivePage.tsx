import MonthRow from '@/components/archive/MonthRow';
import YearTabs from '@/components/archive/YearTabs';
import GlassPanel from '@/components/ui/GlassPanel';
import SectionHeading from '@/components/ui/SectionHeading';
import manifest from '@/data/photos-manifest.json';
import { selectArchiveYear } from '@/utils/archiveYears';

import type { PhotoManifest } from '@/types/photos';

const data = manifest as PhotoManifest;

export interface ArchivePageProps {
  requestedYear: string | undefined;
}

export default function ArchivePage({ requestedYear }: ArchivePageProps) {
  const years = data.years.map(({ year }) => year);
  const yearData = requestedYear === undefined ? undefined : selectArchiveYear(data.years, requestedYear);
  const activeYear = yearData?.year;

  return (
    <article className='rise-in'>
      <section className='gap-6'>
        <SectionHeading as='h1' eyebrow='Archive'>
          Browse the collection
        </SectionHeading>
        {years.length > 0 ? (
          <GlassPanel tint='cerulean' className='w-fit p-3 sm:p-3'>
            <YearTabs years={years} activeYear={activeYear} />
          </GlassPanel>
        ) : null}
      </section>

      {yearData ? (
        <section aria-label={`${yearData.year} photo collections`} className='gap-4'>
          {yearData.months.map((entry, index) => (
            <MonthRow
              key={entry.month}
              entry={entry}
              isLatest={yearData.year === years[0] && index === 0}
              year={yearData.year}
            />
          ))}
        </section>
      ) : (
        <GlassPanel tint='neutral'>No photos found for this year.</GlassPanel>
      )}
    </article>
  );
}
