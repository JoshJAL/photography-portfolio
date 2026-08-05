import { Outlet, createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/archive/$year')({ component: Outlet });
