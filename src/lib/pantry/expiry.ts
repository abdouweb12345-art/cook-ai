export type ExpiryState = 'expired' | 'urgent' | 'soon' | 'fresh' | 'none';

export interface ExpiryInfo {
  state: ExpiryState;
  daysLeft: number | null;
}

/**
 * Compares a YYYY-MM-DD expiry date against local midnight today.
 */
export function getExpiryInfo(expiryDate: string | null | undefined): ExpiryInfo {
  if (!expiryDate) {
    return { state: 'none', daysLeft: null };
  }

  const parsed = new Date(`${expiryDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { state: 'none', daysLeft: null };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = parsed.getTime() - today.getTime();
  const daysLeft = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (daysLeft < 0) return { state: 'expired', daysLeft };
  if (daysLeft <= 3) return { state: 'urgent', daysLeft };
  if (daysLeft <= 7) return { state: 'soon', daysLeft };
  return { state: 'fresh', daysLeft };
}

export function isExpiringAlert(expiryDate: string | null | undefined): boolean {
  const { state } = getExpiryInfo(expiryDate);
  return state === 'expired' || state === 'urgent' || state === 'soon';
}

export function sortByExpiryUrgency<T extends { expiryDate: string | null }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const infoA = getExpiryInfo(a.expiryDate);
    const infoB = getExpiryInfo(b.expiryDate);
    const rankA = infoA.daysLeft === null ? 99999 : infoA.daysLeft;
    const rankB = infoB.daysLeft === null ? 99999 : infoB.daysLeft;
    return rankA - rankB;
  });
}
