export const SECTION_TINTS: ReadonlyArray<{ prefix: string; tint: string }> = [
  { prefix: '/archive', tint: '#247ba0' },
  { prefix: '/about', tint: '#ddbea8' },
  { prefix: '/contact', tint: '#f3dfc1' }
];

export function getRouteTint(pathname: string): string | null {
  const match = SECTION_TINTS.find(({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  return match?.tint ?? null;
}
