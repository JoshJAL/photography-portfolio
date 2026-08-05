import ArchivePage from './ArchivePage';

import { useParams } from '@tanstack/react-router';

export default function ArchiveYearPage() {
  const { year } = useParams({ from: '/archive/$year/' });

  return <ArchivePage requestedYear={year} />;
}
