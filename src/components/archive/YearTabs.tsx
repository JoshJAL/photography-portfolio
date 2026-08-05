import { Link } from '@tanstack/react-router';

export interface YearTabsProps {
  activeYear?: number;
  years: number[];
}

export default function YearTabs({ activeYear, years }: YearTabsProps) {
  return (
    <nav aria-label='Archive years' className='flex flex-wrap gap-2'>
      {years.map((year) => {
        const active = year === activeYear;
        return (
          <Link
            key={year}
            to='/archive/$year'
            params={{ year: String(year) }}
            aria-current={active ? 'page' : undefined}
            className={`pop nice-hover-no-shadow cursor-pointer rounded-xl border px-4 py-2 text-sm font-semibold liquid-blur ${
              active
                ? 'border-bittersweet/30 bg-bittersweet/55 text-white'
                : 'border-verdigris/20 bg-verdigris/20 text-white/75 hover:-translate-y-0.5 hover:bg-verdigris/35 hover:text-white'
            }`}
          >
            {year}
          </Link>
        );
      })}
    </nav>
  );
}
