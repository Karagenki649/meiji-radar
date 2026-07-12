import type { NavPoint } from "../types";

const DAY_MS = 86_400_000;

function utcTime(date: string): number {
  const timestamp = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(timestamp)) throw new Error(`Invalid ISO date: ${date}`);
  return timestamp;
}

/**
 * Calculates a trailing one-year total return from dividend-adjusted NAV points.
 * The baseline is the latest observation on or before the one-year target; when
 * that is absent, the first observation after the target is used.
 */
export function calculateOneYearReturn(
  points: ReadonlyArray<NavPoint>,
  asOf?: string
): number | null {
  const valid = points
    .filter((point) => Number.isFinite(point.adjustedNav) && point.adjustedNav > 0)
    .map((point) => ({ ...point, timestamp: utcTime(point.date) }))
    .sort((left, right) => left.timestamp - right.timestamp);

  if (valid.length < 2) return null;

  const requestedEnd = asOf ? utcTime(asOf) : valid[valid.length - 1].timestamp;
  const end = [...valid].reverse().find((point) => point.timestamp <= requestedEnd);
  if (!end) return null;

  const target = end.timestamp - 365 * DAY_MS;
  const beforeTarget = [...valid]
    .reverse()
    .find((point) => point.timestamp <= target);
  const afterTarget = valid.find(
    (point) => point.timestamp > target && point.timestamp < end.timestamp
  );
  const start = beforeTarget ?? afterTarget;
  if (!start || start.timestamp >= end.timestamp) return null;

  return ((end.adjustedNav / start.adjustedNav) - 1) * 100;
}

export const calculateAdjustedOneYearReturn = calculateOneYearReturn;

