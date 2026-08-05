export function clampPhotoIndex(index: number, total: number): number {
  if (total <= 0 || !Number.isFinite(index)) return 0;
  return Math.min(total - 1, Math.max(0, Math.trunc(index)));
}

export function getNextPhotoIndex(index: number, total: number): number {
  return total > 0 ? (index + 1) % total : 0;
}

export function getPreviousPhotoIndex(index: number, total: number): number {
  return total > 0 ? (index - 1 + total) % total : 0;
}
