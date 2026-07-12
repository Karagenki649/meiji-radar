export function median(values: ReadonlyArray<number | null | undefined>): number | null {
  const usable = values
    .filter((value): value is number => value != null && Number.isFinite(value))
    .sort((left, right) => left - right);

  if (usable.length === 0) return null;
  const middle = Math.floor(usable.length / 2);
  return usable.length % 2 === 0
    ? (usable[middle - 1] + usable[middle]) / 2
    : usable[middle];
}

export function sumNullable(values: ReadonlyArray<number | null | undefined>): number | null {
  const usable = values.filter(
    (value): value is number => value != null && Number.isFinite(value)
  );
  return usable.length === 0 ? null : usable.reduce((total, value) => total + value, 0);
}

