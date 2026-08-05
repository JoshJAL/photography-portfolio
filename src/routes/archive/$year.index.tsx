import ArchiveYearPage from '../-pages/ArchiveYearPage';

import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/archive/$year/')({ component: ArchiveYearPage });
